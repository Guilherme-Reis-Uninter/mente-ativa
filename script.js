
// ==========================
// variaveis globais
// ==========================

var nomeUsuario = ''

// guarda quais jogos foram jogados hoje
// salvo no localStorage junto com a data do dia
var jogosFeitos = []

// meta: jogador precisa completar 3 jogos diferentes por dia
var META_DIARIA = 3

// variaveis do jogo 1
var sequenciaMemoria = []
var respostaUsuario = []

// variaveis do jogo 2
var palavraAtual = ''
var posicaoLacuna = 0

// variaveis do jogo 3
var posicaoDiferente = -1

// variaveis do jogo 4
var respostaContaCorreta = 0

// variaveis do jogo 5
var sequenciaCores = []
var respostaCores = []

// ==========================
// listas de dados
// ==========================

var todosEmojis = ['🍎', '🐶', '⭐', '🌸', '🍕', '🚗', '🎵', '🏠', '☀️', '🌈', '🦋', '🍦', '🐱', '🎈', '🌙', '🍓']

var listaPalavras = ['CASA', 'BOLO', 'CAFE', 'PATO', 'MALA', 'FACA', 'BOLA', 'VELA', 'CAMA', 'ROSA', 'GATO', 'RATO', 'NEVE', 'LIMA', 'DEDO', 'FIGO', 'LAGO', 'PIPA', 'FADA', 'MEDO', 'BOTO', 'MAPA', 'LOBO', 'COPO', 'SINO']

var paresEmoji = [
  ['🍊', '🍎'], ['🐱', '🐶'], ['⭐', '🌙'], ['🌸', '🌺'],
  ['🚗', '🚌'], ['🍕', '🍔'], ['🐸', '🐊'], ['🍦', '🧁'],
  ['🏠', '🏰'], ['☀️', '⛅'], ['🦋', '🐝'], ['🎈', '🎉']
]

// cores para o jogo 5
// cada cor tem nome, hex e numero pra mostrar na bolinha
var listaCores = [
  { nome: 'Vermelho', hex: '#c0392b', num: '1' },
  { nome: 'Azul',     hex: '#2980b9', num: '2' },
  { nome: 'Verde',    hex: '#27ae60', num: '3' },
  { nome: 'Amarelo',  hex: '#f39c12', num: '4' },
  { nome: 'Roxo',     hex: '#8e44ad', num: '5' },
  { nome: 'Laranja',  hex: '#e67e22', num: '6' }
]

// ==========================
// meta diaria
// ==========================

function pegarDataHoje() {
  var hoje = new Date()
  // formato simples: 2024-01-15
  return hoje.getFullYear() + '-' + (hoje.getMonth() + 1) + '-' + hoje.getDate()
}

function carregarMetaDiaria() {
  var dadosSalvos = localStorage.getItem('meta_diaria')

  if (dadosSalvos != null) {
    var dados = JSON.parse(dadosSalvos)

    // verifica se é do mesmo dia
    if (dados.data == pegarDataHoje()) {
      jogosFeitos = dados.jogos
    } else {
      // dia diferente, zera tudo
      jogosFeitos = []
      salvarMetaDiaria()
    }
  } else {
    jogosFeitos = []
  }
}

function salvarMetaDiaria() {
  var dados = {
    data: pegarDataHoje(),
    jogos: jogosFeitos
  }
  localStorage.setItem('meta_diaria', JSON.stringify(dados))
}

function marcarJogoFeito(numeroJogo) {
  // so adiciona se ainda nao tiver na lista
  var jaFez = false
  for (var i = 0; i < jogosFeitos.length; i++) {
    if (jogosFeitos[i] == numeroJogo) {
      jaFez = true
      break
    }
  }

  if (!jaFez) {
    jogosFeitos.push(numeroJogo)
    salvarMetaDiaria()
  }

  atualizarVisualMeta()
}

function atualizarVisualMeta() {
  var quantidade = jogosFeitos.length
  var porcentagem = (quantidade / META_DIARIA) * 100
  if (porcentagem > 100) porcentagem = 100

  var barra = document.getElementById('barra-meta')
  barra.style.width = porcentagem + '%'

  if (quantidade >= META_DIARIA) {
    barra.classList.add('completa')
  }

  document.getElementById('meta-texto').innerText = quantidade + ' de ' + META_DIARIA + ' jogos concluídos'

  // atualiza os cards com a marquinha verde
  for (var i = 1; i <= 6; i++) {
    var card = document.getElementById('card-j' + i)
    var fezEsteJogo = false
    for (var j = 0; j < jogosFeitos.length; j++) {
      if (jogosFeitos[j] == i) {
        fezEsteJogo = true
        break
      }
    }
    if (fezEsteJogo) {
      card.classList.add('jogado-hoje')
    } else {
      card.classList.remove('jogado-hoje')
    }
  }

  // mensagem de parabens
  if (quantidade >= META_DIARIA) {
    document.getElementById('meta-completa-msg').style.display = 'block'
    document.getElementById('meta-subtitulo').innerText = 'Meta de hoje concluída! Que ótimo! 🎉'
  } else {
    document.getElementById('meta-completa-msg').style.display = 'none'
    var faltam = META_DIARIA - quantidade
    document.getElementById('meta-subtitulo').innerText = 'Faltam apenas ' + faltam + ' jogo(s) para completar sua meta!'
    if (quantidade == 0) {
      document.getElementById('meta-subtitulo').innerText = 'Jogue ' + META_DIARIA + ' jogos diferentes hoje!'
    }
  }
}

// ==========================
// funcoes de tela
// ==========================

// nome de cada tela na barra de endereco (ex: site.com/#menu)
var rotas = {
  'tela-bemvindo': 'inicio',
  'tela-menu': 'menu',
  'tela-jogo1': 'memoria',
  'tela-jogo2': 'palavra',
  'tela-jogo3': 'diferente',
  'tela-jogo4': 'conta',
  'tela-jogo5': 'cores',
  'tela-jogo6': 'labirinto'
}

// guarda os timers dos jogos 1 e 5 pra poder cancelar ao sair da tela
var timerJ1 = null
var timerJ5 = null

// modo: vazio = cria uma "pagina nova" no historico
//       'substituir' = troca a pagina atual do historico (nao cria nova)
function mostrarTela(id, modo) {
  // cancela contagens dos jogos se ainda estiverem rodando
  clearInterval(timerJ1)
  clearInterval(timerJ5)

  // esconde todas as telas
  var telas = document.querySelectorAll('.tela')
  for (var i = 0; i < telas.length; i++) {
    telas[i].classList.remove('ativa')
  }
  // mostra a tela certa
  document.getElementById(id).classList.add('ativa')
  // rola pro topo
  window.scrollTo(0, 0)

  // historico do navegador (pra o botao voltar funcionar)
  var estadoAtual = history.state ? history.state.tela : null
  if (modo == 'substituir') {
    history.replaceState({ tela: id }, '', '#' + rotas[id])
  } else if (estadoAtual != id) {
    history.pushState({ tela: id }, '', '#' + rotas[id])
  }
}

// botao "Voltar ao Menu" dos jogos: usa o mesmo caminho do botao voltar do navegador
function voltarAoMenu() {
  if (history.state && history.state.tela != 'tela-menu' && history.state.tela != 'tela-bemvindo') {
    history.back()
  } else {
    irParaMenu()
  }
}

// quando o usuario clica em voltar/avancar no navegador
window.addEventListener('popstate', function(e) {
  var tela = e.state ? e.state.tela : null

  // se nao sabe pra onde ir, decide pelo nome salvo
  if (tela == null) {
    tela = (nomeUsuario != '') ? 'tela-menu' : 'tela-bemvindo'
  }

  // quem ja tem nome nao volta pra tela de boas vindas
  if (tela == 'tela-bemvindo' && nomeUsuario != '') {
    tela = 'tela-menu'
    history.replaceState({ tela: tela }, '', '#' + rotas[tela])
  }

  // quem nao tem nome nao entra no menu nem nos jogos
  if (tela != 'tela-bemvindo' && nomeUsuario == '') {
    tela = 'tela-bemvindo'
    history.replaceState({ tela: tela }, '', '#' + rotas[tela])
  }

  // abre a tela (os jogos reiniciam do zero)
  if (tela == 'tela-menu') irParaMenu()
  else if (tela == 'tela-jogo1') abrirJogo1()
  else if (tela == 'tela-jogo2') abrirJogo2()
  else if (tela == 'tela-jogo3') abrirJogo3()
  else if (tela == 'tela-jogo4') abrirJogo4()
  else if (tela == 'tela-jogo5') abrirJogo5()
  else if (tela == 'tela-jogo6') abrirJogo6()
  else mostrarTela('tela-bemvindo')
})

function mostrarFeedback(idFeedback, tipo) {
  var el = document.getElementById(idFeedback)
  if (tipo == 'certo') {
    el.className = 'feedback certo'
    el.innerText = '🌟 VOCÊ ACERTOU! Muito bem!'
  } else {
    el.className = 'feedback errado'
    el.innerText = '💪 TENTE NOVAMENTE, VOCÊ CONSEGUE!'
  }
}

// ==========================
// identificacao / login
// ==========================

function salvarNome() {
  var nome = document.getElementById('campo-nome').value

  if (nome == '') {
    alert('Por favor escreva seu nome!')
    return
  }

  nomeUsuario = nome
  localStorage.setItem('nome', nome)
  irParaMenu('substituir')
}

function irParaMenu(modo) {
  var hora = new Date().getHours()
  var saudacao = 'Boa noite'
  if (hora >= 5 && hora < 12) {
    saudacao = 'Bom dia'
  } else if (hora >= 12 && hora < 18) {
    saudacao = 'Boa tarde'
  }

  document.getElementById('texto-saudacao').innerHTML = saudacao + ', <b>' + nomeUsuario + '</b>! 😊<br>Vamos exercitar o cérebro hoje?'

  carregarMetaDiaria()
  atualizarVisualMeta()

  mostrarTela('tela-menu', modo)
}

function trocarUsuario() {
  var confirmar = confirm('Quer mesmo trocar de usuário?')
  if (confirmar) {
    localStorage.removeItem('nome')
    nomeUsuario = ''
    mostrarTela('tela-bemvindo', 'substituir')
  }
}

// verifica se ja tem nome salvo ao abrir a pagina
window.onload = function() {
  var nomeSalvo = localStorage.getItem('nome')
  if (nomeSalvo != null) {
    nomeUsuario = nomeSalvo
    irParaMenu('substituir')
  } else {
    mostrarTela('tela-bemvindo', 'substituir')
  }

  document.getElementById('campo-nome').addEventListener('keydown', function(e) {
    if (e.key == 'Enter') {
      salvarNome()
    }
  })
}

// ==========================
// JOGO 1 - MEMORIA DE EMOJIS
// ==========================

function abrirJogo1() {
  mostrarTela('tela-jogo1')

  sequenciaMemoria = []
  respostaUsuario = []
  document.getElementById('feedback-j1').className = 'feedback'
  document.getElementById('btn-verificar-j1').style.display = 'none'
  document.getElementById('btn-denovo-j1').style.display = 'none'
  document.getElementById('relogio-j1').innerText = ''
  document.getElementById('instrucao-j1').innerText = 'Veja os emojis e tente lembrar a ordem!'

  var embaralhado = todosEmojis.slice()
  embaralhado.sort(function() { return Math.random() - 0.5 })
  sequenciaMemoria = embaralhado.slice(0, 4)

  var container = document.getElementById('emojis-j1')
  container.innerHTML = ''

  for (var i = 0; i < sequenciaMemoria.length; i++) {
    var div = document.createElement('div')
    div.className = 'emoji-btn'
    div.innerText = sequenciaMemoria[i]
    div.style.cursor = 'default'
    container.appendChild(div)
  }

  var segundos = 4
  timerJ1 = setInterval(function() {
    document.getElementById('relogio-j1').innerText = '⏱ ' + segundos + 's'
    segundos--
    if (segundos < 0) {
      clearInterval(timerJ1)
      document.getElementById('relogio-j1').innerText = ''
      esconderEMostrarOpcoesJ1()
    }
  }, 1000)
}

function esconderEMostrarOpcoesJ1() {
  document.getElementById('instrucao-j1').innerText = 'Agora clique nos emojis na mesma ordem que apareceram!'

  var extras = []
  for (var i = 0; i < todosEmojis.length; i++) {
    if (sequenciaMemoria.indexOf(todosEmojis[i]) == -1) {
      extras.push(todosEmojis[i])
    }
  }
  extras.sort(function() { return Math.random() - 0.5 })
  extras = extras.slice(0, 4)

  var todos = sequenciaMemoria.concat(extras)
  todos.sort(function() { return Math.random() - 0.5 })

  var container = document.getElementById('emojis-j1')
  container.innerHTML = ''

  for (var i = 0; i < todos.length; i++) {
    var emoji = todos[i]
    var div = document.createElement('div')
    div.className = 'emoji-btn'
    div.innerText = emoji
    div.setAttribute('data-emoji', emoji)
    div.onclick = function() { clicarEmojiJ1(this) }
    container.appendChild(div)
  }

  document.getElementById('btn-verificar-j1').style.display = 'inline-block'
}

function clicarEmojiJ1(el) {
  if (respostaUsuario.length >= 4) return
  var emoji = el.getAttribute('data-emoji')
  respostaUsuario.push(emoji)
  el.classList.add('marcado')
  el.onclick = null
}

function verificarJ1() {
  var acertou = true

  if (respostaUsuario.length != 4) {
    acertou = false
  } else {
    for (var i = 0; i < 4; i++) {
      if (respostaUsuario[i] != sequenciaMemoria[i]) {
        acertou = false
        break
      }
    }
  }

  mostrarFeedback('feedback-j1', acertou ? 'certo' : 'errado')

  if (acertou) {
    marcarJogoFeito(1)
  }

  document.getElementById('btn-verificar-j1').style.display = 'none'
  document.getElementById('btn-denovo-j1').style.display = 'inline-block'
}

// ==========================
// JOGO 2 - COMPLETAR PALAVRA
// ==========================

function abrirJogo2() {
  mostrarTela('tela-jogo2')

  document.getElementById('feedback-j2').className = 'feedback'
  document.getElementById('btn-denovo-j2').style.display = 'none'

  var indice = Math.floor(Math.random() * listaPalavras.length)
  palavraAtual = listaPalavras[indice]
  posicaoLacuna = Math.floor(Math.random() * palavraAtual.length)

  var containerPalavra = document.getElementById('palavra-display')
  containerPalavra.innerHTML = ''

  for (var i = 0; i < palavraAtual.length; i++) {
    var div = document.createElement('div')
    if (i == posicaoLacuna) {
      div.className = 'letra faltando'
      div.innerText = '?'
      div.id = 'lacuna-j2'
    } else {
      div.className = 'letra'
      div.innerText = palavraAtual[i]
    }
    containerPalavra.appendChild(div)
  }

  var letraCorreta = palavraAtual[posicaoLacuna]
  var alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  var letrasSemACorreta = ''
  for (var i = 0; i < alfabeto.length; i++) {
    if (alfabeto[i] != letraCorreta) {
      letrasSemACorreta += alfabeto[i]
    }
  }

  var errada1 = letrasSemACorreta[Math.floor(Math.random() * letrasSemACorreta.length)]
  var errada2 = ''
  do {
    errada2 = letrasSemACorreta[Math.floor(Math.random() * letrasSemACorreta.length)]
  } while (errada2 == errada1)

  var opcoes = [letraCorreta, errada1, errada2]
  opcoes.sort(function() { return Math.random() - 0.5 })

  var containerOpcoes = document.getElementById('opcoes-j2')
  containerOpcoes.innerHTML = ''

  for (var i = 0; i < opcoes.length; i++) {
    var letra = opcoes[i]
    var btn = document.createElement('button')
    btn.className = 'btn-letra'
    btn.innerText = letra
    btn.setAttribute('data-letra', letra)
    btn.onclick = function() { escolherLetraJ2(this.getAttribute('data-letra')) }
    containerOpcoes.appendChild(btn)
  }
}

function escolherLetraJ2(letra) {
  var btns = document.querySelectorAll('#opcoes-j2 button')
  for (var i = 0; i < btns.length; i++) {
    btns[i].disabled = true
  }

  var letraCorreta = palavraAtual[posicaoLacuna]
  var lacuna = document.getElementById('lacuna-j2')

  if (letra == letraCorreta) {
    lacuna.innerText = letra
    lacuna.style.backgroundColor = '#e6f4ec'
    lacuna.style.borderColor = '#1B6B3A'
    lacuna.style.color = '#1B6B3A'
    mostrarFeedback('feedback-j2', 'certo')
    marcarJogoFeito(2)
  } else {
    lacuna.innerText = letraCorreta
    lacuna.style.backgroundColor = '#fae8e8'
    mostrarFeedback('feedback-j2', 'errado')
  }

  document.getElementById('btn-denovo-j2').style.display = 'inline-block'
}

// ==========================
// JOGO 3 - ACHE O DIFERENTE
// ==========================

function abrirJogo3() {
  mostrarTela('tela-jogo3')

  document.getElementById('feedback-j3').className = 'feedback'
  document.getElementById('btn-denovo-j3').style.display = 'none'

  var indicePar = Math.floor(Math.random() * paresEmoji.length)
  var par = paresEmoji[indicePar]
  var emojiNormal = par[0]
  var emojiDiferente = par[1]

  posicaoDiferente = Math.floor(Math.random() * 16)

  var grade = document.getElementById('grade-j3')
  grade.innerHTML = ''

  for (var i = 0; i < 16; i++) {
    var cel = document.createElement('div')
    cel.className = 'celula'
    cel.innerText = (i == posicaoDiferente) ? emojiDiferente : emojiNormal

    // aprendi que sem isso o i fica sempre 16
    ;(function(indice) {
      cel.onclick = function() { clicarCelulaJ3(indice) }
    })(i)

    grade.appendChild(cel)
  }
}

function clicarCelulaJ3(indice) {
  var celulas = document.querySelectorAll('#grade-j3 .celula')
  for (var i = 0; i < celulas.length; i++) {
    celulas[i].onclick = null
    celulas[i].style.cursor = 'default'
  }

  if (indice == posicaoDiferente) {
    celulas[indice].classList.add('acertei')
    mostrarFeedback('feedback-j3', 'certo')
    marcarJogoFeito(3)
  } else {
    celulas[indice].classList.add('errei')
    celulas[posicaoDiferente].classList.add('acertei')
    mostrarFeedback('feedback-j3', 'errado')
  }

  document.getElementById('btn-denovo-j3').style.display = 'inline-block'
}

// ==========================
// JOGO 4 - CONTA CERTA
// estimulo cognitivo: raciocinio logico e calculo mental
// as contas sao simples de proposito pra nao frustrar
// ==========================

function abrirJogo4() {
  mostrarTela('tela-jogo4')

  document.getElementById('feedback-j4').className = 'feedback'
  document.getElementById('btn-denovo-j4').style.display = 'none'

  // sorteia o tipo: soma, subtracao ou multiplicacao simples
  var tipo = Math.floor(Math.random() * 3)
  var num1, num2, resultado, textoOperacao

  if (tipo == 0) {
    // soma: numeros entre 2 e 20
    num1 = Math.floor(Math.random() * 19) + 2
    num2 = Math.floor(Math.random() * 19) + 2
    resultado = num1 + num2
    textoOperacao = num1 + ' + ' + num2 + ' = ?'
  } else if (tipo == 1) {
    // subtracao: garante que nao fica negativo
    num1 = Math.floor(Math.random() * 19) + 11
    num2 = Math.floor(Math.random() * 10) + 1
    resultado = num1 - num2
    textoOperacao = num1 + ' − ' + num2 + ' = ?'
  } else {
    // multiplicacao simples: tabuada do 2 ao 5
    num1 = Math.floor(Math.random() * 4) + 2
    num2 = Math.floor(Math.random() * 9) + 2
    resultado = num1 * num2
    textoOperacao = num1 + ' × ' + num2 + ' = ?'
  }

  respostaContaCorreta = resultado
  document.getElementById('conta-display').innerText = textoOperacao

  // gera 3 opcoes: a certa e 2 erradas proximas
  var errada1 = resultado + Math.floor(Math.random() * 5) + 1
  var errada2 = resultado - Math.floor(Math.random() * 5) - 1
  if (errada2 < 0) errada2 = resultado + 6

  // garante que nao repete
  while (errada1 == errada2 || errada1 == resultado) {
    errada1++
  }

  var opcoes = [resultado, errada1, errada2]
  opcoes.sort(function() { return Math.random() - 0.5 })

  var container = document.getElementById('opcoes-j4')
  container.innerHTML = ''

  for (var i = 0; i < opcoes.length; i++) {
    var num = opcoes[i]
    var btn = document.createElement('button')
    btn.className = 'btn-conta'
    btn.innerText = num
    btn.setAttribute('data-num', num)
    btn.onclick = function() { escolherRespostaJ4(parseInt(this.getAttribute('data-num'))) }
    container.appendChild(btn)
  }
}

function escolherRespostaJ4(numero) {
  var btns = document.querySelectorAll('#opcoes-j4 button')
  for (var i = 0; i < btns.length; i++) {
    btns[i].disabled = true
  }

  if (numero == respostaContaCorreta) {
    mostrarFeedback('feedback-j4', 'certo')
    marcarJogoFeito(4)
  } else {
    var fb = document.getElementById('feedback-j4')
    fb.className = 'feedback errado'
    fb.innerText = '💪 TENTE NOVAMENTE! A resposta era ' + respostaContaCorreta
  }

  document.getElementById('btn-denovo-j4').style.display = 'inline-block'
}

// ==========================
// JOGO 5 - ORDEM DAS CORES
// estimulo cognitivo: memoria sequencial e atencao
// ==========================

function abrirJogo5() {
  mostrarTela('tela-jogo5')

  sequenciaCores = []
  respostaCores = []
  document.getElementById('feedback-j5').className = 'feedback'
  document.getElementById('btn-verificar-j5').style.display = 'none'
  document.getElementById('btn-denovo-j5').style.display = 'none'
  document.getElementById('relogio-j5').innerText = ''
  document.getElementById('instrucao-j5').innerText = 'Memorize a ordem das cores que aparecem numeradas!'

  // escolhe 4 cores aleatorias sem repetir
  var coresCopia = listaCores.slice()
  coresCopia.sort(function() { return Math.random() - 0.5 })
  sequenciaCores = coresCopia.slice(0, 4)

  // mostra as cores numeradas na ordem
  var container = document.getElementById('grade-j5')
  container.innerHTML = ''

  for (var i = 0; i < sequenciaCores.length; i++) {
    var cor = sequenciaCores[i]
    var div = document.createElement('div')
    div.className = 'bolinha-cor'
    div.style.backgroundColor = cor.hex
    div.innerText = (i + 1) + 'º'
    div.style.cursor = 'default'
    container.appendChild(div)
  }

  // depois de 4 segundos esconde e embaralha
  var segundos = 4
  timerJ5 = setInterval(function() {
    document.getElementById('relogio-j5').innerText = '⏱ ' + segundos + 's'
    segundos--
    if (segundos < 0) {
      clearInterval(timerJ5)
      document.getElementById('relogio-j5').innerText = ''
      mostrarOpcoesJ5()
    }
  }, 1000)
}

function mostrarOpcoesJ5() {
  document.getElementById('instrucao-j5').innerText = 'Agora clique nas cores NA MESMA ORDEM que apareceram (1ª, 2ª, 3ª, 4ª):'

  // embaralha as cores pra o usuario clicar
  var embaralhadas = sequenciaCores.slice()
  embaralhadas.sort(function() { return Math.random() - 0.5 })

  var container = document.getElementById('grade-j5')
  container.innerHTML = ''

  for (var i = 0; i < embaralhadas.length; i++) {
    var cor = embaralhadas[i]
    var div = document.createElement('div')
    div.className = 'bolinha-cor'
    div.style.backgroundColor = cor.hex
    div.setAttribute('data-cor', cor.nome)
    div.onclick = function() { clicarCorJ5(this) }
    container.appendChild(div)
  }

  document.getElementById('btn-verificar-j5').style.display = 'inline-block'
}

function clicarCorJ5(el) {
  if (respostaCores.length >= 4) return
  if (el.classList.contains('marcada')) return

  var nomeCor = el.getAttribute('data-cor')
  respostaCores.push(nomeCor)

  var numero = respostaCores.length
  el.classList.add('marcada')
  el.innerText = numero + 'º'
  el.onclick = null
}

function verificarJ5() {
  var acertou = true

  if (respostaCores.length != 4) {
    acertou = false
  } else {
    for (var i = 0; i < 4; i++) {
      if (respostaCores[i] != sequenciaCores[i].nome) {
        acertou = false
        break
      }
    }
  }

  mostrarFeedback('feedback-j5', acertou ? 'certo' : 'errado')

  if (acertou) {
    marcarJogoFeito(5)
  }

  document.getElementById('btn-verificar-j5').style.display = 'none'
  document.getElementById('btn-denovo-j5').style.display = 'inline-block'
}

// ==========================
// JOGO 6 - LABIRINTO
// estimulo cognitivo: planejamento, orientacao espacial e resolucao de problemas
// cada labirinto é uma grade onde 1 = parede e 0 = caminho
// o jogador começa no canto superior esquerdo e precisa chegar no inferior direito
// ==========================

// os 10 labirintos sao definidos como grade 9x9
// 1 = parede (azul escuro), 0 = caminho livre
// o jogador começa em [1][1] e a saida é em [7][7]
var todosLabirintos = [

  // labirinto 1 - bem facil pra comecar
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,0,1,0,1],
    [1,0,1,0,0,0,1,0,1],
    [1,0,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 2
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,0,1,0,1],
    [1,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 3
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,1,0,0,0,0,0,1],
    [1,0,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 4
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,0,1,1,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 5
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1],
    [1,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,0,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 6 - começa a ficar mais dificil
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,0,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,0,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 7
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,1],
    [1,0,1,0,0,0,1,0,1],
    [1,0,1,1,1,0,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 8
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,1,0,1],
    [1,0,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 9
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,1,0,0,0,0,0,1],
    [1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,1,1,1,1,0,1,0,1],
    [1,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ],

  // labirinto 10 - o mais dificil
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,1,0,1],
    [1,1,1,0,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1]
  ]
]

var indiceLabirintoAtual = 0
var posJogador = { linha: 1, col: 1 }
var passosLab = 0
var labirintoTerminado = false

var TAMANHO_CELULA = 46  // tamanho de cada celula em pixels
var COR_PAREDE  = '#1A3A6B'
var COR_CAMINHO = '#F5F3EE'
var COR_JOGADOR = '#27ae60'
var COR_SAIDA   = '#e74c3c'

function abrirJogo6() {
  mostrarTela('tela-jogo6')
  indiceLabirintoAtual = 0
  carregarLabirinto(0)
}

function carregarLabirinto(indice) {
  labirintoTerminado = false
  passosLab = 0
  posJogador = { linha: 1, col: 1 }

  document.getElementById('feedback-j6').className = 'feedback'
  document.getElementById('btn-denovo-j6').style.display = 'none'
  document.getElementById('btn-reiniciar-j6').style.display = 'none'
  document.getElementById('contador-lab').innerText = 'Labirinto ' + (indice + 1) + ' de ' + todosLabirintos.length
  document.getElementById('passos-lab').innerText = 'Passos: 0'

  desenharLabirinto()
}

function desenharLabirinto() {
  var canvas = document.getElementById('canvas-labirinto')
  var ctx = canvas.getContext('2d')
  var grid = todosLabirintos[indiceLabirintoAtual]
  var linhas = grid.length
  var cols = grid[0].length

  // ajusta o tamanho do canvas dependendo da tela
  // em telas menores fica menor
  var larguraDisponivel = Math.min(420, window.innerWidth - 80)
  TAMANHO_CELULA = Math.floor(larguraDisponivel / cols)
  canvas.width  = TAMANHO_CELULA * cols
  canvas.height = TAMANHO_CELULA * linhas

  // limpa
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // desenha cada celula
  for (var l = 0; l < linhas; l++) {
    for (var c = 0; c < cols; c++) {
      var x = c * TAMANHO_CELULA
      var y = l * TAMANHO_CELULA

      if (grid[l][c] == 1) {
        // parede
        ctx.fillStyle = COR_PAREDE
        ctx.fillRect(x, y, TAMANHO_CELULA, TAMANHO_CELULA)
      } else {
        // caminho
        ctx.fillStyle = COR_CAMINHO
        ctx.fillRect(x, y, TAMANHO_CELULA, TAMANHO_CELULA)
      }
    }
  }

  // desenha a saida (linha 7, col 7)
  var xSaida = 7 * TAMANHO_CELULA
  var ySaida = 7 * TAMANHO_CELULA
  ctx.fillStyle = COR_SAIDA
  ctx.fillRect(xSaida, ySaida, TAMANHO_CELULA, TAMANHO_CELULA)
  ctx.fillStyle = 'white'
  ctx.font = Math.floor(TAMANHO_CELULA * 0.65) + 'px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('🏁', xSaida + TAMANHO_CELULA / 2, ySaida + TAMANHO_CELULA / 2)

  // desenha o jogador
  var xP = posJogador.col * TAMANHO_CELULA
  var yP = posJogador.linha * TAMANHO_CELULA
  ctx.fillStyle = COR_JOGADOR
  ctx.fillRect(xP, yP, TAMANHO_CELULA, TAMANHO_CELULA)
  ctx.fillStyle = 'white'
  ctx.fillText('🟢', xP + TAMANHO_CELULA / 2, yP + TAMANHO_CELULA / 2)
}

function moverJ6(direcao) {
  if (labirintoTerminado) return

  var grid = todosLabirintos[indiceLabirintoAtual]
  var novaLinha = posJogador.linha
  var novaCol   = posJogador.col

  if (direcao == 'cima')  novaLinha--
  if (direcao == 'baixo') novaLinha++
  if (direcao == 'esq')   novaCol--
  if (direcao == 'dir')   novaCol++

  // verifica se pode andar (so anda em caminho, nao em parede)
  if (grid[novaLinha] && grid[novaLinha][novaCol] == 0) {
    posJogador.linha = novaLinha
    posJogador.col   = novaCol
    passosLab++
    document.getElementById('passos-lab').innerText = 'Passos: ' + passosLab
    desenharLabirinto()

    // verifica se chegou na saida
    if (posJogador.linha == 7 && posJogador.col == 7) {
      chegarNaSaida()
    }
  }
}

function chegarNaSaida() {
  labirintoTerminado = true

  var ultimo = indiceLabirintoAtual == todosLabirintos.length - 1

  var fb = document.getElementById('feedback-j6')
  fb.className = 'feedback certo'

  if (ultimo) {
    fb.innerText = '🎉 PARABÉNS! Você completou todos os 10 labirintos! Em ' + passosLab + ' passos!'
    marcarJogoFeito(6)
    document.getElementById('btn-reiniciar-j6').style.display = 'inline-block'
  } else {
    fb.innerText = '🌟 VOCÊ ACERTOU! Saída encontrada em ' + passosLab + ' passos!'
    // marca como feito quando completa pelo menos 1 labirinto
    marcarJogoFeito(6)
    document.getElementById('btn-denovo-j6').style.display = 'inline-block'
    document.getElementById('btn-reiniciar-j6').style.display = 'inline-block'
  }
}

function proximoLabirinto() {
  indiceLabirintoAtual++
  if (indiceLabirintoAtual >= todosLabirintos.length) {
    indiceLabirintoAtual = 0
  }
  carregarLabirinto(indiceLabirintoAtual)
}

function reiniciarLabirintoAtual() {
  carregarLabirinto(indiceLabirintoAtual)
}

// controle pelo teclado
// precisa ser no document pra funcionar em qualquer lugar
document.addEventListener('keydown', function(e) {
  // so funciona na tela do labirinto
  var telaLab = document.getElementById('tela-jogo6')
  if (!telaLab.classList.contains('ativa')) return

  if (e.key == 'ArrowUp')    { e.preventDefault(); moverJ6('cima') }
  if (e.key == 'ArrowDown')  { e.preventDefault(); moverJ6('baixo') }
  if (e.key == 'ArrowLeft')  { e.preventDefault(); moverJ6('esq') }
  if (e.key == 'ArrowRight') { e.preventDefault(); moverJ6('dir') }
})

