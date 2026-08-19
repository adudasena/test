let funcoesEscalaSelecionadas = [];
let musicoFuncoesEditando = null;
let funcoesDisponiveis = [];
let funcoesSelecionadas = [];

async function carregarEscala() {
  const { data: cultos } = await sb.from('cultos').select('*').gte('data',hoje()).order('data').limit(1);
  if (!cultos||!cultos.length) {
    document.getElementById('escalaInfo').textContent='Nenhum culto cadastrado';
    document.getElementById('listaEscala').innerHTML='<div class="empty"><div class="empty-icon">📅</div><div class="empty-text">Crie um culto primeiro</div></div>';
    return;
  }
  cultoAtual = cultos[0];
  document.getElementById('escalaInfo').textContent=`${formatarData(cultoAtual.data)} — ${cultoAtual.tipo||'Culto'}`;
  const { data } = await sb.from('escala').select('*, musicos(nome), funcoes(nome)').eq('culto_id',cultoAtual.id);
  escalados = data||[];
  const lista = document.getElementById('listaEscala');
  if (!escalados.length) { lista.innerHTML='<div class="empty"><div class="empty-icon">📅</div><div class="empty-text">Nenhum músico escalado</div></div>'; return; }
  lista.innerHTML = escalados.map(e => `
  <div class="musico-item">
    <div class="musico-avatar">${e.musicos.nome.charAt(0)}</div>
    <div class="musico-info"><div class="musico-nome">${e.musicos.nome}</div><div class="musico-funcao">${e.funcoes?e.funcoes.nome:'-'}</div></div>
    <span class="funcao-badge">${e.funcoes?e.funcoes.nome:'-'}</span>
    <button class="btn-danger" onclick="removerEscalado('${e.id}','${e.musicos.nome}')">✕</button>
  </div>`).join('');
}

async function abrirModalEscala() {
  funcoesEscalaSelecionadas = [];
  const { data } = await sb.from('musicos').select('*').order('nome');
  document.getElementById('inpMusico').innerHTML = data.map(m=>`<option value="${m.id}">${m.nome}</option>`).join('');
  document.getElementById('modalEscala').classList.remove('hidden');
  await atualizarFuncoesDoMusico();
}

async function atualizarFuncoesDoMusico() {
  funcoesEscalaSelecionadas = [];
  const musicoId = document.getElementById('inpMusico').value;
  const box = document.getElementById('chipsFuncaoEscala');
  if (!musicoId) { box.innerHTML = '<span style="color:rgba(180,120,80,0.6);font-size:12px;">Selecione um músico primeiro</span>'; return; }
  const { data } = await sb.from('musico_funcoes').select('funcoes(nome)').eq('musico_id', musicoId);
  let opcoes = (data||[]).map(d=>d.funcoes).filter(Boolean);
  let aviso = '';
  if (!opcoes.length) {
    const { data: todas } = await sb.from('funcoes').select('*').order('nome');
    opcoes = todas || [];
    aviso = '<div style="color:rgba(180,120,80,0.6);font-size:11px;margin-bottom:6px;width:100%;">Sem funções definidas para este músico — mostrando todas</div>';
  }
  box.innerHTML = aviso + opcoes.map(f=>`<span class="dia-chip" data-funcao="${f.nome}" onclick="toggleFuncaoEscala('${f.nome}',this)">${f.nome}</span>`).join('');
}

function toggleFuncaoEscala(nome, el) {
  const idx = funcoesEscalaSelecionadas.indexOf(nome);
  if (idx > -1) { funcoesEscalaSelecionadas.splice(idx,1); el.classList.remove('active'); }
  else { funcoesEscalaSelecionadas.push(nome); el.classList.add('active'); }
}

async function carregarMusicosFuncoes() {
  const { data: musicos } = await sb.from('musicos').select('*, musico_funcoes(funcoes(nome))').order('nome');
  const lista = document.getElementById('listaMusicosFuncoes');
  if (!musicos || !musicos.length) { lista.innerHTML = '<div style="color:rgba(180,120,80,0.6);font-size:12px;padding:6px 0;">Nenhum músico cadastrado</div>'; return; }
  lista.innerHTML = musicos.map(m => {
    const nomesFuncoes = (m.musico_funcoes||[]).map(mf=>mf.funcoes?mf.funcoes.nome:null).filter(Boolean);
    const avatarHtml = m.foto_url ? `<img src="${m.foto_url}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;"/>` : `<div class="musico-avatar">${m.nome.charAt(0)}</div>`;
    return `
    <div class="musico-item">
      <div style="display:flex;align-items:center;gap:12px;flex:1;">
        ${avatarHtml}
        <div class="musico-info"><div class="musico-nome">${m.nome}</div><div class="musico-funcao">${nomesFuncoes.length?nomesFuncoes.join(', '):'Nenhuma função definida'}</div></div>
      </div>
      <button class="btn-small" onclick="abrirModalFuncoesMusico('${m.id}','${m.nome.replace(/'/g,"\\'")}')">Gerenciar</button>
    </div>`;
  }).join('');
}

async function abrirModalFuncoesMusico(musicoId, musicoNome) {
  musicoFuncoesEditando = musicoId;
  document.getElementById('tituloFuncoesMusico').textContent = 'Funções de '+musicoNome;
  if (!funcoesDisponiveis.length) {
    const { data } = await sb.from('funcoes').select('*').order('nome');
    funcoesDisponiveis = data || [];
  }
  const { data: atuais } = await sb.from('musico_funcoes').select('funcao_id').eq('musico_id', musicoId);
  funcoesSelecionadas = (atuais||[]).map(a=>a.funcao_id);
  renderCheckFuncoes();
  document.getElementById('modalFuncoesMusico').classList.remove('hidden');
}

function renderCheckFuncoes() {
  const lista = document.getElementById('listaCheckFuncoes');
  lista.innerHTML = funcoesDisponiveis.map(f => {
    const ativo = funcoesSelecionadas.includes(f.id);
    return `<div class="check-row ${ativo?'active':''}" onclick="toggleFuncaoCheck('${f.id}',this)"><div class="check-box">${ativo?'✓':''}</div><span class="check-label">${f.nome}</span></div>`;
  }).join('');
}

function toggleFuncaoCheck(funcaoId, el) {
  const idx = funcoesSelecionadas.indexOf(funcaoId);
  if (idx > -1) { funcoesSelecionadas.splice(idx,1); el.classList.remove('active'); el.querySelector('.check-box').textContent=''; }
  else { funcoesSelecionadas.push(funcaoId); el.classList.add('active'); el.querySelector('.check-box').textContent='✓'; }
}

async function salvarFuncoesMusico() {
  const { data: atuais } = await sb.from('musico_funcoes').select('*').eq('musico_id', musicoFuncoesEditando);
  const atuaisIds = (atuais||[]).map(a=>a.funcao_id);
  const paraAdicionar = funcoesSelecionadas.filter(id => !atuaisIds.includes(id));
  const paraRemover = (atuais||[]).filter(a => !funcoesSelecionadas.includes(a.funcao_id));
  for (const funcaoId of paraAdicionar) { await sb.from('musico_funcoes').insert({ musico_id: musicoFuncoesEditando, funcao_id: funcaoId }); }
  for (const reg of paraRemover) { await sb.from('musico_funcoes').delete().eq('id', reg.id); }
  fecharModal('modalFuncoesMusico');
  await registrarLog('funcoes','Atualizou funções de um músico');
  await carregarMusicosFuncoes();
}

async function salvarEscala() {
  if (!cultoAtual) { alert('Nenhum culto encontrado. Crie um culto primeiro.'); return; }
  const musicoId = document.getElementById('inpMusico').value;
  const musicoNome = document.getElementById('inpMusico').selectedOptions[0].text;
  if (!funcoesEscalaSelecionadas.length) { alert('Selecione ao menos uma função.'); return; }
  const { data: todasFuncoes } = await sb.from('funcoes').select('*').in('nome', funcoesEscalaSelecionadas);
  if (!todasFuncoes || !todasFuncoes.length) { alert('Função não encontrada.'); return; }
  for (const funcao of todasFuncoes) {
    await sb.from('escala').insert({ culto_id: cultoAtual.id, musico_id: musicoId, funcao_id: funcao.id });
  }
  fecharModal('modalEscala');
  await registrarLog('escala',`Escalou ${musicoNome} como ${funcoesEscalaSelecionadas.join(', ')}`);
  await carregarEscala();
}

async function removerEscalado(id, nome) {
  if (!confirm('Remover '+nome+' da escala?')) return;
  await sb.from('escala').delete().eq('id',id);
  await registrarLog('escala',`Removeu ${nome} da escala`);
  await carregarEscala();
}

async function enviarWhatsApp() {
  let msg=`🎵 *Louvorzão Madureira*\n`;
  if (cultoAtual) msg+=`📅 ${formatarData(cultoAtual.data)} — ${cultoAtual.tipo||'Culto'}\n\n`;
  msg+=`*Escala:*\n`;
  escalados.forEach(e=>{ msg+=`• ${e.musicos.nome} — ${e.funcoes?e.funcoes.nome:''}\n`; });
  if (louvores.length) { msg+=`\n*Repertório:*\n`; louvores.forEach((l,i)=>{ msg+=`${i+1}. ${l.nome} (Tom: ${l.tom})\n`; }); }
  msg+=`\n🔗 https://louvorzao-madureira.netlify.app`;
  await registrarLog('escala','Enviou escala pelo WhatsApp');
  window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
}