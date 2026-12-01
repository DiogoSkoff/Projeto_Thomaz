/* ==========================================================
   Ficha Ordem Paranormal: lógica da página (app.js)
   criado por: DiogoSk

   Uso: deixe este arquivo na mesma pasta do index.html e abra o
   index.html no navegador. As fichas ficam no localStorage.
   Itens marcados com [conferir] vêm de memória e não estavam nos
   resumos do livro v1.3 usados no projeto.
   ========================================================== */
(function () {
'use strict';

/* ==========================================================
   DADOS DAS REGRAS (portados do programa em C)
   ========================================================== */
const ATRIB = [
  { n: 'Agilidade', s: 'AGI' }, { n: 'Força', s: 'FOR' }, { n: 'Intelecto', s: 'INT' },
  { n: 'Presença', s: 'PRE' }, { n: 'Vigor', s: 'VIG' }
];
const AGI = 0, FOR = 1, INT = 2, PRE = 3, VIG = 4;

/* nome, atributo padrão, só treinada [conferir esta última coluna no livro] */
const PERICIAS = [
  ['Acrobacia', AGI, 0], ['Adestramento', PRE, 1], ['Artes', PRE, 1], ['Atletismo', FOR, 0],
  ['Atualidades', INT, 0], ['Ciências', INT, 1], ['Crime', AGI, 1], ['Diplomacia', PRE, 0],
  ['Enganação', PRE, 0], ['Fortitude', VIG, 0], ['Furtividade', AGI, 0], ['Iniciativa', AGI, 0],
  ['Intimidação', PRE, 0], ['Intuição', PRE, 0], ['Investigação', INT, 0], ['Luta', FOR, 0],
  ['Medicina', INT, 0], ['Ocultismo', INT, 1], ['Percepção', PRE, 0], ['Pilotagem', AGI, 1],
  ['Pontaria', AGI, 0], ['Profissão', INT, 1], ['Reflexos', AGI, 0], ['Religião', PRE, 1],
  ['Sobrevivência', INT, 0], ['Tática', INT, 1], ['Tecnologia', INT, 1], ['Vontade', PRE, 0]
].map(([nome, atrib, so]) => ({ nome, atrib, so }));
const P = {};
PERICIAS.forEach((p, i) => { P[p.nome] = i; });

const CLASSES = [
  { nome: 'Combatente', pvB: 20, pvN: 4, peB: 2, peN: 2, sanB: 12, sanN: 3, livres: 1,
    prof: 'armas simples, armas táticas e proteções leves',
    info: 'Especializado em combate direto: linha de frente, armas e resistência.' },
  { nome: 'Especialista', pvB: 16, pvN: 3, peB: 3, peN: 3, sanB: 16, sanN: 4, livres: 7,
    prof: 'armas simples e proteções leves',
    info: 'Resolve problemas com perícias, conhecimento, técnica e improvisação.' },
  { nome: 'Ocultista', pvB: 12, pvN: 2, peB: 4, peN: 4, sanB: 20, sanN: 5, livres: 3,
    prof: 'armas simples',
    info: 'Compreende e usa o paranormal por meio de rituais.' }
];

const ORIGENS = [
  { nome: 'Acadêmico', p: ['Ciências', 'Investigação'], poder: 'Saber é Poder', ef: 'Em testes de Intelecto, gaste 2 PE para +5.' },
  { nome: 'Agente de Saúde', p: ['Intuição', 'Medicina'], poder: 'Técnica Medicinal', ef: 'Ao curar alguém, soma Intelecto aos PV curados.' },
  { nome: 'Amnésico', p: null, poder: 'Vislumbres do Passado', ef: '1x por sessão, teste de INT (DT 10) para reconhecer algo familiar; sucesso dá 1d4 PE temporários. As duas perícias são escolhidas pelo mestre.' },
  { nome: 'Artista', p: ['Artes', 'Enganação'], poder: 'Magnum Opus', ef: '1x por missão, se reconhecido por alguém: +5 em PRE e perícias de PRE contra a pessoa.' },
  { nome: 'Atleta', p: ['Acrobacia', 'Atletismo'], poder: '110%', ef: 'Em testes de FOR ou AGI (exceto Luta e Pontaria), gaste 2 PE para +5.' },
  { nome: 'Chef', p: ['Fortitude', 'Profissão'], poder: 'Ingrediente Secreto', ef: null },
  { nome: 'Criminoso', p: ['Crime', 'Furtividade'], poder: 'O Crime Compensa', ef: null },
  { nome: 'Cultista Arrependido', p: ['Ocultismo', 'Religião'], poder: 'Traços do Outro Lado', ef: 'Altera a SAN inicial. Use o ajuste manual de SAN máxima (aba Personagem) com o valor do livro.' },
  { nome: 'Desgarrado', p: ['Fortitude', 'Sobrevivência'], poder: 'Calejado', ef: '+1 PV a cada 5% de NEX (já aplicado nos PV).' },
  { nome: 'Engenheiro', p: ['Profissão', 'Tecnologia'], poder: 'Ferramenta Favorita', ef: 'Um item escolhido (que não seja arma) conta como uma categoria abaixo.' },
  { nome: 'Executivo', p: ['Diplomacia', 'Profissão'], poder: 'Processo Otimizado', ef: 'Em teste estendido ou revisão de documentos, gaste 2 PE para +5.' },
  { nome: 'Investigador', p: ['Investigação', 'Percepção'], poder: 'Faro para Pistas', ef: '1x por cena, ao procurar pistas, gaste 1 PE para +5.' },
  { nome: 'Lutador', p: ['Luta', 'Reflexos'], poder: 'Mão Pesada', ef: '+2 no dano de ataques corpo a corpo (some na rolagem de dano).' },
  { nome: 'Magnata', p: ['Diplomacia', 'Pilotagem'], poder: 'Patrocinador da Ordem', ef: null },
  { nome: 'Mercenário', p: ['Iniciativa', 'Intimidação'], poder: 'Posição de Combate', ef: null },
  { nome: 'Militar', p: ['Pontaria', 'Tática'], poder: 'Para Bellum', ef: null },
  { nome: 'Operário', p: ['Fortitude', 'Profissão'], poder: 'Ferramenta de Trabalho', ef: null },
  { nome: 'Policial', p: ['Percepção', 'Pontaria'], poder: 'Patrulha', ef: '+2 na Defesa (já aplicado).' },
  { nome: 'Religioso', p: ['Religião', 'Vontade'], poder: 'Acalentar', ef: null },
  { nome: 'Servidor Público', p: ['Intuição', 'Vontade'], poder: 'Espírito Cívico', ef: null },
  { nome: 'Teórico da Conspiração', p: ['Investigação', 'Ocultismo'], poder: 'Eu Já Sabia', ef: null },
  { nome: 'T.I.', p: ['Investigação', 'Tecnologia'], poder: 'Motor de Busca', ef: null },
  { nome: 'Trabalhador Rural', p: ['Adestramento', 'Sobrevivência'], poder: 'Desbravador', ef: 'Gaste 2 PE para +5 em Adestramento ou Sobrevivência; sem penalidade por terreno difícil.' },
  { nome: 'Trambiqueiro', p: ['Crime', 'Enganação'], poder: 'Impostor', ef: '1x por cena, gaste 2 PE para trocar um teste de perícia por Enganação.' },
  { nome: 'Universitário', p: ['Atualidades', 'Investigação'], poder: 'Dedicação', ef: '+1 PE e +1 PE a cada NEX ímpar; limite de PE por turno +1 (já aplicado) [conferir a contagem].' },
  { nome: 'Vítima', p: ['Reflexos', 'Vontade'], poder: 'Cicatrizes Psicológicas', ef: '+1 SAN a cada 5% de NEX (já aplicado na SAN).' }
];
const oi = n => ORIGENS.findIndex(o => o.nome === n);
const O_DESGARRADO = oi('Desgarrado'), O_UNIV = oi('Universitário'), O_VITIMA = oi('Vítima'),
      O_POLICIAL = oi('Policial'), O_CULTISTA = oi('Cultista Arrependido');

const MARCOS_TRILHA = [10, 40, 65, 99];
const TRILHAS = [
  /* Combatente */
  { nome: 'Aniquilador', classe: 0, resumo: 'especialização em uma arma',
    hab: ['A Favorita', 'Técnica Secreta', 'Técnica Sublime', 'Máquina de Matar'],
    ef: ['Escolha uma arma favorita; a categoria dela diminui em I.',
         'Categoria -II. Ao atacar, 2 PE para +1 alvo adjacente ou +1 no multiplicador de crítico (+2 PE por efeito extra).',
         'Novas opções: +2 (ou +5) na margem de ameaça, ou ignorar até 5 de resistência a dano.',
         'Categoria -III; a arma favorita ganha +2 na margem de ameaça e +1 dado de dano.'] },
  { nome: 'Comandante de Campo', classe: 0, resumo: 'liderança e coordenação',
    hab: ['Inspirar Confiança', 'Estrategista', 'Brecha na Guarda', 'Oficial Comandante'],
    ef: ['Reação, 2 PE: aliado em alcance curto repete um teste recém-feito.',
         'Padrão, 1 PE por aliado (limite: INT): ganham uma ação de movimento extra no próximo turno.',
         'Reação, 2 PE: quando um aliado acerta um inimigo, você ou outro aliado ataca de novo; alcances das anteriores viram médio.',
         'Padrão, 5 PE: cada aliado visto em alcance médio ganha uma ação padrão extra no próximo turno.'] },
  { nome: 'Guerreiro', classe: 0, resumo: 'combate corpo a corpo',
    hab: ['Técnica Letal', 'Revidar', 'Força Opressora', 'Potência Máxima'],
    ef: ['+2 na margem de ameaça dos ataques corpo a corpo.',
         'Ao bloquear, reação e 2 PE para contra-atacar corpo a corpo.',
         'Ao acertar corpo a corpo, 1 PE para tentar derrubar ou empurrar (ação livre); se derrubar, 1 PE para atacar de novo.',
         'Ataque Especial corpo a corpo dobra todos os bônus numéricos.'] },
  { nome: 'Operações Especiais', classe: 0, resumo: 'eficiência e ações extras',
    hab: ['Iniciativa Aprimorada', 'Ataque Extra', 'Surto de Adrenalina', 'Sempre Alerta'],
    ef: ['+5 em Iniciativa (já aplicado) e ação de movimento extra na 1ª rodada.',
         '1x por rodada, 2 PE para um ataque adicional.',
         '1x por rodada, 5 PE para uma ação padrão ou de movimento extra.',
         'Ação padrão extra no início de cada cena de combate.'] },
  { nome: 'Tropa de Choque', classe: 0, resumo: 'resistência e proteção dos aliados',
    hab: ['Casca Grossa', 'Cai Dentro', 'Duro de Matar', 'Inquebrável'],
    ef: ['+1 PV a cada 5% de NEX (já aplicado); ao bloquear, soma VIG à resistência a dano.',
         'Reação, 1 PE: inimigo que ataca aliado faz Vontade (DT por VIG) ou deve atacar você.',
         'Reação, 2 PE: metade do dano não paranormal (também o paranormal a partir do NEX 85%).',
         'Machucado: +5 Defesa e resistência a dano 5; morrendo, ainda pode agir.'] },
  /* Especialista */
  { nome: 'Atirador de Elite', classe: 1, resumo: 'precisão com armas de fogo',
    hab: ['Mira de Elite', 'Disparo Letal', 'Disparo Impactante', 'Atirar para Matar'],
    ef: ['Proficiência com armas de balas longas; soma INT ao dano delas.',
         'Depois de mirar, 1 PE: +2 na margem de ameaça do próximo ataque.',
         'Ataque com arma de fogo: 2 PE para trocar o dano por derrubar, desarmar, empurrar ou quebrar.',
         'Crítico com arma de fogo causa dano máximo sem rolar.'] },
  { nome: 'Infiltrador', classe: 1, resumo: 'furtividade e ataques oportunos',
    hab: ['Ataque Furtivo', 'Gatuno', 'Assassinar', 'Sombra Fugaz'],
    ef: ['1x por rodada, 1 PE: +1d6 de dano em alvo desprevenido ou flanqueado (2d6 em 40%, 3d6 em 65%, 4d6 em 99%).',
         '+5 em Atletismo e Crime (já aplicado); desloca-se normalmente ao se esconder.',
         'Movimento + 3 PE: analisa um alvo; o próximo Furtivo dobra os dados extras (Fortitude evita inconsciente/morrendo).',
         '3 PE para ignorar a penalidade de Furtividade após atacar ou agir de forma chamativa.'] },
  { nome: 'Médico de Campo', classe: 1, resumo: 'suporte e tratamento (exige treino em Medicina e kit de medicina)',
    hab: ['Paramédico', 'Equipe de Trauma', 'Resgate', 'Reanimação'],
    ef: ['Padrão, 2 PE: cura 2d10 PV em si ou aliado adjacente (+1d10 em 40%, 65% e 99%, +1 PE por dado).',
         'Padrão, 2 PE: remove uma condição negativa de aliado adjacente (exceto morrendo).',
         '1x por rodada, aproxima-se de aliado ferido sem custo; ambos +5 Defesa; carregar ocupa metade dos espaços.',
         '1x por cena, completa e 10 PE: traz de volta quem morreu na cena (exceto dano massivo).'] },
  { nome: 'Negociador', classe: 1, resumo: 'influência social e contatos',
    hab: ['Eloquência', 'Discurso Motivador', 'Eu Conheço um Cara', 'Truque de Mestre'],
    ef: ['Completa, 1 PE por alvo: Diplomacia, Enganação ou Intimidação contra Vontade deixa o alvo fascinado.',
         'Padrão, 4 PE: você e aliados ganham bônus em perícias até o fim da cena (8 PE em 65% aumenta).',
         '1x por missão, pede um favor a um contato (o mestre decide).',
         '5 PE: reproduz uma habilidade que viu um aliado usar na cena.'] },
  { nome: 'Técnico', classe: 1, resumo: 'manutenção e improvisação',
    hab: ['Inventário Otimizado', 'Remendão', 'Improvisar', 'Preparado para Tudo'],
    ef: ['Soma INT à FOR para a capacidade de carga (já aplicado).',
         "Completa, 1 PE: remove 'quebrado' de equipamento adjacente; equipamentos gerais têm categoria -I.",
         'Completa, 2 PE (+2 por categoria): cria equipamento geral que dura a cena.',
         'Movimento, 3 PE por categoria: declara que tem um item não-arma guardado.'] },
  /* Ocultista */
  { nome: 'Conduíte', classe: 2, resumo: 'alcance e velocidade dos rituais',
    hab: ['Ampliar Ritual', 'Acelerar Ritual', 'Anular Ritual', 'Canalizar o Medo'],
    ef: ['+2 PE: alcance um passo maior ou dobra a área do ritual.',
         '1x por rodada, +4 PE: conjura um ritual como ação livre.',
         'Ao ser alvo de ritual, paga o mesmo PE e faz teste oposto de Ocultismo para anulá-lo.',
         'Aprende o ritual Canalizar o Medo.'] },
  { nome: 'Flagelador', classe: 2, resumo: 'converter dor em poder',
    hab: ['Poder do Flagelo', 'Abraçar a Dor', 'Absorver Agonia', 'Medo Tangível'],
    ef: ['Paga PE de rituais com PV (2 PV por PE); esses PV só voltam com descanso.',
         'Reação, 2 PE: metade do dano não paranormal.',
         'Reduzir inimigos a 0 PV com ritual dá PE temporários iguais ao círculo.',
         'Aprende o ritual Medo Tangível.'] },
  { nome: 'Graduado', classe: 2, resumo: 'conhecimento ampliado de rituais',
    hab: ['Saber Ampliado', 'Grimório Ritualístico', 'Rituais Eficientes', 'Conhecendo o Medo'],
    ef: ['Um ritual extra de 1º círculo e mais um a cada novo círculo (fora do limite de rituais).',
         'Grimório com rituais extras (quantidade = INT, de 1º e 2º círculos); precisa empunhar e folhear.',
         '+5 na DT para resistir aos seus rituais.',
         'Aprende o ritual Conhecendo o Medo.'] },
  { nome: 'Intuitivo', classe: 2, resumo: 'resistência paranormal',
    hab: ['Mente Sã', 'Presença Poderosa', 'Inabalável', 'Presença do Medo'],
    ef: ['+5 em testes de resistência contra efeitos paranormais.',
         'Soma PRE ao limite de PE por turno, só para conjurar rituais (não afeta a DT).',
         'Resistência a dano mental e paranormal 10; Vontade bem-sucedida evita o dano reduzido à metade.',
         'Aprende o ritual Presença do Medo.'] },
  { nome: 'Lâmina Paranormal', classe: 2, resumo: 'combate corpo a corpo com rituais',
    hab: ['Lâmina Maldita', 'Gladiador Paranormal', 'Conjuração Marcial', 'Lâmina do Medo'],
    ef: ['Aprende Amaldiçoar Arma (ou +1 PE a reduz a movimento); pode usar Ocultismo para atacar com a arma amaldiçoada.',
         'Ao acertar corpo a corpo, ganha 2 PE temporários (limite por cena = limite de PE).',
         '1x por rodada, ao conjurar ritual de ação padrão, 2 PE para um ataque corpo a corpo grátis.',
         'Aprende o ritual Lâmina do Medo.'] }
];
const ti = n => TRILHAS.findIndex(t => t.nome === n);
const T_TROPA = ti('Tropa de Choque'), T_OPS = ti('Operações Especiais'), T_INFIL = ti('Infiltrador'),
      T_MEDICO = ti('Médico de Campo'), T_TECNICO = ti('Técnico');

const ELEMENTOS = ['Conhecimento', 'Energia', 'Morte', 'Sangue', 'Medo'];
const RIT_DEF = {
  1: { Conhecimento: ['Amaldiçoar Arma', 'Compreensão Paranormal', 'Enfeitiçar', 'Perturbação', 'Ouvir os Sussurros', 'Tecer Ilusão', 'Terceiro Olho'],
       Energia: ['Amaldiçoar Arma', 'Amaldiçoar Tecnologia', 'Coincidência Forçada', 'Eletrocussão', 'Embaralhar', 'Luz', 'Polarização Caótica'],
       Morte: ['Amaldiçoar Arma', 'Cicatrização', 'Consumir Manancial', 'Decadência', 'Definhar', 'Espirais da Perdição', 'Nuvem de Cinzas'],
       Sangue: ['Amaldiçoar Arma', 'Arma Atroz', 'Armadura de Sangue', 'Corpo Adaptado', 'Distorcer Aparência', 'Fortalecimento Sensorial', 'Ódio Incontrolável'],
       Medo: ['Cinerária'] },
  2: { Conhecimento: ['Aprimorar Mente', 'Detecção de Ameaças', 'Esconder dos Olhos', 'Invadir Mente', 'Localização'],
       Energia: ['Chamas do Caos', 'Contenção Fantasmagórica', 'Dissonância Acústica', 'Sopro do Caos', 'Tela de Ruído'],
       Morte: ['Desacelerar Impacto', 'Eco Espiral', 'Paradoxo', 'Miasma Entrópico', 'Velocidade Mortal'],
       Sangue: ['Aprimorar Físico', 'Descarnar', 'Flagelo de Sangue', 'Hemofagia', 'Transfusão Vital'],
       Medo: ['Proteção contra Rituais', 'Rejeitar Névoa'] },
  3: { Conhecimento: ['Alterar Memória', 'Contato Paranormal', 'Mergulho Mental', 'Vidência'],
       Energia: ['Convocação Instantânea', 'Salto Fantasma', 'Transfigurar Água', 'Transfigurar Terra'],
       Morte: ['Âncora Temporal', 'Poeira da Podridão', 'Tentáculos de Lodo', 'Zerar Entropia'],
       Sangue: ['Ferver Sangue', 'Forma Monstruosa', 'Purgatório', 'Vomitar Pestes'],
       Medo: ['Dissipar Ritual'] }
};
RIT_DEF[4] = { Conhecimento: ['Controle Mental', 'Inexistir', 'Possessão'], Energia: ['Alterar Destino', 'Deflagração de Energia', 'Teletransporte'], Morte: ['Convocar o Algoz', 'Distorção Temporal', 'Fim Inevitável'], Sangue: ['Capturar o Coração', 'Invólucro de Carne', 'Vínculo de Sangue'], Medo: ['Canalizar o Medo', 'Conhecendo o Medo', 'Lâmina do Medo', 'Medo Tangível', 'Presença do Medo'] };
const RIT_INFO = {};
(window.RITUAIS_DADOS || []).forEach(r => { RIT_INFO[r.nome + '|' + r.elem + '|' + r.circ] = r; });
const RITUAIS = [];
[1, 2, 3, 4].forEach(c => ELEMENTOS.forEach(e => RIT_DEF[c][e].forEach(nome => RITUAIS.push({ nome, elem: e, circ: c, info: RIT_INFO[nome + '|' + e + '|' + c] || null }))));
const custoRitual = c => (c === 1 ? 1 : c === 2 ? 3 : c === 3 ? 6 : 10);

const PATENTES = [
  { pts: 0, nome: 'Recruta', cred: 'Baixo', itens: '2 itens I' },
  { pts: 20, nome: 'Operador', cred: 'Médio', itens: '3 itens I e 1 item II' },
  { pts: 50, nome: 'Agente Especial', cred: 'Médio', itens: '3 itens I, 2 itens II e 1 item III' },
  { pts: 100, nome: 'Oficial de Operações', cred: 'Alto', itens: '3 itens I, 3 itens II, 2 itens III e 1 item IV' },
  { pts: 200, nome: 'Agente de Elite', cred: 'Ilimitado', itens: '3 itens I, 3 itens II, 3 itens III e 2 itens IV' }
];
const patenteIdx = pts => { for (let i = 4; i > 0; i--) if (pts >= PATENTES[i].pts) return i; return 0; };
const DESLOC_BASE = 9; /* metros [conferir: não consta nos documentos] */
const GRAUS = { 0: 'Leigo', 5: 'Treinado', 10: 'Veterano', 15: 'Expert' };

/* ==========================================================
   ESTADO
   ========================================================== */
const STORE = 'ficha-op-v1';      /* formato antigo: uma ficha só */
const LIB = 'fichas-op-v2';       /* lista de fichas: { atual, fichas: [{ id, atualizado, dados }] } */

function novoEstado() {
  return {
    id: novoId(), exemplo: false, nome: '', idade: '', aparencia: '', personalidade: '', historia: '', objetivo: '', medo: '',
    classe: 0, origem: 0, nex: 5, base: [1, 1, 1, 1, 1],
    incs: { 20: null, 50: null, 80: null, 95: null },
    origemLivres: [null, null], obrig: { lp: P['Luta'], fr: P['Fortitude'] },
    livres: [], up35: [], up70: [], perito: [null, null],
    trilha: -1, trilhaCustom: '', poderes: '', rituais: [], afinidade: '',
    protecao: 0, escudo: false, espacosItens: 0, prestigio: 0, ajusteSan: 0,
    atuais: null, log: []
  };
}

function exemplo() {
  const s = novoEstado();
  Object.assign(s, {
    exemplo: true, nome: 'Agente Exemplo', idade: 29,
    aparencia: 'Ombros largos, cicatriz no queixo.', personalidade: 'Calado, protetor com a equipe.',
    historia: 'Ex-lutador de ringue que presenciou algo que não deveria.', objetivo: 'Manter o grupo vivo.', medo: 'Escuro total.',
    classe: 0, origem: oi('Lutador'), nex: 35, base: [2, 3, 1, 1, 2],
    incs: { 20: FOR, 50: null, 80: null, 95: null },
    obrig: { lp: P['Luta'], fr: P['Fortitude'] },
    livres: [P['Atletismo'], P['Percepção'], P['Intimidação']],
    up35: [P['Luta'], P['Fortitude'], P['Reflexos']],
    trilha: ti('Guerreiro'), prestigio: 20, protecao: 1, escudo: false, espacosItens: 4
  });
  return s;
}

function normalizar(o) {
  const s = novoEstado();
  if (!o || typeof o !== 'object') return s;
  Object.keys(s).forEach(k => { if (o[k] !== undefined && o[k] !== null || k === 'atuais') s[k] = o[k] === undefined ? s[k] : o[k]; });
  const int = (v, a, b, d) => { v = parseInt(v, 10); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  s.classe = int(s.classe, 0, 2, 0);
  s.origem = int(s.origem, 0, ORIGENS.length - 1, 0);
  s.nex = int(s.nex, 5, 99, 5);
  if (s.nex !== 99 && s.nex % 5 !== 0) s.nex = 5;
  s.base = Array.isArray(s.base) && s.base.length === 5 ? s.base.map(v => int(v, 0, 3, 1)) : [1, 1, 1, 1, 1];
  const inc = {};
  [20, 50, 80, 95].forEach(m => { const v = s.incs && s.incs[m]; inc[m] = (v === null || v === undefined) ? null : int(v, 0, 4, null); });
  s.incs = inc;
  const arr = a => (Array.isArray(a) ? a.map(v => (v === null ? null : int(v, 0, PERICIAS.length - 1, null))).filter((v, i, x) => v !== null || false) : []);
  s.livres = arr(s.livres); s.up35 = arr(s.up35); s.up70 = arr(s.up70);
  s.origemLivres = [0, 1].map(i => (s.origemLivres && s.origemLivres[i] !== null && s.origemLivres[i] !== undefined) ? int(s.origemLivres[i], 0, 27, null) : null);
  s.perito = [0, 1].map(i => (s.perito && s.perito[i] !== null && s.perito[i] !== undefined) ? int(s.perito[i], 0, 27, null) : null);
  s.obrig = { lp: int(s.obrig && s.obrig.lp, 0, 27, P['Luta']), fr: int(s.obrig && s.obrig.fr, 0, 27, P['Fortitude']) };
  s.trilha = int(s.trilha, -1, TRILHAS.length - 1, -1);
  s.rituais = Array.isArray(s.rituais) ? s.rituais.map(v => int(v, 0, RITUAIS.length - 1, null)).filter(v => v !== null) : [];
  s.afinidade = ELEMENTOS.includes(s.afinidade) ? s.afinidade : '';
  s.protecao = int(s.protecao, 0, 2, 0);
  s.escudo = !!s.escudo;
  s.espacosItens = int(s.espacosItens, 0, 200, 0);
  s.prestigio = int(s.prestigio, 0, 9999, 0);
  s.ajusteSan = int(s.ajusteSan, -50, 50, 0);
  s.log = Array.isArray(s.log) ? s.log.slice(0, 20) : [];
  ['nome', 'aparencia', 'personalidade', 'historia', 'objetivo', 'medo', 'poderes', 'trilhaCustom'].forEach(k => { s[k] = String(s[k] || ''); });
  if (s.atuais && typeof s.atuais === 'object') {
    s.atuais = { pv: int(s.atuais.pv, 0, 9999, 0), san: int(s.atuais.san, 0, 9999, 0), pe: int(s.atuais.pe, 0, 9999, 0) };
  } else s.atuais = null;
  if (typeof s.id !== 'string' || !s.id) s.id = novoId();
  return s;
}

let state;
let tema = 'dark';
try { if (localStorage.getItem('tema-op') === 'light') tema = 'light'; } catch (e) { /* sem armazenamento */ }
function aplicarTema() { document.documentElement.setAttribute('data-theme', tema); }
aplicarTema();

const ui = {
  tab: 'personagem', rit: {}, ritMsg: null, abertos: {}, modo: 'livres', salvo: null, confirmaExcluir: null, msg: '',
  teste: { pericia: P['Luta'], atrib: 'padrao', extra: 0, dt: 0, ecl: false, per: false, ataq: 0 },
  atrt: { atrib: 0, extra: 0, dt: 0 }, ultimo: null
};

function novoId() { return 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

function lerBiblioteca() {
  try {
    const j = localStorage.getItem(LIB);
    if (j) { const o = JSON.parse(j); if (o && Array.isArray(o.fichas)) return o; }
  } catch (e) { /* sem armazenamento */ }
  return { atual: null, fichas: [] };
}
function escreverBiblioteca(b) {
  try { localStorage.setItem(LIB, JSON.stringify(b)); return true; }
  catch (e) { return false; }
}
function abrirRegistro(reg) { return normalizar(Object.assign({}, reg.dados, { id: reg.id })); }

/* salva (ou atualiza) a ficha aberta na lista */
function gravar() {
  const b = lerBiblioteca();
  const reg = { id: state.id, atualizado: Date.now(), dados: state };
  const k = b.fichas.findIndex(f => f.id === state.id);
  if (k >= 0) b.fichas[k] = reg; else b.fichas.unshift(reg);
  b.atual = state.id;
  ui.salvo = escreverBiblioteca(b);
}

/* ficha que abre ao entrar: a última aberta; migra a ficha única do formato antigo */
function carregarInicial() {
  const b = lerBiblioteca();
  if (b.fichas.length) {
    const reg = b.fichas.find(f => f.id === b.atual) || b.fichas[0];
    return abrirRegistro(reg);
  }
  try {
    const j = localStorage.getItem(STORE);
    if (j) {
      const s = normalizar(JSON.parse(j));
      localStorage.removeItem(STORE);
      if (!s.exemplo) {
        s.id = novoId();
        escreverBiblioteca({ atual: s.id, fichas: [{ id: s.id, atualizado: Date.now(), dados: s }] });
        return s;
      }
    }
  } catch (e) { /* ignora */ }
  return null;
}

/* ==========================================================
   CÁLCULOS
   ========================================================== */
const nexNivel = n => (n >= 99 ? 20 : Math.floor(n / 5));
const circuloMax = n => (n >= 85 ? 4 : n >= 55 ? 3 : n >= 25 ? 2 : 1);
const sinal = n => (n >= 0 ? '+' + n : String(n));

function derivar(s) {
  const cl = CLASSES[s.classe], og = ORIGENS[s.origem];
  if (s.trilha >= 0 && TRILHAS[s.trilha].classe !== s.classe) s.trilha = -1;
  if (s.classe !== 1) s.perito = [null, null];

  /* atributos: distribuição + aumentos de NEX */
  const attr = s.base.slice();
  const incPend = [];
  [20, 50, 80, 95].forEach(m => {
    if (s.nex >= m) {
      const a = s.incs[m];
      if (a === null || a === undefined) incPend.push(m);
      else if (attr[a] < 5) attr[a] += 1;
    }
  });
  const pool = 9 - s.base.reduce((x, y) => x + y, 0);

  /* perícias */
  const origSk = og.p === null ? s.origemLivres.filter(x => x !== null) : og.p.map(n => P[n]);
  const obrig = s.classe === 0 ? [s.obrig.lp, s.obrig.fr] : s.classe === 2 ? [P['Ocultismo'], P['Vontade']] : [];
  const fixos = new Set(origSk.concat(obrig));
  const dupes = obrig.filter(x => origSk.includes(x)).length;
  s.livres = s.livres.filter((i, k, a) => !fixos.has(i) && a.indexOf(i) === k);
  const livresMax = cl.livres + attr[INT] + dupes;
  const treinadas = new Set(Array.from(fixos).concat(s.livres));
  s.up35 = s.up35.filter((i, k, a) => treinadas.has(i) && a.indexOf(i) === k);
  s.up70 = s.up70.filter((i, k, a) => s.up35.includes(i) && a.indexOf(i) === k);
  const up35 = s.nex >= 35 ? s.up35 : [];
  const up70 = s.nex >= 70 ? s.up70 : [];
  const upMax = 2 + attr[INT];
  const grau = PERICIAS.map((_, i) => (!treinadas.has(i) ? 0 : up70.includes(i) ? 15 : up35.includes(i) ? 10 : 5));
  const peritoOk = i => i !== null && treinadas.has(i) && i !== P['Luta'] && i !== P['Pontaria'];
  s.perito = s.perito.map(i => (peritoOk(i) ? i : null));
  if (s.perito[0] !== null && s.perito[0] === s.perito[1]) s.perito[1] = null;

  const nx = nexNivel(s.nex);
  const triAtiva = t => s.trilha === t && s.nex >= 10;

  /* recursos */
  let pvMax = cl.pvB + attr[VIG] + (nx - 1) * (cl.pvN + attr[VIG]);
  if (s.origem === O_DESGARRADO) pvMax += nx;
  if (triAtiva(T_TROPA)) pvMax += nx;
  let peMax = cl.peB + attr[PRE] + (nx - 1) * (cl.peN + attr[PRE]);
  if (s.origem === O_UNIV) peMax += 1 + Math.floor((nx + 1) / 2);
  let sanMax = cl.sanB + (nx - 1) * cl.sanN;
  if (s.origem === O_VITIMA) sanMax += nx;
  sanMax = Math.max(1, sanMax + s.ajusteSan);
  const limitePE = nx + (s.origem === O_UNIV ? 1 : 0);

  /* carga e defesa */
  let forca = attr[FOR];
  if (triAtiva(T_TECNICO)) forca += attr[INT];
  const limiteCarga = forca > 0 ? 5 * forca : 2;
  const espacos = s.espacosItens + (s.protecao === 1 ? 2 : s.protecao === 2 ? 5 : 0) + (s.escudo ? 2 : 0);
  const sobrec = espacos > limiteCarga;
  const defParts = [['Base (10 + AGI)', 10 + attr[AGI]]];
  if (s.origem === O_POLICIAL) defParts.push(['Patrulha (origem)', 2]);
  if (s.protecao === 1) defParts.push(['Proteção leve', 5]);
  if (s.protecao === 2) defParts.push(['Proteção pesada', 10]);
  if (s.escudo) defParts.push(['Escudo', 2]);
  if (sobrec) defParts.push(['Sobrecarregado', -5]);
  const defesa = defParts.reduce((a, p) => a + p[1], 0);
  const desloc = DESLOC_BASE - (sobrec ? 3 : 0);
  const semProf = s.protecao === 2 || (s.protecao === 1 && s.classe === 2);

  const bonusTrilha = i => {
    let b = 0;
    if (triAtiva(T_OPS) && i === P['Iniciativa']) b += 5;
    if (s.trilha === T_INFIL && s.nex >= 40 && (i === P['Atletismo'] || i === P['Crime'])) b += 5;
    return b;
  };

  /* pendências e avisos */
  const pend = [];
  if (pool > 0) pend.push({ t: `Distribua mais ${pool} ponto(s) de atributo.`, tab: 'personagem' });
  if (pool < 0) pend.push({ t: `Você usou ${-pool} ponto(s) de atributo a mais.`, tab: 'personagem', ruim: true });
  incPend.forEach(m => pend.push({ t: `NEX ${m}%: escolha o atributo que aumenta em +1.`, tab: 'personagem' }));
  if (og.p === null && s.origemLivres.filter(x => x !== null).length < 2)
    pend.push({ t: 'Origem Amnésico: escolha as duas perícias treinadas.', tab: 'pericias', modo: 'origem' });
  const livresRest = livresMax - s.livres.length;
  if (livresRest > 0) pend.push({ t: `Escolha mais ${livresRest} perícia(s) treinada(s) livre(s).`, tab: 'pericias', modo: 'livres' });
  if (livresRest < 0) pend.push({ t: `Há ${-livresRest} perícia(s) livre(s) a mais que o permitido.`, tab: 'pericias', modo: 'livres', ruim: true });
  if (s.nex >= 35 && up35.length > upMax) pend.push({ t: `Aumento de grau do NEX 35%: ${up35.length} de ${upMax} permitidas.`, tab: 'pericias', modo: 'up35', ruim: true });
  if (s.nex >= 70 && up70.length > upMax) pend.push({ t: `Aumento de grau do NEX 70%: ${up70.length} de ${upMax} permitidas.`, tab: 'pericias', modo: 'up70', ruim: true });
  if (s.classe === 1 && s.perito.filter(x => x !== null).length < 2)
    pend.push({ t: 'Perito: escolha 2 perícias treinadas (exceto Luta e Pontaria).', tab: 'pericias', modo: 'perito' });
  if (s.nex >= 10 && s.trilha < 0 && !s.trilhaCustom.trim()) pend.push({ t: 'Escolha a trilha (liberada no NEX 10%).', tab: 'trilha' });
  if (s.trilha === T_MEDICO && grau[P['Medicina']] === 0) pend.push({ t: 'Médico de Campo exige treino em Medicina.', tab: 'pericias', ruim: true });
  const cmax = circuloMax(s.nex);
  const altos = s.rituais.filter(i => RITUAIS[i].circ > cmax).length;
  if (altos) pend.push({ t: `${altos} ritual(is) de círculo ainda não liberado pelo NEX.`, tab: 'rituais', ruim: true });
  const c1 = s.rituais.filter(i => RITUAIS[i].circ === 1).length;
  if (s.classe === 2 && c1 < 3) pend.push({ t: `O Ocultista começa com 3 rituais de 1º círculo (${c1} de 3).`, tab: 'rituais' });
  if (espacos > 2 * limiteCarga) pend.push({ t: 'Os espaços ocupados passam do dobro do limite de carga.', tab: 'equip', ruim: true });

  return {
    s, cl, og, attr, pool, incPend, origSk, obrig, fixos, dupes, livresMax, livresRest, treinadas, up35, up70, upMax,
    grau, peritoOk, nx, triAtiva, pvMax, peMax, sanMax, limitePE, limiteCarga, espacos, sobrec, defParts, defesa, desloc,
    semProf, bonusTrilha, pend, cmax, bonus: i => grau[i] + bonusTrilha(i),
    poderes: [15, 30, 45, 60, 75, 90].filter(m => s.nex >= m).length,
    pat: patenteIdx(s.prestigio)
  };
}

function atuais(d) {
  const s = d.s;
  const a = s.atuais || { pv: d.pvMax, san: d.sanMax, pe: d.peMax };
  return { pv: Math.min(a.pv, d.pvMax), san: Math.min(a.san, d.sanMax), pe: Math.min(a.pe, d.peMax) };
}
function ataqueEspecial(nex) {
  return nex >= 85 ? { c: 5, b: 20 } : nex >= 55 ? { c: 4, b: 15 } : nex >= 25 ? { c: 3, b: 10 } : { c: 2, b: 5 };
}
function peritoInfo(nex) {
  return nex >= 85 ? { c: 5, f: 12 } : nex >= 55 ? { c: 4, f: 10 } : nex >= 25 ? { c: 3, f: 8 } : { c: 2, f: 6 };
}

/* ==========================================================
   AUXILIARES DE TELA
   ========================================================== */
const esc = v => String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const opt = (v, t, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(t)}</option>`;

function mudar(fn) {
  fn(state);
  state.exemplo = false;
  gravar();
  render();
}

/* ==========================================================
   RENDER: TOPO
   ========================================================== */
function renderTopo(d) {
  const s = d.s, a = atuais(d);
  const resumo = [d.cl.nome, d.og.nome, 'NEX ' + s.nex + '%', PATENTES[d.pat].nome];
  $('#hdr').innerHTML = `
    <div>
      <div class="lbl">Ficha de agente</div>
      <h1>${esc(s.nome.trim() || 'Agente sem nome')}</h1>
      <div class="sub">${esc(resumo.join(' · '))}${s.trilha >= 0 && s.nex >= 10 ? ' · ' + esc(TRILHAS[s.trilha].nome) : s.trilhaCustom.trim() ? ' · ' + esc(s.trilhaCustom) : ''}</div>
    </div>
    <div class="row"><button class="btn sm" data-act="tema" aria-label="Alternar entre modo escuro e claro">${tema === 'dark' ? 'Modo claro' : 'Modo escuro'}</button><div class="stamp">Uso em campo</div></div>`;

  $('#exemplo').innerHTML = s.exemplo
    ? `<div class="banner">Esta é uma ficha de exemplo. Qualquer alteração já vira a sua ficha e fica salva neste navegador. Em <b>Salvar → Nova ficha</b> você começa outra sem perder esta.</div>`
    : '';

  const vital = (k, rot, cur, max) => `
    <div class="vital ${k}">
      <div class="lbl">${rot}</div>
      <div class="nums"><span class="big">${cur}</span><span class="of">/ ${max}</span></div>
      <div class="bar" role="img" aria-label="${rot} ${cur} de ${max}"><i style="width:${max ? Math.round(100 * cur / max) : 0}%"></i></div>
      <div class="steps">
        <button class="btn sm" data-act="vital" data-k="${k}" data-d="-5" aria-label="${rot} menos 5">−5</button>
        <button class="btn sm" data-act="vital" data-k="${k}" data-d="-1" aria-label="${rot} menos 1">−1</button>
        <button class="btn sm" data-act="vital" data-k="${k}" data-d="1" aria-label="${rot} mais 1">+1</button>
        <button class="btn sm" data-act="vital" data-k="${k}" data-d="5" aria-label="${rot} mais 5">+5</button>
      </div>
    </div>`;
  $('#vit').innerHTML = `
    <div class="stack">
      <div class="vitals">
        ${vital('pv', 'Pontos de vida', a.pv, d.pvMax)}
        ${vital('san', 'Sanidade', a.san, d.sanMax)}
        ${vital('pe', 'Pontos de esforço', a.pe, d.peMax)}
      </div>
      <div class="stats">
        <div class="stat"><span class="lbl">Defesa</span><b>${d.defesa}</b></div>
        <div class="stat"><span class="lbl">Deslocamento</span><b>${d.desloc} m</b></div>
        <div class="stat"><span class="lbl">Limite de PE por turno</span><b>${d.limitePE}</b></div>
        <div class="stat${d.sobrec ? ' bad' : ''}"><span class="lbl">Carga</span><b>${d.espacos} / ${d.limiteCarga}</b></div>
      </div>
      <div class="row"><button class="btn sm" data-act="recuperar">Recuperar PV, SAN e PE ao máximo</button></div>
    </div>`;

  $('#pend').innerHTML = d.pend.length
    ? `<h3>Pendências da ficha (${d.pend.length})</h3><div class="pend">${d.pend.map((p, i) => `
        <div class="item"><span class="${p.ruim ? 'badmsg' : ''}">${esc(p.t)}</span>
        <button class="btn sm" data-act="ir" data-i="${i}">Ir para a aba</button></div>`).join('')}</div>`
    : `<div class="okmsg">Ficha completa: nada pendente.</div>`;
}

const ABAS = [['personagem', 'Personagem'], ['pericias', 'Perícias'], ['trilha', 'Trilha e poderes'],
              ['rituais', 'Rituais'], ['equip', 'Equipamento'], ['testes', 'Testes'], ['salvar', 'Salvar']];
function renderAbas() {
  $('#tabs').innerHTML = ABAS.map(([id, t]) =>
    `<button class="tab" role="tab" id="tab-${id}" aria-selected="${ui.tab === id}" data-act="aba" data-id="${id}">${t}</button>`).join('');
}

/* ==========================================================
   ABA: PERSONAGEM
   ========================================================== */
function abaPersonagem(d) {
  const s = d.s;
  const marcos = [20, 50, 80, 95].filter(m => s.nex >= m);
  const nexOps = []; for (let n = 5; n <= 95; n += 5) nexOps.push(n); nexOps.push(99);
  return `
  <div class="grid2">
    <div class="card stack">
      <h2>Identidade</h2>
      <label class="fld"><span class="lbl">Nome</span><input type="text" id="f-nome" data-live="nome" value="${esc(s.nome)}" maxlength="50" autocomplete="off"></label>
      <div class="grid2">
        <label class="fld"><span class="lbl">Idade</span><input type="number" id="f-idade" data-live="idade" value="${esc(s.idade)}" min="0" max="150"></label>
        <label class="fld"><span class="lbl">NEX</span>
          <select id="f-nex" data-bind="nex" data-type="int">${nexOps.map(n => opt(n, n + '%', n === s.nex)).join('')}</select></label>
      </div>
      <div class="grid2">
        <label class="fld"><span class="lbl">Classe</span>
          <select id="f-classe" data-bind="classe" data-type="int">${CLASSES.map((c, i) => opt(i, c.nome, i === s.classe)).join('')}</select></label>
        <label class="fld"><span class="lbl">Origem</span>
          <select id="f-origem" data-bind="origem" data-type="int">${ORIGENS.map((o, i) => opt(i, o.nome, i === s.origem)).join('')}</select></label>
      </div>
      <div class="small muted">${esc(d.cl.info)} Proficiências: ${esc(d.cl.prof)}.</div>
      <div class="small"><b>${esc(d.og.poder)}</b> (origem ${esc(d.og.nome)}): ${esc(d.og.ef || 'veja o texto do poder no livro.')}</div>
      <div class="small muted">Perícias da origem: ${d.og.p ? esc(d.og.p.join(' e ')) : 'duas escolhidas pelo mestre (aba Perícias)'}.</div>
      <details><summary class="small">Ajustes manuais</summary>
        <div class="stack" style="margin-top:8px">
          <label class="fld"><span class="lbl">Ajuste na SAN máxima (ex.: Cultista Arrependido, conforme o livro)</span>
            <input type="number" id="f-ajusan" data-bind="ajusteSan" data-type="int" value="${s.ajusteSan}" min="-50" max="50"></label>
        </div>
      </details>
    </div>

    <div class="card">
      <h2>Atributos</h2>
      <p class="small muted" style="margin-bottom:8px">Todos começam em 1 e você distribui 4 pontos (soma 9, cada um de 0 a 3). Baixar um a 0 devolve 1 ponto. Pontos restantes: <b class="${d.pool ? 'warnmsg' : 'okmsg'}">${d.pool}</b></p>
      <div class="attrs">
        ${ATRIB.map((a, i) => {
          const extra = d.attr[i] - s.base[i];
          return `<div class="attr">
            <div class="name"><b>${a.s}</b><span class="muted">${a.n}</span></div>
            <div class="stepper">
              <button class="btn sm" data-act="attr" data-i="${i}" data-d="-1" ${s.base[i] <= 0 ? 'disabled' : ''} aria-label="Diminuir ${a.n}">−</button>
              <output aria-label="${a.n} base">${s.base[i]}</output>
              <button class="btn sm" data-act="attr" data-i="${i}" data-d="1" ${s.base[i] >= 3 || d.pool <= 0 ? 'disabled' : ''} aria-label="Aumentar ${a.n}">+</button>
              ${extra ? `<span class="tag acc">${sinal(extra)} NEX</span>` : ''}
            </div>
            <div class="final" aria-label="${a.n} final">${d.attr[i]}</div>
          </div>`;
        }).join('')}
      </div>
      ${marcos.length ? `<h3 style="margin:14px 0 8px">Aumentos de atributo</h3><div class="stack">
        ${marcos.map(m => `<label class="fld"><span class="lbl">NEX ${m}%: +1 em</span>
          <select id="f-inc${m}" data-inc="${m}">
            <option value="">Escolha…</option>
            ${ATRIB.map((a, i) => opt(i, a.n, s.incs[m] === i)).join('')}
          </select></label>`).join('')}</div>` : ''}
    </div>
  </div>

  <div class="card stack" style="margin-top:16px">
    <h2>Conceito</h2>
    <div class="grid2">
      <label class="fld"><span class="lbl">Aparência</span><input type="text" id="f-apar" data-live="aparencia" value="${esc(s.aparencia)}" maxlength="100"></label>
      <label class="fld"><span class="lbl">Personalidade</span><input type="text" id="f-pers" data-live="personalidade" value="${esc(s.personalidade)}" maxlength="100"></label>
      <label class="fld"><span class="lbl">Objetivo</span><input type="text" id="f-obj" data-live="objetivo" value="${esc(s.objetivo)}" maxlength="100"></label>
      <label class="fld"><span class="lbl">Medo</span><input type="text" id="f-medo" data-live="medo" value="${esc(s.medo)}" maxlength="100"></label>
    </div>
    <label class="fld"><span class="lbl">História</span><textarea id="f-hist" data-live="historia" maxlength="400">${esc(s.historia)}</textarea></label>
  </div>`;
}

/* ==========================================================
   ABA: PERÍCIAS
   ========================================================== */
function modosDisponiveis(d) {
  const m = [];
  if (d.og.p === null) m.push(['origem', `Origem (${d.s.origemLivres.filter(x => x !== null).length}/2)`]);
  m.push(['livres', `Livres (${d.s.livres.length}/${d.livresMax})`]);
  if (d.s.nex >= 35) m.push(['up35', `Veterano · NEX 35% (${d.up35.length}/${d.upMax})`]);
  if (d.s.nex >= 70) m.push(['up70', `Expert · NEX 70% (${d.up70.length}/${d.upMax})`]);
  if (d.s.classe === 1) m.push(['perito', `Perito (${d.s.perito.filter(x => x !== null).length}/2)`]);
  return m;
}

function abaPericias(d) {
  const s = d.s;
  const modos = modosDisponiveis(d);
  if (!modos.some(m => m[0] === ui.modo)) ui.modo = modos[0][0];
  const explic = {
    origem: 'Clique nas perícias para escolher as duas da origem Amnésico.',
    livres: 'Clique nas perícias para treinar. Perícias da origem e da classe já vêm treinadas.',
    up35: 'Clique em perícias treinadas para elevá-las a Veterano (+10).',
    up70: 'Clique em perícias de grau Veterano para elevá-las a Expert (+15).',
    perito: 'Clique em 2 perícias treinadas (exceto Luta e Pontaria) para o dado extra do Perito.'
  }[ui.modo];

  const podeClicar = i => {
    switch (ui.modo) {
      case 'origem': return !s.origemLivres.includes(i) ? s.origemLivres.some(x => x === null) : true;
      case 'livres': return !d.fixos.has(i);
      case 'up35': return d.treinadas.has(i);
      case 'up70': return s.up35.includes(i);
      case 'perito': return d.peritoOk(i);
    }
    return false;
  };
  const selecionada = i => ({
    origem: s.origemLivres.includes(i), livres: s.livres.includes(i),
    up35: s.up35.includes(i), up70: s.up70.includes(i), perito: s.perito.includes(i)
  }[ui.modo]);

  const linhas = PERICIAS.map((p, i) => {
    const tags = [];
    if (d.og.p === null ? s.origemLivres.includes(i) : d.origSk.includes(i)) tags.push('<span class="tag">origem</span>');
    if (d.obrig.includes(i)) tags.push('<span class="tag">classe</span>');
    if (s.livres.includes(i)) tags.push('<span class="tag">livre</span>');
    if (d.up35.includes(i)) tags.push('<span class="tag acc">veterano</span>');
    if (d.up70.includes(i)) tags.push('<span class="tag acc">expert</span>');
    if (s.perito.includes(i)) tags.push('<span class="tag acc">perito</span>');
    const b = d.bonus(i);
    const click = podeClicar(i);
    return `<button class="skill${click ? ' click' : ''}${selecionada(i) ? ' sel' : ''}${d.grau[i] ? '' : ' untrained'}" ${click ? `data-act="pericia" data-i="${i}"` : 'tabindex="-1" aria-disabled="true"'}>
      <span class="nm">${esc(p.nome)}</span>
      <span class="bn">${sinal(b)}</span>
      <span class="meta"><span>${ATRIB[p.atrib].s}</span><span>${GRAUS[d.grau[i]]}</span>${p.so && !d.grau[i] ? '<span>só treinada</span>' : ''}${d.bonusTrilha(i) ? '<span>trilha ' + sinal(d.bonusTrilha(i)) + '</span>' : ''}${tags.join('')}</span>
    </button>`;
  }).join('');

  const combat = s.classe === 0 ? `
    <div class="card stack">
      <h3>Perícias obrigatórias do Combatente</h3>
      <div class="grid2">
        <label class="fld"><span class="lbl">Luta ou Pontaria</span>
          <select id="f-lp" data-obrig="lp">${opt(P['Luta'], 'Luta', s.obrig.lp === P['Luta'])}${opt(P['Pontaria'], 'Pontaria', s.obrig.lp === P['Pontaria'])}</select></label>
        <label class="fld"><span class="lbl">Fortitude ou Reflexos</span>
          <select id="f-fr" data-obrig="fr">${opt(P['Fortitude'], 'Fortitude', s.obrig.fr === P['Fortitude'])}${opt(P['Reflexos'], 'Reflexos', s.obrig.fr === P['Reflexos'])}</select></label>
      </div>
      <p class="small muted">Se uma delas já vier da origem, você ganha uma perícia livre no lugar.</p>
    </div>` : s.classe === 2 ? `<div class="card small">Ocultista: Ocultismo e Vontade são treinadas automaticamente.</div>` : '';

  return `
  <div class="stack">
    ${combat}
    <div class="card stack">
      <h2>Perícias</h2>
      <div class="modos" role="group" aria-label="O que você está escolhendo">
        ${modos.map(([id, t]) => `<button class="btn${ui.modo === id ? ' on' : ''}" data-act="modo" data-m="${id}" aria-pressed="${ui.modo === id}">${esc(t)}</button>`).join('')}
      </div>
      <p class="small muted">${explic} Perícias livres: ${d.cl.livres} da classe + INT (${d.attr[INT]})${d.dupes ? ' + ' + d.dupes + ' por repetição com a origem' : ''} = ${d.livresMax}. Os aumentos de grau valem para até 2 + INT = ${d.upMax} perícias em cada marco.</p>
      <div class="skills">${linhas}</div>
    </div>
  </div>`;
}

/* ==========================================================
   ABA: TRILHA E PODERES
   ========================================================== */
function abaTrilha(d) {
  const s = d.s;
  let corpo;
  if (s.nex < 10) {
    corpo = `<p class="muted">A trilha é escolhida a partir do NEX 10%. Aumente o NEX na aba Personagem.</p>`;
  } else {
    const cards = TRILHAS.map((t, i) => ({ t, i })).filter(x => x.t.classe === s.classe).map(({ t, i }) => {
      const bloq = i === T_MEDICO && d.grau[P['Medicina']] === 0;
      const sel = s.trilha === i;
      return `<div class="trilha${sel ? ' sel' : ''}">
        <div><h3>${esc(t.nome)}</h3><div class="small muted">${esc(t.resumo)}</div></div>
        <div>${t.hab.map((h, k) => `<div class="hab${s.nex >= MARCOS_TRILHA[k] ? '' : ' lock'}"><span class="nx">${MARCOS_TRILHA[k]}%</span><span><b>${esc(h)}.</b> ${esc(t.ef[k])}</span></div>`).join('')}</div>
        ${sel ? '<span class="okmsg small">Trilha escolhida</span>'
          : `<button class="btn" data-act="trilha" data-i="${i}" ${bloq ? 'disabled' : ''}>Escolher esta trilha</button>${bloq ? '<span class="small badmsg">Exige treino em Medicina.</span>' : ''}`}
      </div>`;
    }).join('');
    corpo = `<div class="trilhas">${cards}</div>
      <div class="grid2" style="margin-top:12px">
        <label class="fld"><span class="lbl">Outra trilha (nome livre, ex.: de outro livro)</span>
          <input type="text" id="f-trcustom" data-live="trilhaCustom" value="${esc(s.trilhaCustom)}" maxlength="40"></label>
        <div class="row" style="align-self:end"><button class="btn" data-act="semtrilha">Remover trilha</button></div>
      </div>`;
  }

  const ae = ataqueEspecial(s.nex), pe = peritoInfo(s.nex);
  const classeHab = s.classe === 0
    ? `<div class="kv"><span>Ataque Especial</span><span>${ae.c} PE: +${ae.b} no ataque ou no dano</span></div>`
    : s.classe === 1
      ? `<div class="kv"><span>Eclético</span><span>2 PE: benefícios de treinado numa perícia</span></div>
         <div class="kv"><span>Perito</span><span>${pe.c} PE: +1d${pe.f} (${s.perito.filter(x => x !== null).map(i => PERICIAS[i].nome).join(' e ') || 'escolha na aba Perícias'})</span></div>`
      : `<div class="kv"><span>Rituais</span><span>círculos até o ${d.cmax}º (veja a aba Rituais)</span></div>`;

  return `
  <div class="stack">
    <div class="card"><h2>Trilha</h2>${corpo}</div>
    <div class="grid2">
      <div class="card">
        <h2>Habilidades</h2>
        <div class="cols-list">
          <div class="kv"><span>Origem · ${esc(d.og.poder)}</span><span>${esc(d.og.nome)}</span></div>
          ${classeHab}
          <div class="kv"><span>Poderes de classe liberados</span><span>${d.poderes}${s.nex >= 50 ? ' + Versatilidade' : ''}</span></div>
        </div>
        <p class="small muted" style="margin-top:8px">Os poderes entram em NEX 15%, 30%, 45%, 60%, 75% e 90%. Cada poder pode ter pré-requisitos: confira no livro antes de anotar.</p>
      </div>
      <div class="card stack">
        <h2>Poderes anotados</h2>
        <label class="fld"><span class="lbl">Poderes de classe e paranormais (texto livre)</span>
          <textarea id="f-poderes" data-live="poderes" maxlength="400">${esc(s.poderes)}</textarea></label>
      </div>
    </div>
  </div>`;
}

/* ==========================================================
   ABA: RITUAIS
   ========================================================== */
const NV_NOME = ['Básico', 'Discente', 'Verdadeiro'];
function planoRitual(d, i, nv) {
  const r = RITUAIS[i], inf = r.info, s = d.s, a = atuais(d);
  const ap = nv === 1 ? inf && inf.disc : nv === 2 ? inf && inf.ver : null;
  let erro = '', custo = custoRitual(r.circ);
  if (r.circ > d.cmax) erro = `${r.circ}º círculo ainda não liberado neste NEX.`;
  if (!erro && nv > 0) {
    if (!ap) erro = 'Este ritual não tem esse aprimoramento.';
    else {
      custo += ap.pe;
      if (ap.circ > d.cmax) erro = `Exige acesso ao ${ap.circ}º círculo.`;
      else if (ap.af && s.afinidade !== r.elem) erro = `Exige afinidade com ${r.elem} (marque acima).`;
    }
  }
  if (!erro && custo > a.pe) erro = `PE insuficiente (${a.pe} disponíveis, ${custo} necessários).`;
  if (!erro && custo > d.limitePE) erro = `O custo (${custo} PE) passa do limite de PE por turno (${d.limitePE}).`;
  return { custo, erro, ap };
}

function cartaoRitual(d, i) {
  const r = RITUAIS[i], inf = r.info, nv = ui.rit[i] || 0, k = 'r' + i;
  const pl = planoRitual(d, i, nv);
  const aberto = ui.abertos[k] === true;
  const opt = (n, rot, ap) => {
    const p = planoRitual(d, i, n);
    const indisp = n > 0 && (!ap || p.erro.startsWith('Exige') || p.erro.startsWith('Este') || p.erro.includes('liberado'));
    const custoN = custoRitual(r.circ) + (ap ? ap.pe : 0);
    return `<label class="check${indisp ? ' lock' : ''}"><input type="radio" name="nv-${i}" data-ritnv="${i}" value="${n}" ${nv === n ? 'checked' : ''} ${indisp ? 'disabled' : ''}>
      <span>${rot} <span class="muted small">${n === 0 || ap ? custoN + ' PE' : 'não tem'}</span></span></label>`;
  };
  const exec = inf ? Object.entries(inf.ex).map(([a, b]) => `<span><span class="lbl">${esc(a)}</span> ${esc(b)}</span>`).join('') : '';
  return `<details class="rcard" data-k="${k}" ${aberto ? 'open' : ''}>
    <summary><b>${esc(r.nome)}</b> <span class="muted small">${esc(r.elem)} · ${r.circ}º círculo · ${custoRitual(r.circ)} PE</span></summary>
    <div class="stack" style="margin-top:8px">
      ${inf ? `<div class="rex">${exec}</div>
      ${inf.desc.map(x => `<p class="small">${esc(x)}</p>`).join('')}
      ${inf.disc ? `<p class="small"><b>Discente (+${inf.disc.pe} PE):</b> ${esc(inf.disc.t)}</p>` : ''}
      ${inf.ver ? `<p class="small"><b>Verdadeiro (+${inf.ver.pe} PE):</b> ${esc(inf.ver.t)}</p>` : ''}`
      : '<p class="small muted">Sem descrição cadastrada.</p>'}
      <div class="row" role="radiogroup" aria-label="Versão do ritual">${opt(0, 'Básico', null)}${opt(1, 'Discente', inf && inf.disc)}${opt(2, 'Verdadeiro', inf && inf.ver)}</div>
      <div class="row">
        <button class="btn primary sm" data-act="conjurar" data-i="${i}" ${pl.erro ? 'disabled' : ''}>Conjurar (${pl.custo} PE)</button>
        ${pl.erro ? `<span class="small badmsg">${esc(pl.erro)}</span>` : ''}
      </div>
    </div>
  </details>`;
}

function abaRituais(d) {
  const s = d.s, a = atuais(d);
  const c1 = s.rituais.filter(i => RITUAIS[i].circ === 1).length;
  const dt = 10 + d.limitePE + d.attr[PRE];
  const sorted = s.rituais.slice().sort((x, y) => x - y);
  const conhecidos = sorted.length
    ? `<div class="stack">${sorted.map(i => cartaoRitual(d, i)).join('')}</div>`
    : '<p class="muted small">Você ainda não marcou nenhum ritual. Marque na lista abaixo os que o personagem conhece.</p>';
  const blocos = [1, 2, 3, 4].map(c => {
    const lista = RITUAIS.map((r, i) => ({ r, i })).filter(x => x.r.circ === c);
    const lock = c > d.cmax;
    const k = 'c' + c;
    const aberto = ui.abertos[k] !== undefined ? ui.abertos[k] : false;
    return `<details class="circ" data-k="${k}" ${aberto ? 'open' : ''}>
      <summary>${c}º círculo · custo base ${custoRitual(c)} PE${lock ? ' · bloqueado neste NEX' : ''}</summary>
      <div class="rits" style="margin-top:8px">
        ${lista.map(({ r, i }) => `<label class="rit${lock ? ' lock' : ''}">
          <input type="checkbox" id="r-${i}" data-rit="${i}" ${s.rituais.includes(i) ? 'checked' : ''} ${lock && !s.rituais.includes(i) ? 'disabled' : ''}>
          <span>${esc(r.nome)}<small>${esc(r.elem)}${r.circ === 4 && r.elem === 'Medo' ? ' · exige poder de trilha' : ''}</small></span></label>`).join('')}
      </div>
    </details>`;
  }).join('');
  return `
  <div class="stack">
  <div class="card stack">
    <h2>Conjurar rituais</h2>
    <div class="grid2">
      <div class="stat"><span class="lbl">PE agora</span><b>${a.pe} / ${d.peMax}</b></div>
      <div class="stat"><span class="lbl">Limite de PE por turno</span><b>${d.limitePE}</b></div>
    </div>
    <p class="small">DT para resistir aos seus rituais: <b>${dt}</b> <span class="muted">(10 + limite de PE por turno + Presença; [conferir] no livro)</span></p>
    <label class="fld"><span class="lbl">Afinidade (libera aprimoramentos que exigem afinidade)</span>
      <select id="f-afin" data-bind="afinidade"><option value="">Nenhuma</option>${ELEMENTOS.map(e => `<option value="${e}" ${s.afinidade === e ? 'selected' : ''}>${e}</option>`).join('')}</select></label>
    ${ui.ritMsg ? `<p class="small ${ui.ritMsg.ok ? 'okmsg' : 'badmsg'}" role="status">${esc(ui.ritMsg.t)}</p>` : ''}
    ${conhecidos}
  </div>
  <div class="card">
    <h2>Lista de rituais</h2>
    <p class="small muted" style="margin:6px 0">Círculos liberados: até o ${d.cmax}º (1º em NEX 5%, 2º em 25%, 3º em 55%, 4º em 85%).
      O Ocultista começa com 3 rituais de 1º círculo${s.classe === 2 ? ` (você tem ${c1})` : ''}. Quantos rituais a classe aprende a cada avanço é definido no livro, então a lista não limita a quantidade.
      Os rituais de Medo de 4º círculo exigem um poder de trilha específico.</p>
    <p class="small"><b>${s.rituais.length}</b> ritual(is) conhecido(s).</p>
    ${blocos}
  </div>
  </div>`;
}

/* ==========================================================
   ABA: EQUIPAMENTO
   ========================================================== */
function abaEquip(d) {
  const s = d.s;
  const pt = PATENTES[d.pat], prox = PATENTES[d.pat + 1];
  const radio = (v, t, det) => `<label class="check"><input type="radio" name="prot" id="p-${v}" data-prot="${v}" ${s.protecao === v ? 'checked' : ''}><span>${t} <span class="muted small">${det}</span></span></label>`;
  return `
  <div class="grid2">
    <div class="card stack">
      <h2>Proteção</h2>
      <div class="stack" role="radiogroup" aria-label="Proteção">
        ${radio(0, 'Nenhuma', '')}
        ${radio(1, 'Proteção leve', '+5 Defesa · 2 espaços · categoria I')}
        ${radio(2, 'Proteção pesada', '+10 Defesa · 5 espaços · categoria II · resistência 2 a balístico, corte, impacto e perfuração')}
      </div>
      <label class="check"><input type="checkbox" id="f-escudo" data-bind="escudo" ${s.escudo ? 'checked' : ''}><span>Escudo <span class="muted small">+2 Defesa · 2 espaços · ocupa uma mão · acumula com a proteção</span></span></label>
      <label class="fld"><span class="lbl">Espaços ocupados pelos outros itens (armas, acessórios, itens gerais)</span>
        <input type="number" id="f-esp" data-bind="espacosItens" data-type="int" value="${s.espacosItens}" min="0" max="200"></label>
      ${d.semProf ? '<p class="small badmsg">Sem proficiência com essa proteção: -5 em testes de FOR e AGI (aplicado nos testes desta página).</p>' : ''}
      ${d.sobrec ? '<p class="small badmsg">Sobrecarregado: -5 na Defesa e em perícias afetadas pela carga, -3 m no deslocamento.</p>' : ''}
      <p class="small muted">Proficiências da classe: ${esc(d.cl.prof)}. Atacar com arma sem proficiência impõe -2d20 no teste.
      Itens ocupam 1 espaço; armas de duas mãos e proteções leves 2; proteções pesadas 5. O limite é 5 espaços por ponto de Força (2 com Força 0) e o máximo absoluto é o dobro.</p>
    </div>

    <div class="stack">
      <div class="card">
        <h2>Defesa</h2>
        <div class="cols-list">
          ${d.defParts.map(([n, v]) => `<div class="kv"><span>${esc(n)}</span><span>${sinal(v)}</span></div>`).join('')}
          <div class="kv"><b>Total</b><b class="mono">${d.defesa}</b></div>
        </div>
      </div>
      <div class="card stack">
        <h2>Patente</h2>
        <label class="fld"><span class="lbl">Pontos de prestígio</span>
          <input type="number" id="f-prest" data-bind="prestigio" data-type="int" value="${s.prestigio}" min="0" max="9999"></label>
        <div><b>${esc(pt.nome)}</b> · crédito ${esc(pt.cred)}</div>
        <div class="small">Pode requisitar: ${esc(pt.itens)}.</div>
        ${prox ? `<div class="small muted">Próxima patente: ${esc(prox.nome)} com ${prox.pts} pontos (faltam ${prox.pts - s.prestigio}).</div>` : ''}
        <div class="tablewrap"><table>
          <thead><tr><th>Pontos</th><th>Patente</th><th>Crédito</th><th>Itens</th></tr></thead>
          <tbody>${PATENTES.map((p, i) => `<tr class="${i === d.pat ? 'cur' : ''}"><td>${p.pts}</td><td>${esc(p.nome)}</td><td>${esc(p.cred)}</td><td>${esc(p.itens)}</td></tr>`).join('')}</tbody>
        </table></div>
      </div>
    </div>
  </div>`;
}

/* ==========================================================
   TESTES
   ========================================================== */
function d20() { return 1 + Math.floor(Math.random() * 20); }
function rolarAtributo(n) {
  if (n <= 0) { const a = d20(), b = d20(); return { dados: [a, b], v: Math.min(a, b), modo: 'menor' }; }
  const ds = []; for (let i = 0; i < n; i++) ds.push(d20());
  return { dados: ds, v: Math.max.apply(null, ds), modo: 'maior' };
}

function planejarTeste(d) {
  const s = d.s, t = ui.teste, i = t.pericia, per = PERICIAS[i];
  const atr = t.atrib === 'padrao' ? per.atrib : parseInt(t.atrib, 10);
  const g = d.grau[i];
  const partes = [['Treino (' + GRAUS[g] + ')', g]];
  const tri = d.bonusTrilha(i);
  if (tri) partes.push(['Trilha', tri]);
  let custo = 0, erro = '';
  const eclPode = s.classe === 1 && g === 0;
  const ecl = eclPode && t.ecl;
  if (ecl) { custo += 2; partes.push(['Eclético (conta como treinado)', 5]); }
  if (per.so && g === 0 && !ecl) erro = per.nome + ' só pode ser usada por quem é treinado' + (eclPode ? ' (marque Eclético).' : '.');
  const periPode = s.classe === 1 && s.perito.includes(i);
  const peri = periPode && t.per;
  const pi = peritoInfo(s.nex);
  if (peri) custo += pi.c;
  const atkPode = s.classe === 0 && (i === P['Luta'] || i === P['Pontaria']);
  const ae = ataqueEspecial(s.nex);
  const atk = atkPode ? t.ataq : 0;
  if (atk > 0) { custo += ae.c; if (atk === 1) partes.push(['Ataque Especial', ae.b]); }
  const extra = parseInt(t.extra, 10) || 0;
  if (extra) partes.push(['Bônus extra', extra]);
  if (d.semProf && (atr === FOR || atr === AGI)) partes.push(['Proteção sem proficiência', -5]);
  const a = atuais(d);
  if (!erro && custo > a.pe) erro = `PE insuficiente (${a.pe} disponíveis, ${custo} necessários).`;
  if (!erro && custo > d.limitePE) erro = `O custo (${custo} PE) passa do limite de PE por turno (${d.limitePE}).`;
  const bonus = partes.reduce((x, p) => x + p[1], 0);
  return { i, atr, partes, custo, erro, bonus, peri, pi, atk, ae, eclPode, periPode, atkPode, dt: parseInt(t.dt, 10) || 0 };
}

function executarTeste(d) {
  const pl = planejarTeste(d);
  if (pl.erro) return;
  const r = rolarAtributo(d.attr[pl.atr]);
  let bonus = pl.bonus;
  const extras = [];
  if (pl.peri) { const x = 1 + Math.floor(Math.random() * pl.pi.f); bonus += x; extras.push(`Perito +1d${pl.pi.f} = ${x}`); }
  if (pl.atk === 2) extras.push(`Ataque Especial: some +${pl.ae.b} ao dano`);
  const total = r.v + bonus;
  const ent = {
    titulo: `${PERICIAS[pl.i].nome} com ${ATRIB[pl.atr].s}`, dados: r.dados, v: r.v, modo: r.modo, bonus, total,
    dt: pl.dt, ok: pl.dt ? total >= pl.dt : null, extras, custo: pl.custo
  };
  mudar(st => {
    if (pl.custo) {
      const a = st.atuais || { pv: d.pvMax, san: d.sanMax, pe: d.peMax };
      st.atuais = { pv: Math.min(a.pv, d.pvMax), san: Math.min(a.san, d.sanMax), pe: Math.max(0, Math.min(a.pe, d.peMax) - pl.custo) };
    }
    st.log.unshift(ent);
    st.log = st.log.slice(0, 20);
  });
  ui.ultimo = ent;
  render();
}
function executarTesteAtributo(d) {
  const t = ui.atrt, a = parseInt(t.atrib, 10);
  const r = rolarAtributo(d.attr[a]);
  const extra = parseInt(t.extra, 10) || 0;
  const pen = d.semProf && (a === FOR || a === AGI) ? -5 : 0;
  const bonus = extra + pen;
  const total = r.v + bonus, dt = parseInt(t.dt, 10) || 0;
  const ent = { titulo: ATRIB[a].n, dados: r.dados, v: r.v, modo: r.modo, bonus, total, dt, ok: dt ? total >= dt : null, extras: pen ? ['Proteção sem proficiência -5'] : [], custo: 0 };
  mudar(st => { st.log.unshift(ent); st.log = st.log.slice(0, 20); });
  ui.ultimo = ent;
  render();
}

function resultadoHTML(e) {
  if (!e) return `<div class="result"><div class="lbl">Último resultado</div><p class="muted">Faça um teste para ver os dados aqui.</p></div>`;
  const marcado = (() => { let usou = false; return e.dados.map(v => { const pick = !usou && v === e.v; if (pick) usou = true; return `<span class="die${pick ? ' pick' : ''}">${v}</span>`; }).join(''); })();
  return `<div class="result" aria-live="polite">
    <div class="lbl">${esc(e.titulo)}</div>
    <div class="row"><span class="tot">${e.total}</span>
      <span>${e.dt ? `<b class="${e.ok ? 'okmsg' : 'badmsg'}">${e.ok ? 'SUCESSO' : 'FALHA'}</b> (DT ${e.dt})` : '<span class="muted">sem DT</span>'}</span></div>
    <div class="dice">${marcado}<span class="small muted" style="align-self:center">fica com o ${e.modo} (${e.v}) ${sinal(e.bonus)}</span></div>
    ${e.extras.map(x => `<div class="small">${esc(x)}</div>`).join('')}
    ${e.custo ? `<div class="small muted">Gastou ${e.custo} PE.</div>` : ''}
  </div>`;
}

function abaTestes(d) {
  const s = d.s, t = ui.teste, pl = planejarTeste(d);
  const a = atuais(d);
  const tAtr = ui.atrt;
  return `
  <div class="grid2">
    <div class="card stack">
      <h2>Teste de perícia</h2>
      <div class="grid2">
        <label class="fld"><span class="lbl">Perícia</span>
          <select id="t-pericia" data-ui="teste.pericia">${PERICIAS.map((p, i) => opt(i, `${p.nome} (${ATRIB[p.atrib].s}) ${sinal(d.bonus(i))}`, i === t.pericia)).join('')}</select></label>
        <label class="fld"><span class="lbl">Atributo do teste</span>
          <select id="t-atrib" data-ui="teste.atrib">${opt('padrao', 'Padrão da perícia (' + ATRIB[PERICIAS[t.pericia].atrib].s + ')', t.atrib === 'padrao')}
            ${ATRIB.map((x, i) => opt(i, `${x.n} (${d.attr[i]})`, String(t.atrib) === String(i))).join('')}</select></label>
        <label class="fld"><span class="lbl">Bônus ou penalidade extra</span>
          <input type="number" id="t-extra" data-ui="teste.extra" value="${esc(t.extra)}" min="-50" max="50"></label>
        <label class="fld"><span class="lbl">DT (0 para não comparar)</span>
          <input type="number" id="t-dt" data-ui="teste.dt" value="${esc(t.dt)}" min="0" max="100"></label>
      </div>
      ${pl.eclPode ? `<label class="check"><input type="checkbox" id="t-ecl" data-ui="teste.ecl" ${t.ecl ? 'checked' : ''}><span>Eclético: 2 PE para ter os benefícios de treinado</span></label>` : ''}
      ${pl.periPode ? `<label class="check"><input type="checkbox" id="t-per" data-ui="teste.per" ${t.per ? 'checked' : ''}><span>Perito: ${pl.pi.c} PE para +1d${pl.pi.f}</span></label>` : ''}
      ${pl.atkPode ? `<label class="fld"><span class="lbl">Ataque Especial (${pl.ae.c} PE, +${pl.ae.b})</span>
        <select id="t-ataq" data-ui="teste.ataq">${opt(0, 'Não usar', t.ataq === 0)}${opt(1, 'Aplicar no ataque', t.ataq === 1)}${opt(2, 'Aplicar no dano (anotar)', t.ataq === 2)}</select></label>` : ''}
      <div class="kv" style="border-top:1px solid var(--line)"><span>Dados: ${d.attr[pl.atr] > 0 ? d.attr[pl.atr] + 'd20, maior' : '2d20, menor'}</span><span>bônus ${sinal(pl.bonus)}${pl.custo ? ' · custo ' + pl.custo + ' PE' : ''}</span></div>
      <div class="small muted">PE: ${a.pe}/${d.peMax} · limite por turno ${d.limitePE}</div>
      ${pl.erro ? `<p class="small badmsg">${esc(pl.erro)}</p>` : ''}
      <div class="row"><button class="btn primary" data-act="rolar" ${pl.erro ? 'disabled' : ''}>Rolar teste</button></div>
    </div>

    <div class="stack">
      ${resultadoHTML(ui.ultimo)}
      <div class="card stack">
        <h3>Teste de atributo puro</h3>
        <div class="grid2">
          <label class="fld"><span class="lbl">Atributo</span>
            <select id="a-atrib" data-ui="atrt.atrib">${ATRIB.map((x, i) => opt(i, `${x.n} (${d.attr[i]})`, parseInt(tAtr.atrib, 10) === i)).join('')}</select></label>
          <label class="fld"><span class="lbl">Bônus extra</span>
            <input type="number" id="a-extra" data-ui="atrt.extra" value="${esc(tAtr.extra)}" min="-50" max="50"></label>
          <label class="fld"><span class="lbl">DT</span>
            <input type="number" id="a-dt" data-ui="atrt.dt" value="${esc(tAtr.dt)}" min="0" max="100"></label>
        </div>
        <div class="row"><button class="btn primary" data-act="rolarAtr">Rolar atributo</button></div>
      </div>
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <div class="row" style="justify-content:space-between"><h2>Histórico</h2>
      <button class="btn sm" data-act="limparlog" ${s.log.length ? '' : 'disabled'}>Limpar</button></div>
    ${s.log.length ? `<div class="log">${s.log.map(e => `<div class="entry">
      ${e.ritual
        ? `<div><b>${esc(e.titulo)}</b> <span class="muted small">${esc(e.extras.join('; '))}</span></div><div><b class="t">${e.custo}</b> <span class="small muted">PE</span></div></div>`
        : `<div><b>${esc(e.titulo)}</b> <span class="muted small">dados ${e.dados.join(', ')} → ${e.v} ${sinal(e.bonus)}${e.custo ? ' · ' + e.custo + ' PE' : ''}${e.extras.length ? ' · ' + esc(e.extras.join('; ')) : ''}</span></div>
      <div><b class="t">${e.total}</b> ${e.dt ? `<span class="${e.ok ? 'okmsg' : 'badmsg'} small">${e.ok ? 'sucesso' : 'falha'} (DT ${e.dt})</span>` : ''}</div></div>`}`).join('')}</div>`
      : '<p class="muted small">Nenhum teste feito ainda.</p>'}
  </div>`;
}

/* ==========================================================
   ABA: SALVAR
   ========================================================== */
function fichaTexto(d) {
  const s = d.s, a = atuais(d), L = [];
  L.push('=== FICHA ===');
  L.push(`Nome: ${s.nome || 'Sem nome'}${s.idade ? ' (' + s.idade + ' anos)' : ''}`);
  [['Aparência', s.aparencia], ['Personalidade', s.personalidade], ['História', s.historia], ['Objetivo', s.objetivo], ['Medo', s.medo]]
    .forEach(([k, v]) => { if (v) L.push(`${k}: ${v}`); });
  L.push(`Classe: ${d.cl.nome} | NEX ${s.nex}% | Origem: ${d.og.nome} (${d.og.poder})`);
  L.push(`Patente: ${PATENTES[d.pat].nome} (${s.prestigio} pontos)`);
  L.push(`Trilha: ${s.trilha >= 0 && s.nex >= 10 ? TRILHAS[s.trilha].nome : (s.trilhaCustom || '-')}`);
  if (s.trilha >= 0 && s.nex >= 10) TRILHAS[s.trilha].hab.forEach((h, k) => { if (s.nex >= MARCOS_TRILHA[k]) L.push(`  [${MARCOS_TRILHA[k]}%] ${h}: ${TRILHAS[s.trilha].ef[k]}`); });
  L.push(`AGI ${d.attr[AGI]} | FOR ${d.attr[FOR]} | INT ${d.attr[INT]} | PRE ${d.attr[PRE]} | VIG ${d.attr[VIG]}`);
  L.push(`PV ${a.pv}/${d.pvMax} | SAN ${a.san}/${d.sanMax} | PE ${a.pe}/${d.peMax}`);
  L.push(`Defesa ${d.defesa} | Deslocamento ${d.desloc} m | Limite de PE por turno ${d.limitePE} | Carga ${d.espacos}/${d.limiteCarga}`);
  if (s.poderes) L.push(`Poderes: ${s.poderes}`);
  if (s.rituais.length) {
    L.push('Rituais:');
    s.rituais.slice().sort((x, y) => x - y).forEach(i => L.push(`  - ${RITUAIS[i].nome} (${RITUAIS[i].elem}, ${RITUAIS[i].circ}º círculo)`));
  }
  L.push('Perícias:');
  PERICIAS.forEach((p, i) => { if (d.grau[i] || d.bonusTrilha(i)) L.push(`  ${p.nome} (${ATRIB[p.atrib].s}) ${sinal(d.bonus(i))} ${GRAUS[d.grau[i]]}`); });
  return L.join('\n');
}

function resumoFicha(x) {
  const cl = CLASSES[x.classe] || { nome: '?' }, og = ORIGENS[x.origem] || { nome: '?' };
  return `${cl.nome} · ${og.nome} · NEX ${x.nex || 5}%`;
}

function abaSalvar(d) {
  const b = lerBiblioteca();
  const noLista = b.fichas.some(f => f.id === state.id);
  const lista = b.fichas.map(f => {
    const x = f.dados || {};
    const atual = f.id === state.id;
    const quando = f.atualizado ? new Date(f.atualizado).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
    const confirma = ui.confirmaExcluir === f.id;
    return `<div class="ficha${atual ? ' atual' : ''}">
      <div class="grow">
        <div><b>${esc(String(x.nome || '').trim() || 'Agente sem nome')}</b>${atual ? ' <span class="tag acc">aberta</span>' : ''}</div>
        <div class="small muted">${esc(resumoFicha(x))}${quando ? ' · salva em ' + esc(quando) : ''}</div>
      </div>
      <div class="row">
        <button class="btn sm" data-act="abrir" data-id="${esc(f.id)}" ${atual ? 'disabled' : ''}>Abrir</button>
        <button class="btn sm" data-act="duplicar" data-id="${esc(f.id)}">Duplicar</button>
        ${confirma
          ? `<button class="btn sm primary" data-act="excluirok" data-id="${esc(f.id)}">Confirmar exclusão</button><button class="btn sm" data-act="excluircancel">Cancelar</button>`
          : `<button class="btn sm" data-act="excluir" data-id="${esc(f.id)}">Excluir</button>`}
      </div>
    </div>`;
  }).join('');

  const jsonAtual = JSON.stringify(state);
  const jsonTodas = JSON.stringify({ versao: 2, fichas: b.fichas.map(f => f.dados) });

  return `
  <div class="stack">
    <div class="card stack">
      <h2>Minhas fichas (${b.fichas.length})</h2>
      <p class="${ui.salvo === false ? 'badmsg' : 'okmsg'}">${ui.salvo === false
        ? 'Este navegador bloqueou o salvamento. Use o código de exportação abaixo para guardar suas fichas.'
        : 'As fichas ficam salvas neste navegador e são atualizadas a cada alteração.'}</p>
      ${noLista ? '' : '<p class="small warnmsg">A ficha aberta ainda não está na lista: ela entra assim que você alterar qualquer campo.</p>'}
      <div class="row">
        <button class="btn primary" data-act="nova">Nova ficha</button>
        <button class="btn" data-act="exemplo">Carregar exemplo</button>
      </div>
      ${ui.msg ? `<p class="small ${ui.msg.ok ? 'okmsg' : 'badmsg'}" role="status">${esc(ui.msg.t)}</p>` : ''}
      <div>${lista || '<p class="muted small">Nenhuma ficha salva ainda. Altere qualquer campo para salvar a primeira.</p>'}</div>
      <p class="small muted">O salvamento vale só para este navegador e este aparelho. Para levar as fichas para outro lugar, use o código de exportação.</p>
    </div>

    <div class="grid2">
      <div class="card stack">
        <h2>Exportar</h2>
        <label class="fld"><span class="lbl">Código da ficha aberta</span><textarea id="exp" class="tx" readonly>${esc(jsonAtual)}</textarea></label>
        <div class="row"><button class="btn" data-act="copiar" data-alvo="exp">Copiar código</button><span class="copiado small okmsg" aria-live="polite"></span></div>
        <label class="fld"><span class="lbl">Código de todas as fichas</span><textarea id="expTodas" class="tx" readonly>${esc(jsonTodas)}</textarea></label>
        <div class="row"><button class="btn" data-act="copiar" data-alvo="expTodas">Copiar todas</button><span class="copiado small okmsg" aria-live="polite"></span></div>
      </div>
      <div class="card stack">
        <h2>Importar</h2>
        <label class="fld"><span class="lbl">Cole aqui o código de uma ficha ou de todas</span><textarea id="imp" class="tx" placeholder='{"nome":"..."}'></textarea></label>
        <p class="small muted">A importação cria fichas novas na lista e nunca substitui as que você já tem.</p>
        <div class="row"><button class="btn" data-act="importar">Importar</button></div>
      </div>
    </div>

    <div class="card stack">
      <h2>Ficha em texto</h2>
      <textarea id="txt" class="tx" readonly style="min-height:220px">${esc(fichaTexto(d))}</textarea>
      <div class="row"><button class="btn" data-act="copiar" data-alvo="txt">Copiar texto</button><span class="copiado small okmsg" aria-live="polite"></span></div>
    </div>
  </div>`;
}

/* ==========================================================
   RENDER GERAL
   ========================================================== */
function render() {
  const foco = document.activeElement && document.activeElement.id;
  const rolagem = window.scrollY;
  const d = derivar(state);
  renderTopo(d);
  renderAbas();
  const mapa = { personagem: abaPersonagem, pericias: abaPericias, trilha: abaTrilha, rituais: abaRituais, equip: abaEquip, testes: abaTestes, salvar: abaSalvar };
  const p = $('#panel');
  p.setAttribute('role', 'tabpanel');
  p.setAttribute('aria-labelledby', 'tab-' + ui.tab);
  p.innerHTML = mapa[ui.tab](d);
  if (foco) { const el = document.getElementById(foco); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { /* ok */ } } }
  window.scrollTo(0, rolagem);
}
function renderLeve() {            /* digitação em campos de texto: só o topo */
  const d = derivar(state);
  renderTopo(d);
}

/* ==========================================================
   EVENTOS
   ========================================================== */
function setPath(obj, path, v) {
  const ks = path.split('.');
  let o = obj;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = v;
}
function alternar(arr, i) { const k = arr.indexOf(i); if (k >= 0) arr.splice(k, 1); else arr.push(i); }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const act = t.dataset.act;
  const d = derivar(state);
  switch (act) {
    case 'aba': ui.tab = t.dataset.id; render(); break;
    case 'ir': { const p = d.pend[+t.dataset.i]; if (p) { ui.tab = p.tab; if (p.modo) ui.modo = p.modo; render(); window.scrollTo(0, 0); } break; }
    case 'vital': {
      const k = t.dataset.k, delta = +t.dataset.d, a = atuais(d), max = { pv: d.pvMax, san: d.sanMax, pe: d.peMax }[k];
      mudar(st => { st.atuais = { pv: a.pv, san: a.san, pe: a.pe }; st.atuais[k] = Math.max(0, Math.min(max, a[k] + delta)); });
      break;
    }
    case 'recuperar': mudar(st => { st.atuais = null; }); break;
    case 'attr': {
      const i = +t.dataset.i, dl = +t.dataset.d;
      mudar(st => { const v = st.base[i] + dl; if (v >= 0 && v <= 3 && (dl < 0 || d.pool > 0)) st.base[i] = v; });
      break;
    }
    case 'modo': ui.modo = t.dataset.m; render(); break;
    case 'pericia': {
      const i = +t.dataset.i;
      mudar(st => {
        if (ui.modo === 'origem') {
          const k = st.origemLivres.indexOf(i);
          if (k >= 0) st.origemLivres[k] = null; else { const livre = st.origemLivres.indexOf(null); if (livre >= 0) st.origemLivres[livre] = i; }
        } else if (ui.modo === 'livres') alternar(st.livres, i);
        else if (ui.modo === 'up35') alternar(st.up35, i);
        else if (ui.modo === 'up70') alternar(st.up70, i);
        else if (ui.modo === 'perito') {
          const k = st.perito.indexOf(i);
          if (k >= 0) st.perito[k] = null; else { const livre = st.perito.indexOf(null); if (livre >= 0) st.perito[livre] = i; }
        }
      });
      break;
    }
    case 'trilha': mudar(st => { st.trilha = +t.dataset.i; st.trilhaCustom = ''; }); break;
    case 'semtrilha': mudar(st => { st.trilha = -1; st.trilhaCustom = ''; }); break;
    case 'rolar': executarTeste(d); break;
    case 'rolarAtr': executarTesteAtributo(d); break;
    case 'tema': {
      tema = tema === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('tema-op', tema); } catch (e) { /* ok */ }
      aplicarTema(); render(); break;
    }
    case 'conjurar': {
      const i = +t.dataset.i, nv = ui.rit[i] || 0, pl = planoRitual(d, i, nv), r = RITUAIS[i];
      if (pl.erro) { ui.ritMsg = { t: pl.erro, ok: false }; render(); break; }
      const nome = `Ritual: ${r.nome}${nv ? ' (' + NV_NOME[nv] + ')' : ''}`;
      mudar(st => {
        const a = st.atuais || { pv: d.pvMax, san: d.sanMax, pe: d.peMax };
        st.atuais = { pv: Math.min(a.pv, d.pvMax), san: Math.min(a.san, d.sanMax), pe: Math.max(0, Math.min(a.pe, d.peMax) - pl.custo) };
        st.log.unshift({ ritual: true, titulo: nome, dados: [], v: 0, bonus: 0, total: pl.custo, dt: 0, ok: null, extras: [r.elem + ', ' + r.circ + 'º círculo'], custo: pl.custo });
        st.log = st.log.slice(0, 20);
      });
      ui.ritMsg = { t: `${nome} conjurado: gastou ${pl.custo} PE.`, ok: true };
      render();
      break;
    }
    case 'limparlog': mudar(st => { st.log = []; }); ui.ultimo = null; render(); break;
    case 'exemplo': state = exemplo(); ui.msg = ''; ui.ultimo = null; ui.tab = 'personagem'; render(); window.scrollTo(0, 0); break;
    case 'nova': state = novoEstado(); ui.msg = ''; ui.ultimo = null; ui.tab = 'personagem'; render(); window.scrollTo(0, 0); break;
    case 'abrir': {
      const b = lerBiblioteca(), reg = b.fichas.find(f => f.id === t.dataset.id);
      if (reg) {
        state = abrirRegistro(reg); b.atual = reg.id; escreverBiblioteca(b);
        ui.msg = ''; ui.ultimo = null; ui.tab = 'personagem'; render(); window.scrollTo(0, 0);
      }
      break;
    }
    case 'duplicar': {
      const b = lerBiblioteca(), reg = b.fichas.find(f => f.id === t.dataset.id);
      if (reg) {
        const c = normalizar(JSON.parse(JSON.stringify(reg.dados)));
        c.id = novoId(); c.exemplo = false; c.nome = (c.nome.trim() || 'Agente sem nome') + ' (cópia)';
        b.fichas.unshift({ id: c.id, atualizado: Date.now(), dados: c });
        ui.salvo = escreverBiblioteca(b);
        ui.msg = { t: 'Cópia criada: ' + c.nome + '.', ok: true };
      }
      render();
      break;
    }
    case 'excluir': ui.confirmaExcluir = t.dataset.id; render(); break;
    case 'excluircancel': ui.confirmaExcluir = null; render(); break;
    case 'excluirok': {
      const id = ui.confirmaExcluir; ui.confirmaExcluir = null;
      const b = lerBiblioteca();
      b.fichas = b.fichas.filter(f => f.id !== id);
      if (state.id === id) {
        const prox = b.fichas[0];
        state = prox ? abrirRegistro(prox) : novoEstado();
        b.atual = prox ? prox.id : null;
        ui.ultimo = null;
      }
      ui.salvo = escreverBiblioteca(b);
      ui.msg = { t: 'Ficha excluída.', ok: true };
      render();
      break;
    }
    case 'importar': {
      const txt = (document.getElementById('imp') || {}).value || '';
      try {
        const o = JSON.parse(txt);
        if (!o || typeof o !== 'object') throw new Error('formato');
        if (Array.isArray(o.fichas)) {
          const b = lerBiblioteca();
          let n = 0;
          o.fichas.forEach(x => {
            if (!x || typeof x !== 'object') return;
            const s = normalizar(x); s.id = novoId(); s.exemplo = false;
            b.fichas.push({ id: s.id, atualizado: Date.now(), dados: s }); n++;
          });
          if (!n) throw new Error('vazio');
          ui.salvo = escreverBiblioteca(b);
          ui.msg = { t: n + ' ficha(s) importada(s) para a lista.', ok: true };
        } else {
          const s = normalizar(o); s.id = novoId(); s.exemplo = false;
          state = s; ui.ultimo = null; gravar();
          ui.msg = { t: 'Ficha importada: ' + (s.nome.trim() || 'Agente sem nome') + '.', ok: true };
        }
      } catch (err) {
        ui.msg = { t: 'Não consegui ler esse código. Cole o texto completo gerado em "Exportar".', ok: false };
      }
      render();
      break;
    }
    case 'copiar': {
      const el = document.getElementById(t.dataset.alvo);
      if (!el) break;
      const ok = () => { const c = t.parentElement.querySelector('.copiado'); if (c) { c.textContent = 'Copiado.'; setTimeout(() => { c.textContent = ''; }, 1800); } };
      el.focus(); el.select();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(el.value).then(ok, () => { /* texto já está selecionado */ });
      break;
    }
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.live) {
    state[t.dataset.live] = t.dataset.live === 'idade' ? (t.value === '' ? '' : Math.max(0, Math.min(150, parseInt(t.value, 10) || 0))) : t.value;
    state.exemplo = false;
    gravar();
    renderLeve();
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  const ds = t.dataset || {};
  if (ds.bind) {
    let v = t.type === 'checkbox' ? t.checked : t.value;
    if (ds.type === 'int') v = parseInt(v, 10) || 0;
    mudar(st => { st[ds.bind] = v; });
  } else if (ds.inc) {
    mudar(st => { st.incs[ds.inc] = t.value === '' ? null : parseInt(t.value, 10); });
  } else if (ds.obrig) {
    mudar(st => { st.obrig[ds.obrig] = parseInt(t.value, 10); });
  } else if (ds.rit !== undefined) {
    mudar(st => alternar(st.rituais, +ds.rit));
  } else if (ds.ritnv !== undefined) {
    ui.rit[ds.ritnv] = +t.value; render();
  } else if (ds.prot !== undefined) {
    mudar(st => { st.protecao = +ds.prot; });
  } else if (ds.ui) {
    const v = t.type === 'checkbox' ? t.checked : (ds.ui.endsWith('pericia') || ds.ui.endsWith('ataq') ? parseInt(t.value, 10) : t.value);
    setPath(ui, ds.ui, v);
    render();
  }
});

document.addEventListener('toggle', e => {
  const t = e.target;
  if (t && t.tagName === 'DETAILS' && t.dataset.k) ui.abertos[t.dataset.k] = t.open;
}, true);

/* ==========================================================
   INÍCIO
   ========================================================== */
state = carregarInicial() || exemplo();
render();
})();