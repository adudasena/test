async function iniciarApp(user) {
  currentUser = user;
  isAdmin = user.email === ADM_EMAIL;
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('criarSenhaScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
  document.getElementById('bottomNav').classList.remove('hidden');
  document.getElementById('topBadge').textContent = isAdmin ? 'ADM' : 'MÚSICO';
  document.getElementById('dashGreeting').textContent = 'Olá, '+user.email.split('@')[0]+'! 👋';
  
  document.getElementById('admCultoSection').classList.remove('hidden');
  document.getElementById('admRepSection').classList.remove('hidden');
  document.getElementById('admEscalaSection').classList.remove('hidden');
  document.getElementById('admWhatsSection').classList.remove('hidden');

  if (isAdmin) {
    document.getElementById('navLogs').classList.remove('hidden');
  }
  await registrarLog('login','Entrou no app');
  await getMeuMusicoId();
  await carregarTema();
  await carregarDashboard();
  await carregarLouvores();
}

function navegar(pagina, idx) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  
  document.getElementById('page' + pagina).classList.add('active');
  document.querySelectorAll('.nav-item')[idx].classList.add('active');

  if (pagina === 'Harpa') carregarHarpa();
  if (pagina === 'Cifra') carregarListaCifras();
  if (pagina === 'Escala') { carregarEscala(); carregarMusicosFuncoes(); }
  if (pagina === 'Agenda') carregarAgenda();
  if (pagina === 'Logs' && isAdmin) carregarLogs();
}

async function carregarDashboard() {
  await carregarMinistroSemana();
  document.getElementById('numMusicas').textContent = louvores.length;
  const { data: mus } = await sb.from('musicos').select('*');
  document.getElementById('numMusicos').textContent = mus ? mus.length : 0;
  const { data: cultos } = await sb.from('cultos').select('*').gte('data',hoje()).order('data').limit(1);
  if (cultos && cultos.length > 0) {
    cultoAtual = cultos[0];
    document.getElementById('proximoCulto').innerHTML = `<strong style="color:var(--c-title)">${formatarData(cultoAtual.data)}</strong> — ${cultoAtual.tipo||'Culto'} — Tom: <strong style="color:var(--c-accent)">${cultoAtual.tom_geral||'-'}</strong>`;
  }
}

function getSemana() {
  const d = new Date(); const dia = d.getDay();
  const ini = new Date(d); ini.setDate(d.getDate()-dia+(dia===0?-6:1));
  const fim = new Date(ini); fim.setDate(ini.getDate()+6);
  return { inicio: ini.toISOString().split('T')[0], fim: fim.toISOString().split('T')[0] };
}

async function carregarMinistroSemana() {
  const { inicio, fim } = getSemana();
  document.getElementById('ministroSemana').textContent = `${formatarData(inicio)} — ${formatarData(fim)}`;
  const { data } = await sb.from('ministro_semana').select('*, musicos(nome)').gte('semana_fim',inicio).lte('semana_inicio',fim).limit(1);
  if (data && data.length > 0) {
    document.getElementById('ministroNome').textContent = data[0].musicos.nome;
    document.getElementById('btnAssumir').textContent = data[0].musicos.nome+' é o ministro';
    document.getElementById('btnAssumir').disabled = true;
  } else {
    document.getElementById('ministroNome').textContent = 'Em aberto';
    document.getElementById('btnAssumir').textContent = 'Assumir esta semana';
    document.getElementById('btnAssumir').disabled = false;
  }
}

async function assumirMinistro() {
  const { inicio, fim } = getSemana();
  const { data: musicos } = await sb.from('musicos').select('*');
  let musicoId = null;
  if (musicos) {
    const match = musicos.find(m => currentUser.email.toLowerCase().includes(m.nome.toLowerCase()) || m.nome.toLowerCase().includes(currentUser.email.split('@')[0].toLowerCase()));
    musicoId = match ? match.id : musicos[0].id;
  }
  if (!musicoId) { alert('Perfil não encontrado. Fale com o ADM.'); return; }
  document.getElementById('btnAssumir').disabled = true;
  document.getElementById('btnAssumir').innerHTML = '<span class="spinner"></span>';
  await sb.from('ministro_semana').insert({ musico_id: musicoId, semana_inicio: inicio, semana_fim: fim });
  await registrarLog('ministro','Assumiu como Ministro da Semana');
  await carregarMinistroSemana();
}

function abrirModalCulto() { document.getElementById('modalCulto').classList.remove('hidden'); }

async function salvarCulto() {
  const data = document.getElementById('inpDataCulto').value;
  const tipo = document.getElementById('inpTipoCulto').value;
  const tom = document.getElementById('inpTomCulto').value;
  if (!data) { alert('Selecione a data.'); return; }
  const { error } = await sb.from('cultos').insert({ data, tipo, tom_geral: tom });
  if (error) { alert('Erro: '+error.message); return; }
  fecharModal('modalCulto');
  await registrarLog('culto',`Criou culto: ${formatarData(data)} — ${tipo}`);
  await carregarDashboard();
}

async function carregarLogs(filtro='todos') {
  let query = sb.from('logs').select('*').order('criado_em',{ascending:false}).limit(100);
  if (filtro!=='todos') query = query.ilike('acao','%'+filtro+'%');
  const { data } = await query;
  renderLogs(data||[]);
}

function renderLogs(logs) {
  const lista = document.getElementById('listaLogs');
  if (!logs.length) { lista.innerHTML='<div class="empty"><div class="empty-icon">📋</div><div class="empty-text">Nenhum log ainda</div></div>'; return; }
  lista.innerHTML = logs.map(l=>`
  <div class="log-item">
    <div class="log-topo">
      <span class="log-user">${l.user_email.split('@')[0]}</span>
      <span class="log-hora">${formatarDataHora(l.criado_em)}</span>
    </div>
    <div class="log-acao">${iconeAcao(l.acao)} ${l.acao}</div>
    ${l.detalhe?`<div class="log-detalhe">${l.detalhe}</div>`:''}
  </div>`).join('');
}

function filtrarLogs(tipo, btn) {
  document.querySelectorAll('.log-filtro').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  carregarLogs(tipo==='todos'?'todos':tipo);
}

function iconeAcao(acao) {
  if (acao.includes('login')) return '🔐';
  if (acao.includes('logout')) return '🚪';
  if (acao.includes('cifra')) return '🎸';
  if (acao.includes('repertorio')) return '🎵';
  if (acao.includes('escala')) return '📅';
  if (acao.includes('ministro')) return '👑';
  if (acao.includes('culto')) return '⛪';
  return '📌';
}

function aplicarTema(id) {
  temaAtual = id;
  document.documentElement.setAttribute('data-tema', id === 'chama' ? '' : id);
}

async function carregarTema() {
  if (!meuMusicoId) { aplicarTema('chama'); return; }
  const { data } = await sb.from('musicos').select('tema').eq('id', meuMusicoId).single();
  aplicarTema(data && data.tema ? data.tema : 'chama');
}

function abrirModalTema() {
  renderListaTemas();
  document.getElementById('modalTema').classList.remove('hidden');
}

function renderListaTemas() {
  const lista = document.getElementById('listaTemas');
  lista.innerHTML = TEMAS.map(t => `
  <div class="tema-item ${t.id===temaAtual?'active':''}" onclick="selecionarTema('${t.id}')">
    <div class="tema-bolinha" style="background:linear-gradient(135deg,${t.cor1},${t.cor2});"></div>
    <div class="tema-info"><div class="tema-nome">${t.nome}</div><div class="tema-desc">${t.desc}</div></div>
    ${t.id===temaAtual ? '<span class="tema-check">✓</span>' : ''}
  </div>`).join('');
}

async function selecionarTema(id) {
  aplicarTema(id);
  renderListaTemas();
  if (meuMusicoId) {
    await sb.from('musicos').update({ tema: id }).eq('id', meuMusicoId);
    await registrarLog('tema',`Trocou para o tema: ${id}`);
  }
}

// Funções Auxiliares Globais
function hoje() { return new Date().toISOString().split('T')[0]; }
function formatarData(d) { const [a,m,dd]=d.split('-'); return `${dd}/${m}/${a}`; }
function formatarDataHora(iso) {
  const d = new Date(iso);
  return `${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`;
}
function fecharModal(id) { document.getElementById(id).classList.add('hidden'); }

// Escuta das mudanças no estado de autenticação do Supabase
sb.auth.onAuthStateChange(async (event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    _modoSenha = true;
    window.history.replaceState({}, document.title, window.location.pathname);
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('criarSenhaScreen').style.display = 'flex';
  } else if (event === 'SIGNED_OUT') {
    currentUser = null;
    isAdmin = false;
    document.getElementById('appScreen').style.display = 'none';
    document.getElementById('bottomNav').classList.add('hidden');
    document.getElementById('criarSenhaScreen').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
  }
});

// Verificação de sessão ao carregar a página
(async () => {
  const { data } = await sb.auth.getSession();
  if (data.session) await iniciarApp(data.session.user);
})();