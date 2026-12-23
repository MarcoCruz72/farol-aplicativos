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
    selo: "Pago",
    preco: 1500,
    contrassenha: "CHEGOU AVISOU",
    ativo: true,
    cor: "#f59e0b",
    roteiro:
      "Encomenda chegou, morador avisado! Com o Portaria Express, a portaria registra a entrega em segundos e o aviso vai direto para o WhatsApp do morador. Sem fila, sem confusão, sem pacote esquecido! Modernize seu condomínio e impulsione a sua gestão!"
  },
  {
    id: "clube-do-livro",
    nome: "Clube do Livro",
    frase: "Doe, capture, leia: livros circulando pela cidade com pontos e prêmios",
    descricao:
      "Aplicativo de doação e captura de livros com mapa gamificado, estilo caça ao tesouro: livros doados aparecem no mapa da cidade, o leitor captura, lê e pode doar de volta, acumulando pontos que viram prêmios em parceiros locais. Tem níveis, passaporte do livro com o histórico de por onde ele já passou e login simples, sem senha. O aplicativo é gratuito; quem quiser ir além assina um dos planos dentro do próprio app.",
    thumb: "assets/clube-do-livro.jpg",
    thumbAlt: "Tela real do Clube do Livro com o mapa de livros por perto e o nível do leitor",
    web: "https://clube-do-livro-app.netlify.app",
    apk: "apks/clube-do-livro.apk",
    selo: "Grátis",
    preco: 0,
    contrassenha: "FAROL-CLUBE",
    ativo: true,
    cor: "#a78bfa",
    roteiro:
      "E se ler virasse um jogo pela cidade inteira? No Clube do Livro, livros doados aparecem no mapa, você captura, lê, doa de volta e acumula pontos que viram prêmios em comércios parceiros! Cultura circulando e o bairro ganhando junto. Entre no jogo!"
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
    selo: "Grátis",
    preco: 0,
    contrassenha: "FAROL-SOBREVIVENTE",
    ativo: true,
    cor: "#4ade80",
    roteiro:
      "Um time por rodada. Errou, perdeu uma vida! No Sobrevivente, cada escolha pode te eliminar, até só um continuar de pé. Monte sua liga, convide a firma pelo WhatsApp e acompanhe a classificação automática. Quem vai sobreviver até o fim? Jogue agora!"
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
      "Aprender crochê ficou leve, bonito e sem medo de errar! No Cia do Croche, cada ponto tem aula passo a passo, gráfico grande e gabarito sempre na tela. Fotografe seu trabalho, compare e descubra o que corrigir. É gratuito, sempre. Comece hoje!"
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
    contrassenha: "FAROL-REVISTA",
    ativo: true,
    cor: "#38bdf8",
    roteiro:
      "Tecnologia sem enrolação, do jeito que você gosta! A Revista Mtech traz inteligência artificial, games, animes, saúde e histórias incríveis, com comentário direto e profundidade para quem quer ir além. Informação clara, com fontes para conferir. Abra e leia agora!"
  },
  {
    id: "nosso-amigo-secreto",
    nome: "Nosso Amigo Secreto",
    frase: "O amigo secreto da família, sem papelzinho: sorteio justo e revelação pelo WhatsApp",
    descricao:
      "Organize o amigo secreto sem papelzinho e sem ninguém espiando: o organizador cria o grupo com regras, valor do presente e data, convida todo mundo pelo WhatsApp e cada participante se cadastra escolhendo três opções de presente. O sorteio respeita as regras da casa — ninguém tira alguém da mesma casa nem de restrições — e a revelação é secreta, com link e PIN individual: nem o organizador vê quem tirou quem.",
    thumb: "assets/nosso-amigo-secreto.jpg",
    thumbAlt: "Tela real do Nosso Amigo Secreto, com o sorteio, a lista de desejos e o convite pelo WhatsApp",
    web: "https://nossoamigosecreto.lovable.app",
    apk: "apks/nosso-amigo-secreto.apk",
    selo: "Grátis",
    preco: 0,
    contrassenha: "FAROL-AMIGO",
    ativo: true,
    cor: "#f472b6",
    roteiro:
      "Amigo secreto sem papelzinho e sem ninguém espiando! Crie o grupo, convide pelo WhatsApp, cada um escolhe três presentes e o sorteio respeita as regras da casa. A revelação é secreta: nem o organizador vê! Monte o seu e comece a festa!"
  },
  {
    id: "gestao-personalizavel",
    nome: "Gestão Personalizável",
    frase: "Sua empresa configurada em minutos: agenda, clientes, equipe e financeiro num só lugar",
    descricao:
      "Sistema de gestão com agendamento feito para ser personalizado pela empresa compradora: no primeiro uso você configura nome e logotipo da sua empresa, CNPJ, inscrições estadual e municipal, alíquotas e o certificado A1 como cadastro de controle, além de produtos e serviços, funcionários e funções e clientes. A agenda tem trava de conflito por funcionário e o financeiro básico estima os impostos pelas suas alíquotas. Compra única de R$ 1.200,00, sem mensalidade de plataforma genérica: abra na web para conhecer a vitrine. Após confirmar a compra, você recebe o aplicativo e o painel de personalização para configurar sua empresa.",
    thumb: "assets/gestao-personalizavel.jpg",
    thumbAlt: "Cartão do Gestão Personalizável, sistema de gestão e agendamento configurável pela empresa compradora",
    web: "https://gestao-personalizavel.netlify.app",
    apk: "apks/gestao-personalizavel.apk",
    selo: "Pago",
    preco: 1200,
    contrassenha: "SIMPLIFICADA",
    ativo: true,
    cor: "#2dd4bf",
    roteiro:
      "Sua empresa organizada sem pagar mensalidade de plataforma! Com o Gestão Personalizável, você configura agenda, clientes, equipe e financeiro em minutos, com a cara do seu negócio. Menos planilha, menos retrabalho, mais tempo para vender! Conheça e impulsione sua empresa!"
  },
  {
    id: "barbearia-personalizavel",
    nome: "Barbearia Personalizável",
    frase: "O cliente agenda pelo link do WhatsApp; a agenda se organiza pelo tempo de cada serviço",
    descricao:
      "Sistema de agendamento online feito para a barbearia personalizar: a landing page vai no perfil do WhatsApp, o cliente entra com link mágico ou Gmail e agenda sozinho, escolhendo serviço ou pacote, profissional, dia e horário. Cada serviço tem tempo estimado cadastrado e a agenda encaixa tudo sem conflito — o barbeiro só anota os dias e horários em que está disponível. Confirmação e lembrete de 1 hora antes pelo WhatsApp, além de Feliz Natal, próspero Ano Novo com o visual sempre em dia e feliz aniversário personalizável, com desconto opcional na semana do aniversário. Abra na web ou baixe o aplicativo para conhecer a demonstração.",
    thumb: "assets/barbearia-personalizavel.jpg",
    thumbAlt: "Tela real da Barbearia Personalizável, com pacotes e serviços com preço e tempo estimado e botão de agendar",
    web: "https://barbearia-personalizavel.netlify.app",
    apk: "apks/barbearia-personalizavel.apk",
    selo: "Pago",
    preco: 350,
    contrassenha: "NAVALHA DE OURO",
    ativo: true,
    cor: "#d9a84e",
    roteiro:
      "Imagina sua barbearia vendendo horário enquanto você corta! O cliente agenda pelo link do WhatsApp, escolhe o serviço e o profissional, e a agenda se encaixa sozinha. Menos buraco, menos ligação, mais cliente na cadeira! Conheça a Barbearia Personalizável e impulsione o seu negócio!"
  }
];
