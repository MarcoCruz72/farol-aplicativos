# Clube do Livro — APK Android (teste)

APK WebView em tela cheia que abre a aplicação publicada:
https://clube-do-livro-app.netlify.app/

- Arquivo: `clube-do-livro.apk` (package `com.marcotech.clubedolivro`, versão 1.0 / versionCode 1, minSdk 24, targetSdk 34, retrato)
- Assinatura: **debug** (mesma `debug.keystore` do Portaria Express, alias `androiddebugkey`) — teste/distribuição direta. Loja exigiria chave própria de release.
- Reconstruir: `./build.sh` (toolchain em `~/workspace/toolchain-android/`: JDK 17 + build-tools 34.0.0 + platform android-34, sem Gradle).
- Ícone gerado da tela real `clube-do-livro-tela.png` (recorte quadrado central, tamanhos mipmap 48–192).

## Comportamento

- Tela cheia, retrato, sem barra de endereço; JavaScript + DOM storage/localStorage habilitados.
- Dados ficam no armazenamento do WebView do aparelho, separados do navegador.
- Precisa de internet; abre sempre a versão publicada.
- Só o domínio `clube-do-livro-app.netlify.app` navega dentro do app; links externos (wa.me/WhatsApp, https de outro domínio, tel:, mailto:, intent:) abrem no aplicativo externo.
- Envio de foto (`input type=file`): seletor com câmera + galeria; permissão CAMERA declarada e pedida na primeira abertura.
- Botão voltar navega no histórico do WebView antes de sair.

- Login: o WebView apenas abre a URL, sem contornar nada. Ressalva conhecida: login Google pode ser bloqueado dentro de WebView pelo próprio Google; link mágico por e-mail tende a funcionar.

## Instalação

Copiar o `.apk` para o celular e abrir o arquivo (o Android pede permitir instalação de fonte desconhecida). Não testado em aparelho real neste ambiente — validação com `aapt2 dump badging` e `apksigner verify`.
