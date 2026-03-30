const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database('./ithelper.db', err => {
    if(err) console.error(err.message);
    else console.log('🗄️ Conectado ao SQLite');
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        prioridade TEXT NOT NULL,
        usuario TEXT NOT NULL,
        problema TEXT NOT NULL,
        status TEXT NOT NULL,
        responsavel TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS wiki (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        descricao TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS responsaveis (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL
    )`);

    db.all(`SELECT COUNT(*) as count FROM responsaveis`, (err, rows) => {
        if(rows[0].count === 0){
            const names = ['Ryan Sena','Lenadro'];
            const stmt = db.prepare(`INSERT INTO responsaveis(nome) VALUES (?)`);
            names.forEach(n => stmt.run(n));
            stmt.finalize();
        }
    });
});


app.get('/api/tickets', (req,res)=>{
    db.all(`SELECT * FROM tickets`, [], (err, rows)=>{
        if(err) return res.status(500).json({error: err.message});
        res.json(rows);
    });
});

app.post('/api/tickets', (req,res)=>{
    const { prioridade, usuario, problema } = req.body;
    const status = 'Aberto';
    const responsavel = 'João';
    db.run(`INSERT INTO tickets(prioridade, usuario, problema, status, responsavel) VALUES(?,?,?,?,?)`,
        [prioridade, usuario, problema, status, responsavel],
        function(err){
            if(err) return res.status(500).json({error: err.message});
            db.get(`SELECT * FROM tickets WHERE id=?`, [this.lastID], (err,row)=>{
                res.status(201).json(row);
            });
        });
});

app.delete('/api/tickets/:id', (req,res)=>{
    db.run(`DELETE FROM tickets WHERE id=?`, [req.params.id], function(err){
        if(err) return res.status(500).json({error: err.message});
        res.status(204).send();
    });
});

app.patch('/api/tickets/:id', (req,res)=>{
    const { prioridade, responsavel, status } = req.body;
    const updates = [];
    const values = [];
    if(prioridade){ updates.push('prioridade=?'); values.push(prioridade);}
    if(responsavel){ updates.push('responsavel=?'); values.push(responsavel);}
    if(status){ updates.push('status=?'); values.push(status);}
    values.push(req.params.id);

    db.run(`UPDATE tickets SET ${updates.join(', ')} WHERE id=?`, values, function(err){
        if(err) return res.status(500).json({error: err.message});
        db.get(`SELECT * FROM tickets WHERE id=?`, [req.params.id], (err,row)=>{
            res.json(row);
        });
    });
});


app.get('/api/wiki', (req,res)=>{
    db.all(`SELECT * FROM wiki`, [], (err,rows)=>{
        if(err) return res.status(500).json({error: err.message});
        res.json(rows);
    });
});


app.get('/api/responsaveis', (req,res)=>{
    db.all(`SELECT nome FROM responsaveis`, [], (err,rows)=>{
        if(err) return res.status(500).json({error: err.message});
        res.json(rows.map(r=>r.nome));
    });
});


app.get('/*', (req,res)=>{
    res.sendFile(path.join(__dirname,'public','index.html'));
});

const PORT = 3000;
app.listen(PORT, ()=>console.log(`🚀 Backend SQLite rodando em http://localhost:${PORT}`));