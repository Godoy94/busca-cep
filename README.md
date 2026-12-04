# Busca CEP 📮

[![CI](https://github.com/Godoy94/busca-cep/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/busca-cep/actions/workflows/ci.yml)

Consulta de endereços por CEP feita **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual. A ideia é mostrar, lado a lado, como resolvo o mesmo problema nos dois frameworks.

## O que o app faz

- **Busca por CEP** com máscara `00000-000` e validação dos 8 dígitos antes de chamar a API.
- Mostra logradouro, complemento, bairro, cidade, UF e DDD.
- Trata o retorno `{ "erro": true }` do ViaCEP como "CEP não encontrado".
- **Busca reversa** por UF + cidade + rua, listando todos os CEPs encontrados.
- **Histórico** das últimas 5 buscas salvo no `localStorage`, com clique para buscar de novo e botão para limpar.
- Estados de carregamento, vazio, não encontrado e erro de API.
- Layout responsivo e acessível (labels, `aria-invalid`, `aria-live`, `role="alert"`, abas com `role="tab"`).

## API utilizada

[ViaCEP](https://viacep.com.br/), gratuita e sem necessidade de chave:

- Por CEP: `https://viacep.com.br/ws/{cep}/json/`
- Por endereço: `https://viacep.com.br/ws/{UF}/{cidade}/{logradouro}/json/`

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, `input()`/`output()`, zoneless), HttpClient, RxJS, Tailwind CSS 4, testes com Vitest e `HttpTestingController` |
| [`react/`](react) | React 19, Vite, TypeScript, Tailwind CSS 4, `fetch` tipado, hook próprio para o histórico, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22.22+ ou 24.15+ (o CI usa a versão 24).

### Angular

```bash
cd angular
npm install
npm start          # abre em http://localhost:4200
npm run test:ci    # roda os testes uma vez
npm run build      # gera a versão de produção
```

### React

```bash
cd react
npm install
npm run dev        # abre em http://localhost:5173
npm test           # roda os testes uma vez
npm run lint
npm run build
```

## Estrutura do projeto

```
busca-cep/
├── angular/
│   └── src/app/
│       ├── app.ts / app.html          # tela principal com as abas e os estados
│       ├── cep/
│       │   ├── cep.service.ts         # chamadas HTTP ao ViaCEP
│       │   ├── historico.service.ts   # histórico com signal + localStorage
│       │   └── endereco.ts            # tipos, máscara e validação do CEP
│       └── components/                # endereco-card e historico
├── react/
│   └── src/
│       ├── App.tsx                    # tela principal com as abas e os estados
│       ├── api/viacep.ts              # chamadas fetch tipadas
│       ├── components/                # CepForm, EnderecoForm, EnderecoCard, Historico...
│       └── lib/                       # máscara/validação e hook useHistorico
└── .github/workflows/ci.yml           # testes e build dos dois apps
```

## Testes

Os testes não dependem da internet: a API é sempre mockada.

- **Angular**: serviço testado com `HttpTestingController` (URL montada, CEP inexistente, busca reversa e erro HTTP), histórico testado com `localStorage` e a tela testada com o serviço falso (máscara, validação, sucesso, não encontrado, erro e busca reversa).
- **React**: módulo da API testado com `fetch` mockado, hook do histórico com `renderHook` e a tela com React Testing Library e `user-event`, cobrindo os mesmos cenários.

## O que pratiquei

- **Consumo de API REST**: duas rotas do ViaCEP, montagem de URL com `encodeURIComponent` e conversão da resposta.
- **Tratamento de erros**: validação antes da chamada, o retorno `erro: true` do ViaCEP e falhas de rede/HTTP.
- **Testes com mocks**: `HttpTestingController` no Angular e `vi.mock`/`vi.stubGlobal` no React.
- **Componentização**: formulários, card de endereço e histórico separados em componentes reutilizáveis.
- **Persistência local**: histórico com `localStorage`, à prova de dados corrompidos.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
