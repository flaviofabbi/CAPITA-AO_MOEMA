# Captação X — Gestão de Pontos de Captação

App para cadastrar e acompanhar **pontos de captação** (terrenos/imóveis prospectados),
com valor de contrato, data de início, mapa com distância até o **plantão** (base onde os
corretores ficam) e relatório completo exportável em Excel. Layout escuro elegante,
responsivo para celular, com banco de dados em tempo real (Firebase/Firestore).

## O que o app faz

- **Painel**: total de pontos, valor total/médio dos contratos, distância média do plantão, gráfico de status.
- **Novo Ponto**: cadastra nome, endereço (com busca automática de coordenadas), valor do contrato, data de início e status.
- **Pontos**: lista todos os pontos cadastrados, com edição e exclusão.
- **Mapa**: mapa escuro mostrando o plantão e todos os pontos, com linhas indicando a distância até cada um.
- **Relatórios**: filtros por status e período, totais e **exportação para Excel** (com aba de resumo).
- **Plantão**: define a localização base. Ao salvar, recalcula automaticamente a distância de todos os pontos.

## Estrutura do projeto

```
captacao-x/
├── src/
│   ├── components/
│   │   ├── Layout.tsx          # menu lateral (desktop) / menu inferior (celular)
│   │   ├── Dashboard.tsx       # painel geral
│   │   ├── PontoForm.tsx       # formulário de novo/editar ponto
│   │   ├── PontosList.tsx      # lista de pontos
│   │   ├── MapModule.tsx       # mapa escuro com distâncias
│   │   ├── ReportsModule.tsx   # relatórios + exportação Excel
│   │   └── ConfigModule.tsx    # configuração do plantão
│   ├── utils/
│   │   ├── distance.ts         # cálculo de distância (Haversine)
│   │   └── geocode.ts          # converte endereço em coordenadas (OpenStreetMap)
│   ├── firebase.ts             # conexão com o Firestore
│   ├── types.ts                # tipos TypeScript
│   ├── App.tsx                 # liga tudo + Firestore
│   └── main.tsx
├── firestore.rules             # regras de segurança do banco
├── .env.example                # modelo das variáveis do Firebase
└── package.json
```

---

## Passo a passo completo (com todos os comandos)

### 0. Pré-requisitos

- Ter o **Node.js** instalado (versão 18 ou mais recente). Baixe em https://nodejs.org
- Ter uma conta no **Firebase** (https://console.firebase.google.com) — é grátis no plano Spark.
- Ter uma conta no **GitHub** e no **Vercel** (você já usa essas no IMPACTO X).

### 1. Extrair o projeto e instalar as dependências

Extraia o `.zip` recebido, abra o terminal nessa pasta e rode:

```bash
cd captacao-x
npm install
```

### 2. Criar o banco de dados no Firebase

1. Acesse https://console.firebase.google.com e clique em **"Adicionar projeto"**.
2. Dê um nome (ex: `captacao-x`) e finalize a criação.
3. No menu lateral, vá em **Build > Firestore Database** e clique em **"Criar banco de dados"**.
   - Escolha o modo **Produção** e a região (ex: `southamerica-east1` — São Paulo).
4. Ainda em Firestore, vá na aba **Regras** e cole o conteúdo do arquivo `firestore.rules`
   (que já está incluído no projeto). Clique em **Publicar**.
5. Volte em **Configurações do projeto** (ícone de engrenagem) > **Geral** > role até
   **"Seus apps"** > clique no ícone **`</>`** (Web) para criar um app web.
6. Copie os valores de `firebaseConfig` que aparecerem (apiKey, authDomain, projectId, etc.)
   — você vai usar no próximo passo.

> ⚠️ **Atenção (problema que você já teve antes):** o arquivo `src/firebase.ts` usa
> `getFirestore(app)` **sem** um segundo parâmetro de "databaseId". Se em algum momento o
> Gemini (AI Studio) reescrever esse arquivo e adicionar algo como
> `getFirestore(app, "nome-qualquer")`, isso vai quebrar a conexão — porque esse banco
> não existe. Se o app parar de salvar dados, volte esse arquivo para `getFirestore(app)`.

### 3. Configurar as variáveis de ambiente

Copie o arquivo de exemplo e preencha com os dados do passo anterior:

```bash
cp .env.example .env
```

Abra o `.env` e preencha:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 4. Rodar localmente (testar no seu computador)

```bash
npm run dev
```

Abra o endereço que aparecer no terminal (geralmente `http://localhost:5173`).
Vá primeiro na aba **"Plantão"** e cadastre o endereço base — sem isso, o mapa e as
distâncias não aparecem.

### 5. Subir para o GitHub

```bash
git init
git add .
git commit -m "Primeira versão do Captação X"
git branch -M main
git remote add origin https://github.com/flaviofabbi/captacao-x.git
git push -u origin main
```

> Se o repositório `captacao-x` ainda não existe no GitHub, crie um repositório vazio
> em https://github.com/new antes de rodar o `git push`.

### 6. Deploy no Vercel

1. Acesse https://vercel.com/new e importe o repositório `captacao-x` do GitHub.
2. O Vercel já detecta automaticamente que é um projeto **Vite**.
3. Antes de clicar em "Deploy", abra **"Environment Variables"** e adicione as mesmas
   6 variáveis do seu `.env`:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

4. Clique em **Deploy**. Em ~1 minuto seu app estará no ar, já no celular também.

---

## Usando com o Google AI Studio (Gemini)

Esse projeto tem **vários arquivos** (estrutura igual ao IMPACTO X). Para continuar
evoluindo com o Gemini no AI Studio:

- Você pode importar este repositório do GitHub direto no AI Studio (Build > importar do GitHub).
- Para pedir ajustes pontuais, é mais seguro: peça a correção aqui no Claude, **cole o
  código completo do arquivo** no AI Studio substituindo o conteúdo antigo, e **ignore**
  sugestões automáticas do Gemini que troquem nomes de variáveis/funções para português
  (isso já causou erros de TypeScript no IMPACTO X).
- Depois de colar, faça commit/push para o GitHub — o Vercel publica automaticamente.

## Personalizações fáceis

- **Cores**: edite `tailwind.config.js` (cor `accent` é o dourado usado em destaques).
- **Status dos pontos**: edite `src/types.ts` (`STATUS_LABELS` e `STATUS_COLORS`).
- **Mapa**: o mapa usa OpenStreetMap/CARTO (gratuito, sem chave de API). A busca de
  endereço usa o serviço Nominatim (também gratuito).
- **Distância**: é calculada em linha reta (fórmula de Haversine) entre o plantão e o
  ponto — não é distância de rota por estrada.
