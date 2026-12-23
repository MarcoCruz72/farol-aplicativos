// Configuração do Hub — login Google da Administração.
//
// COMO ATIVAR O LOGIN GOOGLE (passo único, feito pelo Marco):
// 1. Acesse https://console.cloud.google.com/apis/credentials com a conta
//    Gmail que vai administrar o Hub.
// 2. Crie (ou escolha) um projeto, ex.: "Hub de Aplicativos".
// 3. Em "Criar credenciais" > "ID do cliente OAuth" > tipo
//    "Aplicativo da Web".
// 4. Em "Origens JavaScript autorizadas", adicione o endereço final do
//    site (ex.: https://SEU-SITE.netlify.app) e, para testar local,
//    http://localhost:8000
// 5. Copie o "ID do cliente" gerado (termina em .apps.googleusercontent.com)
//    e cole abaixo em googleClientId, entre as aspas.
// 6. Em adminEmail, coloque o Gmail autorizado a administrar. Só essa
//    conta abre o painel; qualquer outra conta Google é recusada na tela.
//
// Enquanto googleClientId estiver vazio (""), a Administração abre em
// "modo demonstração local", sem login, e avisa isso na tela.
//
// IMPORTANTE (honestidade técnica): este site é estático, sem servidor.
// O login Google aqui só controla quem VÊ o painel neste navegador; as
// edições ficam salvas no localStorage deste aparelho. Administração
// definitiva (valendo para todos os visitantes) pede um backend —
// ver README.md.
window.HUB_CONFIG = {
  googleClientId: "639440060191-ku8akan1bfd6f224km1bgb5c6u8fl88e.apps.googleusercontent.com",
  adminEmail: "marcocru@gmail.com",
  // Firebase (gratuito): link mágico + estado salvo para todos.
  firebaseApiKey: "AIzaSyCB_i-pFhwZsXAo1fGudrpuDnnc0CkEyrg",
  firebaseProjectId: "farol-aplicativos",

  // Pix (BR Code estático): preencha aqui OU na tela de Administração
  // (Administração > Pagamento Pix). NÃO invente chave: use a chave
  // aleatória gerada no aplicativo do seu banco.
  // - pixChave: chave Pix (aleatória, e-mail, telefone ou CPF/CNPJ).
  // - pixNome: nome do recebedor como aparece no banco (máx. 25 letras,
  //   sem acento — o site normaliza sozinho).
  // - pixCidade: cidade do recebedor (máx. 15 letras, sem acento).
  // Enquanto pixChave estiver vazia, aplicativo com preço mostra
  // "pagamento em configuração" em vez de QR Code.
  pixChave: "b00cb537-576a-41b2-b7fb-a8045ea5f6f7",
  pixNome: "Marco Cruz",
  pixCidade: "São Paulo"
};
