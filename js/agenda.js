function toggleRecorrente() {
  const toggle = document.getElementById('recorrenteToggle');
  const dot = document.getElementById('recorrenteDot');
  const box = document.getElementById('diasSemanaBox');
  const ativo = toggle.dataset.ativo === '1';
  toggle.dataset.ativo = ativo ? '0' : '1';
  toggle.style.background = ativo ? 'var(--c-accent-a3)' : 'var(--c-accent)';
  dot.style.left = ativo ? '2px' : '18px';
  box.classList.toggle('hidden', ativo);
}

function toggleDia(i, btn) {
  const idx = diasSelecionados.indexOf(i);
  if (idx > -1) { diasSelecionados.splice(idx,1); btn.classList.remove('active'); }
  else { diasSelecionados.push(i); btn.classList.add('active'); }
}

function abrirModalAgenda() {
  diasSelecionados = [];
  document.getElementById('inpNomeEvento').value = '';
  document.getElementById('inpLocalEvento').value = '';
  document.getElementById('inpObsEvento').value = '';
  document.getElementById('inpDataEvento').value = '';
  document.getElementById('inpHorarioEvento').value = '';
  document.getElementById('inpCategoriaEvento').value = 'Culto';
  document.getElementById('recorrenteToggle').dataset.ativo = '0';
  document.getElementById('recorrenteToggle').style.background = 'var(--c-accent-a3)';
  document.getElementById('recorrenteDot').style.left = '2px';
  document.getElementById('diasSemanaBox').classList.add('hidden');
  document.querySelectorAll('.dia-chip').forEach(b=>b.classList.remove('active'));
  document.getElementById('modalAgenda').classList.remove('hidden');
}

async function salvarEvento() {
  const nome = document.getElementById('inpNomeEvento').value.trim();
  const categoria = document.getElementById('inpCategoriaEvento').value;
  const data = document.getElementById('inpDataEvento').value;
  const horario = document.getElementById('inpHorarioEvento').value;
  const local = document.getElementById('inpLocalEvento').value.trim();
  const observacao = document.getElementById('inpObsEvento').value.trim();
  const recorrente = document.getElementById('recorrenteToggle').dataset.ativo === '1';
  if (!nome) { alert('Digite o nome do evento.'); return; }
  if (!data) { alert('Selecione a data.'); return; }
  if (recorrente && diasSelecionados.length === 0) { alert('Selecione ao menos um dia da semana.'); return; }
  const musicoId = await getMeuMusicoId();
  const diasParaSalvar = recorrente ? diasSelecionados : [null];
  for (const dia of diasParaSalvar) {
    const payload = { nome, categoria, data, horario: horario||null, local: local||null, observacao: observacao||null, recorrente, dia_semana_recorrencia: dia, criado_por: musicoId };
    const { error } = await sb.from('eventos_agenda').insert(payload);
    if (error) { alert('Erro: '+error.message); return; }
  }
  fecharModal('modalAgenda');
  await registrarLog('agenda',`Criou evento: ${nome}`);
  await carregarAgenda();
}

async function carregarAgenda() {
  const { data } = await sb.from('eventos_agenda').select('*, musicos(nome)').order('data');
  eventosAgenda = data || [];
  renderAgenda('todos');
}

function categoriaSlug(cat) {
  return (cat||'outro').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}

function renderAgenda(filtro) {
  filtro = filtro || 'todos';
  const lista = document.getElementById('listaAgenda');
  let itens = eventosAgenda.filter(e => filtro==='todos' || e.categoria===filtro);
  itens = itens.filter(e => e.recorrente || e.data >= hoje());
  if (!itens.length) { lista.innerHTML = '<div class="empty"><div class="empty-icon">🗓️</div><div class="empty-text">Nenhum evento ainda</div></div>'; return; }
  lista.innerHTML = itens.map(e => {
    const d = new Date(e.data+'T00:00:00');
    const diaLabel = e.recorrente ? DIAS_LABEL[e.dia_semana_recorrencia] : d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','').toUpperCase();
    const numLabel = e.recorrente ? DIAS_LABEL[e.dia_semana_recorrencia] : d.getDate();
    const metaPartes = [e.recorrente ? 'Recorrente toda '+DIAS_LABEL[e.dia_semana_recorrencia] : formatarData(e.data)];
    if (e.horario) metaPartes.push(e.horario.slice(0,5));
    if (e.local) metaPartes.push(e.local);
    const podeEditar = isAdmin || (meuMusicoId && e.criado_por === meuMusicoId);
    return `
    <div class="agenda-item">
      <div class="agenda-data"><div class="agenda-data-dia">${diaLabel}</div><div class="agenda-data-num">${numLabel}</div></div>
      <div class="agenda-info">
        <div class="agenda-nome">${e.nome}</div>
        <div class="agenda-meta">${metaPartes.join(' · ')}</div>
        <div class="agenda-criador">Cadastrado por ${e.musicos ? e.musicos.nome : '—'}</div>
        ${podeEditar ? `<div class="agenda-actions"><button class="btn-danger" onclick="removerEvento('${e.id}')">Excluir</button></div>` : ''}
      </div>
      <span class="agenda-cat agenda-cat-${categoriaSlug(e.categoria)}">${e.categoria}</span>
    </div>`;
  }).join('');
}

function filtrarAgenda(cat, btn) {
  document.querySelectorAll('#pageAgenda .log-filtro').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderAgenda(cat);
}

async function removerEvento(id) {
  const e = eventosAgenda.find(x=>x.id===id);
  if (!confirm('Excluir "'+(e?e.nome:'este evento')+'"?')) return;
  await sb.from('eventos_agenda').delete().eq('id',id);
  await registrarLog('agenda',`Removeu evento: ${e?e.nome:id}`);
  await carregarAgenda();
}