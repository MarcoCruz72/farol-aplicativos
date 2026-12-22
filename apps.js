// Dados padrão das aplicações do Hub.
// A tela de Administração pode sobrescrever frase, descrição, selo, preço e
// ativo/desativado, preço e contrassenha no navegador (localStorage).
// preco em reais (0 = grátis). Cia do Croche: preço sempre 0, nunca cobrado. Para mudar o padrão de
// verdade (para todo mundo), edite este arquivo e publique de novo.
window.HUB_APPS_PADRAO = [
  {
    id: "portaria-express",
    nome: "Portaria Express",
    frase: "Chegou, avisou: encomenda registrada, morador avisado no WhatsApp",
    descricao:
      "Sistema web para a portaria do condomínio: o porteiro fotografa a etiqueta (ou registra manualmente cartas, delivery e farmácia), confere o morador e o aviso chega no WhatsApp em nome da portaria. A retirada também fica registrada, com histórico completo, 2ª chamada após 24 horas e relatório de conferência imprimível. Cada condomínio vê só os seus dados; o morador não acessa o sistema, só recebe o aviso.",
    thumb: "assets/portaria-express.jpg",
    thumbAlt: "Tela real do Portaria Express com o cartão de uma encomenda registrada e a prévia do aviso ao morador",
    web: "https://portaria-express-demo.netlify.app",
    apk: "apks/portaria-express.apk",
    selo: "Grátis",
    preco: 0,
    contrassenha: "",
    ativo: true,
    cor: "#f59e0b",
    roteiro:
      "Este é o Portaria Express. O porteiro registra a encomenda com foto da etiqueta, confere o morador e o aviso chega no WhatsApp. Retirada registrada, histórico completo. Baixe o aplicativo ou abra a demonstração na web e teste."
  },
  {
    id: "simefisio",
    nome: "Simefisio",
    frase: "Agenda, prontuário e financeiro da clínica num só lugar",
    descricao:
      "Sistema de gestão para clínica de fisioterapia, já em uso real: agenda por profissional com confirmação de presença pelo WhatsApp, prontuário e avaliação completa com mapa da dor, financeiro com pacotes de sessões e recibos em PDF, e portal do paciente com login simples, sem senha. Infraestrutura própria da clínica, sem mensalidade de plataforma genérica.",
    thumb: "assets/simefisio.jpg",
    thumbAlt: "Página pública real do Simefisio, com agendamento de avaliação e área do paciente e da equipe",
    web: "https://app.simefisio.com.br",
    apk: "apks/simefisio.apk",
    selo: "Em breve",
    preco: 0,
    contrassenha: "",
    ativo: true,
    cor: "#2dd4bf",
    roteiro:
      "Este é o Simefisio, o sistema da clínica de fisioterapia. Agenda por profissional, prontuário completo, financeiro com pacotes e recibos, e portal do paciente com confirmação pelo WhatsApp. Tudo num só lugar. Conheça a versão web e acompanhe o lançamento."
  },
  {
    id: "clube-do-livro",
    nome: "Clube do Livro",
    frase: "Doe, capture, leia: livros circulando pela cidade com pontos e prêmios",
    descricao:
      "Aplicativo de doação e captura de livros com mapa gamificado, estilo caça ao tesouro: livros doados aparecem no mapa da cidade, o leitor captura, lê e pode doar de volta, acumulando pontos que viram prêmios em parceiros locais. Tem níveis, passaporte do livro com o histórico de por onde ele já passou e login simples, sem senha.",
    thumb: "assets/clube-do-livro.jpg",
    thumbAlt: "Tela real do Clube do Livro com o mapa de livros por perto e o nível do leitor",
    web: "https://clube-do-livro-app.netlify.app",
    apk: "apks/clube-do-livro.apk",
    selo: "Em breve",
    preco: 0,
    contrassenha: "",
    ativo: true,
    cor: "#a78bfa",
    roteiro:
      "Este é o Clube do Livro. Livros doados aparecem no mapa da cidade, você captura, lê e pode doar de volta, acumulando pontos que viram prêmios em parceiros. Cultura circulando. Abra na web, explore o mapa e entre no jogo."
  },
  {
    id: "o-sobrevivente",
    nome: "O Sobrevivente",
    frase: "Um time por rodada. Errou, perde vida. Só um sobrevive.",
    descricao:
      "Plataforma de ligas de eliminação no futebol, estilo Survivor: cada participante escolhe um time por rodada, sem repetir; quem erra perde uma vida e quem fica sem vidas é eliminado, até só um sobreviver. Ligas públicas ou privadas com convite pelo WhatsApp, escolhas sigilosas, classificação automática e várias competições, do Brasileirão à Copa do Mundo.",
    thumb: "assets/o-sobrevivente.jpg",
    thumbAlt: "Página inicial real de O Sobrevivente, com as competições disponíveis e o cartão Sua vez",
    web: "https://osobrevivente.lovable.app",
    apk: "apks/o-sobrevivente.apk",
    selo: "Em breve",
    preco: 0,
    contrassenha: "",
    ativo: true,
    cor: "#4ade80",
    roteiro:
      "Este é O Sobrevivente, a liga de eliminação no futebol. Escolha um time por rodada, sem repetir. Se vencer, você continua; se errar, perde uma vida, até só um sobreviver. Convide a firma, abra na web e monte sua liga."
  },
  {
    id: "cia-do-croche",
    nome: "Cia do Croche",
    frase: "Aprenda cada ponto e confira seu trabalho pelo gabarito",
    descricao:
      "Site que ensina pontos de crochê do zero, pensado para as vozinhas: letra grande, botões grandes e linguagem simples. Cada ponto tem aula passo a passo, gráfico grande e vídeo curto, com o gabarito sempre visível. No final, a aluna fotografa o próprio trabalho e o aplicativo compara com o gabarito, dando nota e dizendo o que corrigir. Gratuito, sempre.",
    thumb: "assets/cia-do-croche.jpg",
    thumbAlt: "Página inicial real do Cia do Croche, com os pontos de crochê e a conferência pela foto",
    web: "https://ciadocroche.lovable.app",
    apk: "apks/cia-do-croche.apk",
    selo: "Grátis",
    preco: 0,
    contrassenha: "",
    ativo: true,
    cor: "#fb7185",
    roteiro:
      "Este é o Cia do Croche, feito para aprender. Cada ponto tem aula passo a passo, gráfico grande e o gabarito sempre na tela. Fotografe seu trabalho, compare e receba o que corrigir. É gratuito: abra na web e comece."
  },
  {
    id: "revista-mtech",
    nome: "Revista Mtech",
    frase: "Tecnologia e cultura geek sem enrolação, em 30 segundos ou em profundidade",
    descricao:
      "A revista digital do MarcoTech: tecnologia, inteligência artificial, segurança, games, animes, saúde e bem-estar e histórias das datas e dos bairros, com rigor, humor leve e fontes para conferir. Matérias em camadas: o comentário direto na frente, o vídeo no meio e a matéria completa no fundo, para quem quer ir além.",
    thumb: "assets/revista-mtech.jpg",
    thumbAlt: "Tela real da Revista Mtech, a revista digital de tecnologia e cultura geek do MarcoTech",
    web: "https://marcotech-revista.lovable.app",
    apk: "apks/revista-mtech.apk",
    selo: "Grátis",
    preco: 0,
    contrassenha: "",
    ativo: true,
    cor: "#38bdf8",
    roteiro:
      "Esta é a Revista Mtech, do MarcoTech. Tecnologia, games, animes, saúde e histórias, com comentário direto na frente e profundidade para quem quer ir além. Sem enrolação e com fontes para conferir. Abra na web, leia a matéria e acompanhe."
  }
];
