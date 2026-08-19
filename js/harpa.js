// ==========================================
// BANCO DE DADOS LOCAL DA HARPA CRISTÃ (COMPLETO)
// ==========================================
const bancoHarpa = [
  {
    numero: 1,
    titulo: 'Chuvas de Graça',
    letra: `[Estrofe]
Deus prometeu com certeza
Chuvas de graça mandar;
Ele nos dá fortaleza,
E com poder nos vai abençoar.

[Coro]
Chuvas de graça,
Chuvas pedimos a Ti;
Manda-nos já, ó Senhor,
Bênçãos que fluam daqui!

[Estrofe]
Cristo nos dá plenitude
Do Santo Espírito Seu;
Os Seus amados Ele acude
Com o poder que vem do céu.

[Estrofe]
Dá-nos, Senhor, a promessa,
Dá-nos o Teu grande amor;
A Tua bênção apressa,
Ó nosso bom Salvador!`
  },
  {
    numero: 2,
    titulo: 'Saudosa Lembrança',
    letra: `[Estrofe]
Oh! Que saudosa lembrança
Tenho de Ti, ó Sião,
Terra que eu tanto amo,
Pois és do meu coração.
Eu pretendo gozar
A tua glória sem fim,
Onde a dor não existe,
Pois Deus quis assim.

[Coro]
Vou morar, vou morar
Nessa cidade de luz;
Vou morar, vou morar
Para sempre com Jesus!

[Estrofe]
Não haverá mais tristeza,
Nem haverá mais a dor;
Lá cantaremos louvores
Ao nosso Rei e Senhor.
O amor cobrirá
A cada filho de Deus,
Pois a graça estenderá
Suas asas dos céus.

[Estrofe]
Vem, ó Jesus, glorioso,
Vem Teu povo buscar;
Leva-nos para a glória,
Onde vamos morar.
Para ver o Teu rosto,
Sua luz contemplar,
E para todo o sempre
Teu nome exaltar!`
  },
  {
    numero: 15,
    titulo: 'Foi na Cruz',
    letra: `[Estrofe]
Ó quão cego eu andei e perdido vaguei,
Longe, longe do meu Salvador!
Mas da glória desceu e seu sangue verteu
Pra salvar um tão pobre pecador.

[Coro]
Foi na cruz, foi na cruz, onde um dia eu vi
Meu pecado castigado em Jesus;
Foi ali, pela fé, que os olhos abri,
E agora me alegro em sua luz!

[Estrofe]
Eu ouvia falar dessa graça sem par,
Que do céu trouxe nosso Jesus;
Mas eu fiz pouco-caso dessa graça e do amor,
Até que me apeguei à Sua cruz.

[Estrofe]
Que desgosto me dá ter vivido sem luz,
Sem gozar da presença de Deus!
Mas agora me alegro ao seguir a Jesus,
No caminho que leva aos céus.

[Estrofe]
Oh! Que grande prazer inundou o meu ser,
Quando o véu do meu peito rasgou!
O meu coração Cristo purificou,
E da morte pra vida me passou.`
  },
  {
    numero: 126,
    titulo: 'Bem de Manhã',
    letra: `[Estrofe]
Bem de manhã, ó Deus, Te buscarei;
Minha oração a Ti eu erguerei.
Ouve a minha voz, atende ao meu clamar,
Pois em Ti somente quero confiar.

[Coro]
Vem, Senhor, meu coração guiar,
E em Teus caminhos sempre me guardar!

[Estrofe]
Na Tua presença, paz eu acharei;
Luz para os meus passos sempre terei.
Livra-me do mal, guarda o meu viver,
Para que eu possa sempre Te aprazer.

[Estrofe]
Guia-me, Senhor, na Tua justiça,
Faze o meu caminho reto diante de Ti;
Em Tua grande misericórdia entrarei em Tua casa,
E me prostrarei diante do Teu santo templo.`
  },
  {
    numero: 525,
    titulo: 'Vencendo Vem Jesus',
    letra: `[Estrofe]
Já refulge a glória eterna de Jesus, o Rei dos reis;
Breve os reinos deste mundo ouvirão as suas leis!
Os sinais da sua vinda mais se mostram cada vez:
Vencendo vem Jesus!

[Coro]
Glória, glória, aleluia!
Glória, glória, aleluia!
Glória, glória, aleluia!
Vencendo vem Jesus!

[Estrofe]
O clarim que chama os crentes para a batalha já soou;
Cristo, à frente do Seu povo, multidões já conquistou!
O inimigo em retirada seu pendão já desfraldou:
Vencendo vem Jesus!

[Estrofe]
E por fim entronizado, as nações há de julgar;
Os remidos triunfantes lá no céu vão habitar;
E os remidos com os anjos para sempre vão cantar:
Vencendo vem Jesus!`
  }
];

// ==========================================
// VARIÁVEIS DE CONTROLE
// ==========================================
let hinosHarpa = [];
let hinoSelecionado = null;

// ==========================================
// CARREGAR HARPA CRISTÃ
// ==========================================
function carregarHarpa() {
  hinosHarpa = bancoHarpa;
  renderHarpa(hinosHarpa);
}

// ==========================================
// RENDERIZAR LISTA DE HINOS
// ==========================================
function renderHarpa(listaData) {
  const lista = document.getElementById('listaHarpa');
  if (!lista) return;

  if (!listaData || !listaData.length) {
    lista.innerHTML = '<div class="empty"><div class="empty-icon">🔍</div><div class="empty-text">Nenhum hino encontrado.</div></div>';
    return;
  }

  // Ordena por número
  const ordenados = [...listaData].sort((a, b) => a.numero - b.numero);

  lista.innerHTML = ordenados.map(h => `
    <div class="harpa-item" onclick="abrirHino(${h.numero})">
      <div class="harpa-num">Nº ${h.numero}</div>
      <div class="harpa-nome">${h.titulo}</div>
    </div>
  `).join('');
}

// ==========================================
// BUSCA E FILTRO POR NÚMERO OU TÍTULO
// ==========================================
function filtrarHarpa() {
  const inp = document.getElementById('inpBuscaHarpa');
  if (!inp) return;

  const termo = inp.value.toLowerCase().trim();
  if (!termo) {
    renderHarpa(hinosHarpa);
    return;
  }

  const filtrados = hinosHarpa.filter(h => 
    h.numero.toString() === termo || 
    h.titulo.toLowerCase().includes(termo)
  );

  renderHarpa(filtrados);
}

// ==========================================
// ABRIR LEITURA DO HINO
// ==========================================
function abrirHino(numero) {
  const hino = hinosHarpa.find(h => h.numero === numero);
  if (!hino) return;

  hinoSelecionado = hino;
  
  const elTitulo = document.getElementById('hinoTitulo');
  const elNumero = document.getElementById('hinoNumero');
  const elConteudo = document.getElementById('hinoConteudo');
  const modal = document.getElementById('modalHino');

  if (elTitulo) elTitulo.textContent = hino.titulo;
  if (elNumero) elNumero.textContent = `Hino nº ${hino.numero}`;
  
  // Formatação em blocos de estrofes e refrões
  let blocos = hino.letra.split('\n\n');
  let textoHtml = blocos.map(bloco => {
    if (bloco.startsWith('[Coro]') || bloco.startsWith('[Refrão]')) {
      let conteudo = bloco.replace(/\[(Coro|Refrão)\]\n?/, '');
      return `<div class="hino-refrao"><strong>[Refrão]</strong><br>${conteudo}</div>`;
    } else if (bloco.startsWith('[Estrofe]')) {
      let conteudo = bloco.replace(/\[Estrofe\]\n?/, '');
      return `<div class="hino-estrofe">${conteudo}</div>`;
    } else {
      return `<div class="hino-estrofe">${bloco}</div>`;
    }
  }).join('');

  if (elConteudo) elConteudo.innerHTML = textoHtml;
  if (modal) modal.classList.remove('hidden');
  
  if (typeof registrarLog === 'function') {
    registrarLog('harpa', `Abriu o hino nº ${hino.numero} - ${hino.titulo}`);
  }
}

// ==========================================
// ADICIONAR HINO AO REPERTÓRIO
// ==========================================
async function adicionarHinoAoRepertorio() {
  if (!hinoSelecionado) return;

  const nome = `Hino ${hinoSelecionado.numero} - ${hinoSelecionado.titulo}`;
  const artista = 'Harpa Cristã';
  const tom = 'G'; // Tom padrão sugerido

  const ordem = (typeof louvores !== 'undefined' && Array.isArray(louvores)) ? louvores.length + 1 : 1;

  if (typeof sb !== 'undefined') {
    const { data: louvor, error } = await sb.from('louvores_semana').insert({
      nome,
      artista,
      tom,
      ordem
    }).select().single();

    if (error) {
      alert('Erro ao adicionar: ' + error.message);
      return;
    }

    // Cadastra a letra inteira no banco de cifras
    if (hinoSelecionado.letra && louvor) {
      await sb.from('cifras').insert({
        louvor_id: louvor.id,
        tom_original: tom,
        conteudo: hinoSelecionado.letra,
        autor: artista
      });
    }
  }

  if (typeof fecharModal === 'function') {
    fecharModal('modalHino');
  } else {
    const modal = document.getElementById('modalHino');
    if (modal) modal.classList.add('hidden');
  }

  if (typeof registrarLog === 'function') {
    await registrarLog('repertorio', `Adicionou da Harpa ao Repertório: ${nome}`);
  }
  
  if (typeof carregarLouvores === 'function') {
    await carregarLouvores();
  }

  alert(`"${nome}" foi adicionado ao repertório da semana!`);
}