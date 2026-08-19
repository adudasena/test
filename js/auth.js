function mostrarTelaCriarSenha() {
  _modoSenha = true;
  window.history.replaceState({}, document.title, window.location.pathname);
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('criarSenhaScreen').style.display = 'flex';
}

async function criarSenha() {
  const nova = document.getElementById('novaSenha').value;
  const confirmar = document.getElementById('confirmarSenha').value;
  if (nova.length < 6) { mostrarMsg('msgCriar','A senha deve ter pelo menos 6 caracteres.','error'); return; }
  if (nova !== confirmar) { mostrarMsg('msgCriar','As senhas não coincidem.','error'); return; }
  const btn = document.getElementById('btnCriarSenha');
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Salvando...';
  const { data, error } = await sb.auth.updateUser({ password: nova });
  btn.disabled = false; btn.innerHTML = 'Criar Senha e Entrar';
  if (error) { mostrarMsg('msgCriar','Erro: '+error.message,'error'); return; }
  document.getElementById('criarSenhaScreen').style.display = 'none';
  await iniciarApp(data.user);
}

function mostrarMsg(id, texto, tipo) {
  const el = document.getElementById(id);
  el.textContent = texto;
  el.className = 'msg ' + tipo;
}

async function fazerLogin() {
  const email = document.getElementById('emailInp').value.trim();
  const pass = document.getElementById('passInp').value;
  if (!email || !pass) { mostrarMsg('msgLogin','Preencha e-mail e senha.','error'); return; }
  const btn = document.getElementById('btnEntrar');
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Entrando...';
  const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
  btn.disabled = false; btn.innerHTML = 'Entrar';
  if (error) {
    const msgs = {
      'Invalid login credentials': 'E-mail ou senha incorretos.',
      'Email not confirmed': 'Confirme seu e-mail.',
      'Too many requests': 'Muitas tentativas.'
    };
    mostrarMsg('msgLogin', msgs[error.message] || 'Erro: '+error.message, 'error');
    return;
  }
  await iniciarApp(data.user);
}

async function fazerLogout() {
  await registrarLog('logout','Saiu do app');
  _modoSenha = true;
  await sb.auth.signOut();
  currentUser = null; isAdmin = false;
  _modoSenha = false;
  document.getElementById('appScreen').style.display = 'none';
  document.getElementById('bottomNav').classList.add('hidden');
  document.getElementById('emailInp').value = '';
  document.getElementById('passInp').value = '';
  document.getElementById('msgLogin').className = 'msg';
  document.getElementById('loginScreen').style.display = 'flex';
}

async function esqueceuSenha() {
  const email = document.getElementById('emailInp').value.trim();
  if (!email) { mostrarMsg('msgLogin','Digite seu e-mail acima.','error'); return; }
  await sb.auth.resetPasswordForEmail(email, { redirectTo: 'https://louvorzao-madureira.netlify.app' });
  mostrarMsg('msgLogin','Link enviado para seu e-mail!','success');
}

async function getMeuMusicoId() {
  if (meuMusicoId) return meuMusicoId;
  const { data } = await sb.from('musicos').select('id, user_id').eq('user_id', currentUser.id).maybeSingle();
  if (data) { meuMusicoId = data.id; return meuMusicoId; }
  const { data: todos } = await sb.from('musicos').select('*');
  if (todos) {
    const match = todos.find(m => currentUser.email.toLowerCase().includes(m.nome.toLowerCase()) || m.nome.toLowerCase().includes(currentUser.email.split('@')[0].toLowerCase()));
    if (match) {
      meuMusicoId = match.id;
      if (!match.user_id) { await sb.from('musicos').update({ user_id: currentUser.id }).eq('id', match.id); }
      return meuMusicoId;
    }
  }
  return null;
}

let perfilMusicoId = null;

async function abrirModalPerfil(musicoId) {
  if (!musicoId) { alert('Não encontramos seu cadastro de músico. Fale com o ADM.'); return; }
  perfilMusicoId = musicoId;
  const { data: m } = await sb.from('musicos').select('*, musico_funcoes(funcoes(nome))').eq('id', musicoId).maybeSingle();
  if (!m) { alert('Perfil não encontrado.'); return; }
  const podeEditar = isAdmin || musicoId === meuMusicoId;
  document.getElementById('inpNomePerfil').value = m.nome || '';
  document.getElementById('inpTelefonePerfil').value = m.telefone || '';
  document.getElementById('inpNomePerfil').disabled = !podeEditar;
  document.getElementById('inpTelefonePerfil').disabled = !podeEditar;
  document.getElementById('perfilBtnCamera').classList.toggle('hidden', !podeEditar);
  document.getElementById('perfilAcoes').querySelector('.btn-primary').classList.toggle('hidden', !podeEditar);
  document.getElementById('perfilFotoStatus').textContent = '';
  const nomesFuncoes = (m.musico_funcoes||[]).map(mf=>mf.funcoes?mf.funcoes.nome:null).filter(Boolean);
  document.getElementById('perfilFuncoesView').textContent = nomesFuncoes.length ? nomesFuncoes.join(', ') : 'Nenhuma função definida';
  const avatarWrap = document.getElementById('perfilAvatarWrap');
  if (m.foto_url) {
    avatarWrap.innerHTML = '';
    avatarWrap.style.background = `url('${m.foto_url}') center/cover`;
  } else {
    avatarWrap.style.background = '';
    avatarWrap.textContent = (m.nome||'?').charAt(0);
  }
  document.getElementById('modalPerfil').classList.remove('hidden');
}

async function uploadFotoPerfil(event) {
  const file = event.target.files[0];
  if (!file || !perfilMusicoId) return;
  const podeEditar = isAdmin || perfilMusicoId === meuMusicoId;
  if (!podeEditar) return;
  document.getElementById('perfilFotoStatus').textContent = 'Enviando foto...';
  const ext = file.name.split('.').pop();
  const path = `perfis/${perfilMusicoId}.${ext}`;
  const { error: erroUpload } = await sb.storage.from('assets').upload(path, file, { upsert: true });
  if (erroUpload) { document.getElementById('perfilFotoStatus').textContent = 'Erro ao enviar: '+erroUpload.message; return; }
  const { data: urlData } = sb.storage.from('assets').getPublicUrl(path);
  const fotoUrl = urlData.publicUrl + '?t=' + Date.now();
  await sb.from('musicos').update({ foto_url: fotoUrl }).eq('id', perfilMusicoId);
  const avatarWrap = document.getElementById('perfilAvatarWrap');
  avatarWrap.innerHTML = '';
  avatarWrap.style.background = `url('${fotoUrl}') center/cover`;
  document.getElementById('perfilFotoStatus').textContent = 'Foto atualizada!';
  await registrarLog('perfil','Atualizou foto de perfil');
  await carregarMusicosFuncoes();
}

async function salvarPerfil() {
  const podeEditar = isAdmin || perfilMusicoId === meuMusicoId;
  if (!podeEditar) return;
  const nome = document.getElementById('inpNomePerfil').value.trim();
  const telefone = document.getElementById('inpTelefonePerfil').value.trim();
  if (!nome) { alert('Digite o nome.'); return; }
  await sb.from('musicos').update({ nome, telefone: telefone||null }).eq('id', perfilMusicoId);
  fecharModal('modalPerfil');
  await registrarLog('perfil','Atualizou dados do perfil');
  await carregarMusicosFuncoes();
}