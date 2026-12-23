# Farol — Fábrica de Aplicativos

Página-vitrine das aplicações da casa: **Portaria Express, Clube do Livro,
O Sobrevivente, Cia do Croche, Revista Mtech, Nosso Amigo Secreto,
Gestão Personalizável e Barbearia Personalizável**. Nome do hub: **Farol** (escolhido pelo
Marco em 22/12/2026); "Fábrica de Aplicativos" é o subtítulo/descrição.

Site **estático, sem build**: HTML + CSS + JavaScript puro. Para publicar, basta servir
esta pasta (o `netlify.toml` já aponta a publicação para a raiz). Os APKs ficam em
`apks/` com nomes fixos (`portaria-express.apk`, `clube-do-livro.apk`,
`o-sobrevivente.apk`, `cia-do-croche.apk`, `revista-mtech.apk`,
`nosso-amigo-secreto.apk`, `gestao-personalizavel.apk`). O **Gestão
Personalizável** (white-label, R$ 1.200,00) já está no ar
(https://gestao-personalizavel.netlify.app) com APK em `apks/`: o banner mostra
selo Pago, link web para conhecer a vitrine e, após confirmar a compra
(Pix + contrassenha), download do APK e painel de personalização para configurar
a empresa compradora (enquanto a chave Pix não é cadastrada na administração, a
tela mostra "Pagamento em configuração"). É a versão espelho do sistema de
clínica da casa — mesmo visual, sem marca nem dados de nenhuma empresa; o
sistema original fica preservado e fora do hub. Preços decididos por Marco:
grátis — Cia do Croche (nunca cobrado), O Sobrevivente, Revista Mtech,
Clube do Livro (monetiza por assinaturas dentro do app) e Nosso Amigo Secreto
(22/12/2026); pagos — Gestão Personalizável R$ 1.200,00 (22/12/2026),
Barbearia Personalizável R$ 350,00 e Portaria Express R$ 1.500,00 (23/12/2026).

## Como funciona para o visitante

Tema **noturno** (fundo escuro, combinando com o farol). Ao abrir, uma **tela de
abertura de ~3 segundos**: um farol desenhado em SVG (sem imagem externa) com o facho de
luz girando e iluminando, um a um, os oito aplicativos ao redor — como se estivesse
escolhendo cada um. Tem botão **"Pular abertura"**, respeita `prefers-reduced-motion`
(nesse caso nem aparece) e some sozinha mesmo se algo falhar na animação; em seguida o
carrossel assume. Depois da abertura, um brilho leve na cor do aplicativo ativo acompanha
o banner do carrossel.

1. **Carrossel automático infinito** com os banners (tela real, nome, frase de efeito e
   selo/preço). Avança sozinho a cada 4 segundos, em loop nos dois sentidos; pausa com o
   mouse em cima, toque pressionado ou foco do teclado. Tem setas, indicadores clicáveis
   com barrinha de progresso e swipe no celular.
2. **Toque/clique num banner** abre a tela de descrição: foto grande, frase, descrição,
   **narração de apresentação (~15 segundos) com legenda palavra a palavra**, botão de
   download do APK e botão "Abrir na web".
3. **Fechamento automático**: se ninguém interagir por **7 segundos** na descrição, ela
   fecha sozinha (a barrinha no topo mostra o tempo restante), a narração para e o
   carrossel continua de onde parou. Qualquer interação — clique, toque, rolagem, passar
   o mouse, play/pause da narração — reinicia os 7 segundos.
4. Abaixo do carrossel, a grade "Todas as aplicações" abre a mesma descrição.

### Narração

Usa a **Web Speech API** (`speechSynthesis`) do próprio aparelho, voz em português
(preferindo voz masculina quando o aparelho oferece), com roteiros de 35–40 palavras
gravados em `apps.js`. A legenda acompanha palavra a palavra (pelo evento de fronteira
da fala quando disponível; senão, por temporização proporcional). Tem botões de
play/pause e repetir.

**Limitação honesta:** a voz depende do aparelho/navegador — timbre, sotaque e até a
existência de voz em português variam. Sem voz, a legenda continua e um aviso aparece.
A fala começa a partir do clique/toque no banner, que é o gesto que os navegadores
exigem para liberar áudio.

## Administração (preço, textos, Pix)

Link discreto **"Administração"** no rodapé. Nela dá para, por aplicação:

- editar **frase de efeito** e **descrição**;
- trocar o **selo** (Grátis / Pago / Em breve);
- **colocar o valor**: campo **Preço (R$)** editável, incluindo zero (grátis);
- definir a **contrassenha** que libera o download pago;
- **ativar/desativar** o banner no carrossel e ver os links de web/APK.

E, no topo do painel, a seção **Pagamento Pix**: chave, nome e cidade do recebedor.
Botão **"Restaurar padrão"** volta tudo ao que está nos arquivos.

### Como cadastrar a chave Pix (passo a passo)

1. No aplicativo do seu banco, crie uma **chave Pix aleatória** (recomendada: não expõe
   CPF, e-mail nem telefone) e copie a chave.
2. No Farol, abra **Administração** (rodapé) → seção **Pagamento Pix**.
3. Cole a chave em **Chave Pix**, preencha **Nome do recebedor** (como aparece no banco)
   e **Cidade do recebedor**.
4. Clique em **Salvar alterações**.

Pronto. A partir daí, **todo aplicativo com preço maior que zero** mostra, na tela de
descrição, o **QR Code Pix gerado na hora, já com o valor daquele aplicativo** e a
identificação dele no campo de referência (txid), mais o botão **"Copiar código Pix
(copia e cola)"**. Se você mudar o preço de um app e salvar, o próximo QR já sai com o
valor novo — nada fica gravado em imagem.

Alternativa: preencher `pixChave`, `pixNome` e `pixCidade` direto no `config.js`
(vale como padrão para todo mundo quando o site é publicado; o painel sobrescreve
localmente).

### Regras de preço e download

- **Preço zero = grátis**: download direto, sem QR. O **Cia do Croche é travado em
  zero** na administração (nunca cobrado, decisão do Marco).
- **Preço maior que zero + chave Pix cadastrada**: QR Code + copia e cola na descrição;
  o botão de download fica bloqueado até a contrassenha.
- **Preço maior que zero sem chave Pix**: a tela mostra **"Pagamento em configuração"**
  em vez de um QR quebrado.
- **Contrassenha**: você define uma palavra por aplicativo na administração e a envia a
  quem pagou (por WhatsApp, e-mail etc.). A pessoa digita a contrassenha na tela do app
  e o download libera naquele aparelho. **Sem contrassenha configurada, o download pago
  fica bloqueado**, com aviso na tela.

### Limitações honestas do pagamento (v1)

- O QR é **Pix estático (BR Code/EMV)**, gerado **no navegador** por código local
  (`qrcode.js` + montagem do payload em `app.js`) — nenhum serviço externo recebe a
  chave ou o valor. Mas QR estático **não confirma pagamento automaticamente**: o site
  não sabe se a pessoa pagou. Por isso a liberação é por **contrassenha manual**.
- Confirmação automática pediria um **PSP com API** (ex.: Mercado Pago, Efí, Asaas)
  gerando cobrança dinâmica e avisando o site via webhook — isso exige backend e fica
  para uma próxima etapa.
- A contrassenha é conferida no navegador: é uma trava de conveniência para o modelo
  "pagou, recebeu a palavra", **não** é segurança forte (quem inspecionar o código a
  encontra). Para venda em escala, o caminho é o PSP com API acima.

## Login Google da administração

Gerenciamento pela conta Gmail do Marco, via **Google Identity Services**, configurado
em `config.js` (`googleClientId` + `adminEmail`), com o passo a passo de ativação
comentado no próprio arquivo (criar o ID do cliente OAuth no Google Cloud Console e
autorizar a origem do site).

**Enquanto o `googleClientId` estiver vazio**, a administração abre em **modo
demonstração local**, sem login, avisando isso na tela — assim dá para testar o painel
antes de ativar. Com o ID preenchido, só a conta do `adminEmail` abre o painel;
qualquer outra conta Google é recusada na tela. Nenhum e-mail ou senha real está no
código.

**Limitação honesta:** site estático não tem servidor. O login controla quem *vê* o
painel naquele navegador, e as edições (preços, textos, chave Pix, contrassenhas) ficam
no **localStorage daquele aparelho** — não valem automaticamente para os visitantes.
Administração definitiva, valendo para todo mundo, pede um backend (ex.: função
serverless + banco) numa próxima etapa. Até lá, para mudar o padrão público, edite
`apps.js`/`config.js` e publique de novo.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Estrutura da página (carrossel, descrição, administração) |
| `styles.css` | Visual (mobile-first, cor de destaque por aplicação) |
| `app.js` | Comportamento: carrossel, narração/legenda, timer de 7s, Pix, administração |
| `apps.js` | Dados padrão das 8 aplicações (frase, descrição, selo, preço, roteiro…) |
| `config.js` | Login Google + Pix padrão (com passo a passo de ativação) |
| `qrcode.js` | Gerador de QR Code local (byte, nível M, versões 1–10) |
| `assets/` | Telas reais otimizadas para web (máx. 900px de largura, JPEG) |
| `apks/` | Onde os APKs entram (nomes fixos; gerados por outra frente) |
| `netlify.toml` | Publicação estática na raiz + cabeçalhos dos APKs |

## Testes locais

```bash
node --check app.js && node --check qrcode.js
python3 -m http.server 8000   # abrir http://localhost:8000
```

A lógica pura (avanço/loop do carrossel, timer de 7s, roteiros de 35–40 palavras,
payload Pix com CRC16 e a matriz do QR) foi testada em Node, incluindo decodificação
independente do QR gerado. **Não dá para provar sem navegador/aparelho real:** a voz da
narração, o visual no celular, o swipe com o dedo e a leitura do QR pelo aplicativo de
um banco — conferir no aparelho antes de divulgar.
