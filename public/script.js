const API_URL = 'http://localhost:3000/api';
let responsaveis = [];

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('date-display').innerText = new Date().toLocaleDateString('pt-BR');
    await loadResponsaveis();
    loadTickets();
    loadWiki();
});

async function loadResponsaveis() {
    const res = await fetch(`${API_URL}/responsaveis`);
    responsaveis = await res.json();
}

async function loadTickets() {
    const response = await fetch(`${API_URL}/tickets`);
    const tickets = await response.json();
    const table = document.getElementById('ticket-body');
    table.innerHTML = '';

    let abertos=0, manutencao=0, concluidos=0;

    tickets.forEach(ticket=>{
        if(ticket.status==='Aberto' || ticket.status==='Em Espera') abertos++;
        else if(ticket.status==='Em Atendimento') manutencao++;
        else if(ticket.status==='Concluído') concluidos++;

        if(ticket.status==='Concluído') return; // não mostrar na tabela principal

        const row = table.insertRow();
        row.className = "border-b hover:bg-gray-50";

        const cores = {
            ALTA:'bg-red-100 text-red-700',
            MÉDIA:'bg-yellow-100 text-yellow-700',
            BAIXA:'bg-green-100 text-green-700',
            'Aberto':'bg-gray-100 text-gray-700',
            'Em Espera':'bg-gray-100 text-gray-700',
            'Em Atendimento':'bg-yellow-100 text-yellow-700',
            'Concluído':'bg-green-100 text-green-700'
        };

        row.innerHTML = `
<td>
<select onchange="updatePriority(${ticket.id}, this.value)" class="px-2 py-1 rounded text-xs font-bold ${cores[ticket.prioridade]}">
<option value="ALTA" ${ticket.prioridade==='ALTA'?'selected':''}>ALTA</option>
<option value="MÉDIA" ${ticket.prioridade==='MÉDIA'?'selected':''}>MÉDIA</option>
<option value="BAIXA" ${ticket.prioridade==='BAIXA'?'selected':''}>BAIXA</option>
</select>
</td>
<td>${ticket.usuario}</td>
<td>${ticket.problema}</td>
<td>
<select onchange="updateResponsavel(${ticket.id}, this.value)" class="px-2 py-1 rounded text-xs font-bold">
${responsaveis.map(r=>`<option value="${r}" ${r===ticket.responsavel?'selected':''}>${r}</option>`).join('')}
</select>
</td>
<td>
<select onchange="updateStatus(${ticket.id}, this.value)" class="px-2 py-1 rounded text-xs font-bold ${cores[ticket.status]}">
<option value="Aberto" ${ticket.status==='Aberto'?'selected':''}>Aberto</option>
<option value="Em Espera" ${ticket.status==='Em Espera'?'selected':''}>Em Espera</option>
<option value="Em Atendimento" ${ticket.status==='Em Atendimento'?'selected':''}>Em Atendimento</option>
<option value="Concluído" ${ticket.status==='Concluído'?'selected':''}>Concluído</option>
</select>
</td>
<td>
<button onclick="concluirTicket(${ticket.id})" class="text-green-600 hover:underline mr-2">Concluir</button>
<button onclick="resolveTicket(${ticket.id})" class="text-blue-600 hover:underline">Remover</button>
</td>
        `;
    });

    document.getElementById('count-abertos').innerText = abertos;
    document.getElementById('count-manutencao').innerText = manutencao;
    document.getElementById('count-concluidos').innerText = concluidos;
}

//CRUD
async function addTicket() {
    const user = prompt("Nome do Usuário/Setor:");
    const issue = prompt("Descrição do Problema:");
    if(user && issue){
        const newTicket = { prioridade:'MÉDIA', usuario:user, problema:issue };
        await fetch(`${API_URL}/tickets`, {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify(newTicket)
        });
        loadTickets();
    }
}

async function resolveTicket(id) {
    await fetch(`${API_URL}/tickets/${id}`, {method:'DELETE'});
    loadTickets();
}

async function concluirTicket(id){
    await fetch(`${API_URL}/tickets/${id}`, {
        method:'PATCH',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({status:'Concluído'})
    });
    loadTickets();
}

async function updatePriority(id, prioridade){
    await fetch(`${API_URL}/tickets/${id}`, {
        method:'PATCH',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({prioridade})
    });
    loadTickets();
}

async function updateResponsavel(id, responsavel){
    await fetch(`${API_URL}/tickets/${id}`, {
        method:'PATCH',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({responsavel})
    });
    loadTickets();
}

async function updateStatus(id, status){
    await fetch(`${API_URL}/tickets/${id}`, {
        method:'PATCH',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({status})
    });
    loadTickets();
}

//Concluídos
function showConcluidos(){
    const sec = document.getElementById('concluidos-section');
    sec.classList.toggle('hidden');
    loadConcluidos();
}

async function loadConcluidos(){
    const response = await fetch(`${API_URL}/tickets`);
    const tickets = await response.json();
    const table = document.getElementById('concluidos-body');
    table.innerHTML = '';

    tickets.forEach(ticket=>{
        if(ticket.status!=='Concluído') return;
        const row = table.insertRow();
        row.className = "border-b hover:bg-gray-50";
        const cores = {
            ALTA:'bg-red-100 text-red-700',
            MÉDIA:'bg-yellow-100 text-yellow-700',
            BAIXA:'bg-green-100 text-green-700',
        };
        row.innerHTML = `
<td><span class="px-2 py-1 rounded text-xs font-bold ${cores[ticket.prioridade]}">${ticket.prioridade}</span></td>
<td>${ticket.usuario}</td>
<td>${ticket.problema}</td>
<td>${ticket.responsavel}</td>
<td><span class="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">Concluído</span></td>
        `;
    });
}

// --- Wiki ---
async function loadWiki(){
    const res = await fetch(`${API_URL}/wiki`);
    const wikiItems = await res.json();
    const container = document.getElementById('wiki-container');
    container.innerHTML = '';
    wikiItems.forEach(item=>{
        const div = document.createElement('div');
        div.className = 'p-3 border rounded hover:border-blue-300 cursor-pointer';
        div.innerHTML = `<p class="font-medium">${item.titulo}</p><p class="text-sm text-gray-500">${item.descricao}</p>`;
        container.appendChild(div);
    });
}