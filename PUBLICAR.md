# Publicar o Farol — passo que falta (navegador)

Estado em 22/12/2026: site pronto e testado localmente nesta pasta; 7 APKs em `apks/`
(Portaria Express, Clube do Livro, O Sobrevivente, Cia do Croche, Revista Mtech,
Nosso Amigo Secreto e Gestão Personalizável) e 7 banners — o sétimo, Gestão
Personalizável (R$ 1.200,00), já está no ar
(https://gestao-personalizavel.netlify.app) com APK e download liberado após
pagamento via Pix + contrassenha.
Repositório público `farol-aplicativos` criado e arquivos de texto publicados;
faltam os binários (`assets/*.jpg`, `apks/*.apk`) pela interface web do GitHub.
A criação de repositório pela integração do GitHub retornou **403 Resource not accessible by integration**
e não há autenticação local de `gh`/Netlify. Por isso a publicação precisa do navegador logado do Marco:

1. GitHub (conta MarcoCruz72): criar repositório **público** `farol-aplicativos` (vitrine pública),
   sem README inicial. Adicionar o repositório ao acesso do aplicativo Muse no GitHub.
2. Depois disso, o agente publica os arquivos desta pasta por snapshot (site + `assets/` + `apks/`;
   binários APK/JPG podem precisar de upload pela interface web do GitHub, como foi com logo/ícones
   do Portaria Express). **Nunca subir `*.keystore`** (ver `.gitignore`).
3. Netlify (time Argus, Personal): novo site a partir do repositório `farol-aplicativos`,
   publish na raiz (já há `netlify.toml`), um deploy só. Nome sugerido: `farol-aplicativos`.
4. Verificar a URL pública: página 200, carrossel girando, descrição abrindo com narração/legenda,
   fechamento em 7s e download de um APK.
5. Login Google da administração: criar OAuth Client ID (Web) no Google Cloud com a origem do hub
   e preencher `googleClientId` + `adminEmail` em `config.js` (ver README.md). Sem isso, a
   administração roda em modo demonstração local (localStorage).
