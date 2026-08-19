const SUPABASE_URL = 'https://ssfzkllzwbhmtkfgxbis.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzZnprbGx6d2JobXRrZmd4YmlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2OTYwMjMsImV4cCI6MjA5ODI3MjAyM30.R-JAS_UzMPq7kYVI4A4TY-0i8CQWP_S5DDMnzcBQCKg';
const ADM_EMAIL = atob('bG91dm9ybWFkdXJlaXJhMjAyNkBnbWFpbC5jb20=');

const { createClient } = supabase;
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

const _hashParams = new URLSearchParams(window.location.hash.replace('#',''));
const _tipoAuth = _hashParams.get('type'); 

let _modoSenha = false;
let currentUser = null;
let isAdmin = false;
let louvores = [];
let escalados = [];
let cultoAtual = null;
let cifraAtual = null;
let tomOffset = 0;
let eventosAgenda = [];
let diasSelecionados = [];
let meuMusicoId = null;

const DIAS_LABEL = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const TEMAS = [
 { id: 'chama', nome: 'Chama', desc: 'Tema original do app', cor1: '#C01515', cor2: '#8B0D0D' },
 { id: 'prata', nome: 'Prata', desc: 'Elegante e minimalista', cor1: '#C4C9D1', cor2: '#8A8F99' },
 { id: 'dourado', nome: 'Dourado', desc: 'Nobre e celebrativo', cor1: '#D4A017', cor2: '#9C7410' },
];
let temaAtual = 'chama';
const TONS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

async function registrarLog(acao, detalhe='') {
  if (!currentUser) return;
  await sb.from('logs').insert({ user_email: currentUser.email, acao, detalhe });
}