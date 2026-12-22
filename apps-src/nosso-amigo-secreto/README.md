# Nosso Amigo Secreto — APK (casca WebView)

APK Android gerado em 22/12/2026 para o Hub Farol, na mesma rota dos demais:
WebView em tela cheia abrindo https://nossoamigosecreto.lovable.app (projeto
publicado no Lovable). Precisa de internet; dados ficam no WebView do aparelho.

- Package: `com.marcotech.nossoamigosecreto`, versão 1.0, Android 7+ (minSdk 24).
- Assinatura de debug (teste/distribuição direta; loja pede chave de release).
- Rebuild: `./build.sh` (toolchain em `~/workspace/toolchain-android/`).
  O `debug.keystore` é gerado localmente e nunca vai para o repositório.
