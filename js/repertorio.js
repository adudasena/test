let cifraConteudo = '';

async function carregarLouvores() {
  const { data } = await sb.from('louvores_semana').select('*').order('ordem');
  louvores = data || [];
  renderLouvores();
  document.getElementById('numMusicas').textContent = louvores.length;
}

function renderLouvores() {
  const lista = document.getElementById('listaLouvores');
  if (!louvores.length) { lista.innerHTML = '<div class="empty"><div class="empty-icon">🎵</div><div class="empty-text">Nenhuma música ainda</div></div>'; return; }
  lista.innerHTML = louvores.map((l,i) => `
  <div class="louvor-item">
    <div class="louvor-num">${i+1}</div>
    <div class="louvor-info"><div class="louvor-nome">${l.nome}</div><div class="louvor-artista">${l.artista||''}</div></div>
    <div class="louvor-actions">
      <span class="louvor-tom">${l.tom}</span>
      <button class="btn-small" onclick="abrirCifra('${l.id}')">Cifra</button>
      <button class="btn-danger" onclick="removerLouvor('${l.id}')">✕</button>
    </div>
  </div>`).join('');
}

function abrirModalLouvor() { document.getElementById('modalLouvor').classList.remove('hidden'); }

async function salvarLouvor() {
  const nome = document.getElementById('inpNomeLouvor').value.trim();
  const artista = document.getElementById('inpArtista').value.trim();
  const tom = document.getElementById('inpTom').value;
  const url = document.getElementById('inpUrl').value.trim();
  const cifraTexto = document.getElementById('inpCifra').value.trim();
  if (!nome) { alert('Digite o nome da música.'); return; }
  const { data: louvor, error } = await sb.from('louvores_semana').insert({ nome, artista, tom, url_cifra: url, ordem: louvores.length+1 }).select().single();
  if (error) { alert('Erro: '+error.message); return; }
  if (cifraTexto && louvor) {
    await sb.from('cifras').insert({ louvor_id: louvor.id, tom_original: tom, conteudo: cifraTexto, autor: artista });
  }
  fecharModal('modalLouvor');
  document.getElementById('inpNomeLouvor').value='';
  document.getElementById('inpArtista').value='';
  document.getElementById('inpUrl').value='';
  document.getElementById('inpCifra').value='';
  await registrarLog('repertorio',`Adicionou música: ${nome} (Tom: ${tom})`);
  await carregarLouvores();
}

async function removerLouvor(id) {
  const l = louvores.find(x=>x.id===id);
  if (!confirm('Remover "'+(l?l.nome:'esta música')+'"?')) return;
  await sb.from('louvores_semana').delete().eq('id',id);
  await registrarLog('repertorio',`Removeu música: ${l?l.nome:id}`);
  await carregarLouvores();
}

function carregarListaCifras() {
  const lista = document.getElementById('listaCifras');
  if (!louvores.length) { lista.innerHTML = '<div class="empty"><div class="empty-icon">🎸</div><div class="empty-text">Adicione músicas no Repertório</div></div>'; return; }
  lista.innerHTML = louvores.map((l,i) => `
  <div class="louvor-item" onclick="abrirCifra('${l.id}')" style="cursor:pointer;">
    <div class="louvor-num">${i+1}</div>
    <div class="louvor-info"><div class="louvor-nome">${l.nome}</div><div class="louvor-artista">${l.artista||''}</div></div>
    <span class="louvor-tom">${l.tom}</span>
  </div>`).join('');
}

async function abrirCifra(louvorId) {
  const l = louvores.find(x=>x.id===louvorId);
  if (!l) return;
  cifraAtual = l; tomOffset = 0;
  document.getElementById('cifraTitulo').textContent = l.nome;
  document.getElementById('cifraArtista').textContent = l.artista||'';
  document.getElementById('tomAtual').textContent = l.tom;
  document.getElementById('cifraBody').innerHTML = '<div style="padding:30px;text-align:center;color:rgba(180,120,80,0.6)"><span class="spinner"></span> Carregando...</div>';
  document.getElementById('telaConsulta').classList.remove('hidden');
  const { data } = await sb.from('cifras').select('*').eq('louvor_id', louvorId).limit(1);
  if (data && data.length > 0) {
    cifraConteudo = data[0].conteudo;
    renderCifra(cifraConteudo, 0);
  } else {
    cifraConteudo = '';
    document.getElementById('cifraBody').innerHTML = '<div style="padding:30px;text-align:center;color:rgba(180,120,80,0.5)"><div style="font-size:40px;margin-bottom:12px">🎸</div><div style="font-size:13px">Cifra não cadastrada ainda.</div><div style="font-size:11px;margin-top:8px;opacity:0.7">O ADM pode adicionar a cifra ao editar esta música.</div></div>';
  }
  await registrarLog('cifra',`Abriu cifra: ${l.nome} (Tom: ${l.tom})`);
}

function renderCifra(texto, offset) {
  const html = texto.split('\n').map(linha => {
    if (linha.startsWith('[')) return `<span class="section-tag">${linha}</span>`;
    return linha.replace(/\b([A-G][#b]?(?:m|maj|dim|aug|sus|add)?[0-9]?)\b/g, match => {
      const base = match.replace(/m$|maj.*|dim.*|aug.*|sus.*|add.*|[0-9].*/g,'');
      const idx = TONS.indexOf(base);
      if (idx===-1||offset===0) return `<span class="chord">${match}</span>`;
      const novoBase = TONS[((idx+offset)%12+12)%12];
      return `<span class="chord">${novoBase}${match.slice(base.length)}</span>`;
    });
  }).join('\n');
  document.getElementById('cifraBody').innerHTML = html;
}

function transporTom(delta) {
  tomOffset += delta;
  const idx = TONS.indexOf(cifraAtual.tom);
  document.getElementById('tomAtual').textContent = TONS[((idx+tomOffset)%12+12)%12];
  renderCifra(cifraConteudo, tomOffset);
  registrarLog('cifra',`Transpos tom: ${cifraAtual.nome} → ${document.getElementById('tomAtual').textContent}`);
}

function fecharCifra() { document.getElementById('telaConsulta').classList.add('hidden'); cifraAtual=null; tomOffset=0; }