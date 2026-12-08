# VulnCase

## Equipe

**Gilmar Júnior** | **Pedro Santos** | **Michelly Crystiane** | **José Leandro**

Projeto acadêmico desenvolvido para a disciplina de Cibersegurança
do curso de Ciência da Computação.

## 1. Apresentação

O VulnCase é uma aplicação web de gerenciamento de vulnerabilidades
desenvolvida como projeto acadêmico na área de Cibersegurança.

O sistema permite registrar, organizar, acompanhar e gerenciar
achados de segurança associados a projetos, oferecendo mecanismos
de autenticação, autorização, validação de dados e proteção das
operações realizadas pelos usuários.

### 1.1. Origem do projeto

O VulnCase foi desenvolvido a partir da estrutura do TP-SmartNotes,
utilizando como referência o commit:

`d67c2bbe555c78412da007a73177a4a186183d06`

O projeto é independente do SmartNotes e possui seu próprio banco
de dados, modelos, regras de negócio e interface.

Nenhum dado do banco de dados original foi importado.

## 2. Funcionalidades

- Cadastro de usuários.
- Autenticação e encerramento de sessões.
- Criação, consulta, atualização e exclusão de projetos.
- Associação de usuários aos projetos.
- Controle de acesso baseado em papéis.
- Criação, consulta, atualização e exclusão de achados.
- Classificação dos achados por severidade e status.
- Associação de responsáveis aos achados.
- Registro de descrições e propostas de correção.
- Registro de referências OWASP, CWE e CVE.
- Filtragem de achados por severidade.
- Dashboard com indicadores.
- Exportação de relatórios em formato JSON.

## 3. Tecnologias utilizadas

### 3.1. Backend

| Tecnologia      | Finalidade                              |
| --------------- | --------------------------------------- |
| Node.js         | Ambiente de execução JavaScript         |
| TypeScript      | Tipagem estática                        |
| Express         | Desenvolvimento da API REST             |
| Prisma ORM      | Comunicação com o banco de dados        |
| MySQL           | Banco de dados relacional               |
| Envalid         | Validação de variáveis de ambiente      |
| Helmet          | Configuração de cabeçalhos de segurança |
| Morgan          | Registro de requisições HTTP            |
| bcryptjs        | Hash de senhas                          |
| express-session | Gerenciamento de sessões                |

### 3.2. Frontend

- HTML5.
- CSS3.
- JavaScript nativo.
- Fetch API.

A interface é servida pelo próprio Express e utiliza a mesma
origem da API, não exigindo um servidor frontend independente
ou a configuração de CORS para seu funcionamento.

### 3.3. Infraestrutura

- Docker.
- Docker Compose.
- Imagem Node.js 24.
- Imagem MySQL 9.7.
- WSL com Ubuntu.

### 3.4. Desenvolvimento e validação

- Git.
- Visual Studio Code.
- Bruno.
- ESLint.
- Prettier.
- Node.js Test Runner.
- Node.js Assert.
- npm audit.

## 4. Arquitetura

O VulnCase utiliza uma arquitetura cliente-servidor.

A interface realiza requisições HTTP para a API REST, que processa
as operações, aplica os mecanismos de segurança e acessa o banco
de dados através do Prisma ORM.

```text
Navegador
    |
    | HTTP / JSON
    v
Frontend (HTML, CSS e JavaScript)
    |
    v
API REST (Express / TypeScript)
    |
    v
Middlewares de segurança
    |
    v
Routers / Controllers / Services
    |
    v
Prisma ORM
    |
    v
MySQL
```

A API utiliza o prefixo `/v1` para suas rotas.

### 4.1. Serviços Docker

| Serviço | Responsabilidade                           |
| ------- | ------------------------------------------ |
| api     | Executar a API e disponibilizar o frontend |
| db      | Armazenar os dados da aplicação            |
| migrate | Aplicar as migrations do Prisma            |

O serviço de migration depende da disponibilidade do banco
de dados.

A API é iniciada após a conclusão bem-sucedida das migrations.

O banco utiliza um volume Docker para persistência dos dados.

### 4.2. Modelos do banco de dados

| Modelo        | Responsabilidade                     |
| ------------- | ------------------------------------ |
| User          | Armazenar os usuários                |
| Project       | Armazenar os projetos                |
| ProjectMember | Associar usuários, projetos e papéis |
| Finding       | Armazenar os achados de segurança    |
| Session       | Persistir as sessões dos usuários    |

## 5. Estrutura de diretórios

```text
VulnCase/
├── frontend/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── generated/
│   ├── middlewares/
│   │   └── security.ts
│   ├── resources/
│   │   ├── auth/
│   │   ├── finding/
│   │   └── project/
│   ├── router/
│   │   └── v1router.ts
│   ├── utils/
│   │   ├── getEnv.ts
│   │   ├── prisma.ts
│   │   └── session.ts
│   └── index.ts
├── tests/
│   └── security.test.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── .prettierrc
├── compose.yaml
├── db-init.sh
├── Dockerfile
├── eslint.config.js
├── package-lock.json
├── package.json
├── prisma.config.ts
├── README.md
├── setup.sh
└── tsconfig.json
```

O diretório `src/generated/` é gerado pelo Prisma e não deve
ser versionado.

O arquivo `.env` é criado durante a configuração inicial e
também não deve ser versionado.

## 6. Configuração e execução

### 6.1. Pré-requisitos

- Docker instalado e em execução.
- Docker Compose.
- Bash.
- OpenSSL.
- Ambiente Linux ou WSL.

Para desenvolvimento e validação local fora dos containers,
também é necessário possuir Node.js e npm.

### 6.2. Configuração inicial

Os comandos desta subseção destinam-se à primeira configuração
do projeto em um ambiente novo.

Acesse o diretório do projeto:

```bash
cd ~/projetos/VulnCase
```

Gere o arquivo de variáveis de ambiente:

```bash
bash setup.sh
```

O script gera automaticamente os segredos utilizados pela
aplicação e pelo banco de dados.

O script não sobrescreve um arquivo `.env` existente.

Valide a configuração do Docker Compose:

```bash
docker compose config --quiet
```

Construa as imagens e inicie os serviços:

```bash
docker compose up --build -d
```

Verifique o estado dos containers:

```bash
docker compose ps -a
```

Consulte os logs:

```bash
docker compose logs migrate api
```

O serviço `migrate` deve terminar com código de saída 0.

Os serviços `api` e `db` devem apresentar estado saudável.

### 6.3. Acesso à aplicação

A interface está disponível, por padrão, em:

http://localhost:3002

A porta pode ser alterada através da variável `HOST_PORT`.

### 6.4. Execução cotidiana

Para iniciar os serviços utilizando as imagens existentes:

```bash
docker compose up -d
```

Para consultar o estado dos serviços:

```bash
docker compose ps -a
```

Para interromper e remover os containers, preservando
os volumes nomeados:

```bash
docker compose down
```

Não utilize a opção `-v` caso deseje preservar os dados
armazenados no banco.

### 6.5. Cuidados com o ambiente

- Não versione o arquivo `.env`.
- Não compartilhe senhas ou segredos reais.
- Não execute o script de inicialização do banco manualmente.
- Não altere as senhas de um banco já inicializado sem realizar
  a rotação correspondente no MySQL.
- Não exponha a aplicação diretamente à Internet.
- Utilize HTTPS e cookies seguros em ambientes de produção.

## 7. Controle de acesso baseado em papéis

O VulnCase utiliza RBAC (Role-Based Access Control).

Os papéis são associados aos usuários dentro de cada projeto.

| Operação          | ADMIN | ANALYST | VIEWER |
| ----------------- | ----- | ------- | ------ |
| Consultar projeto | Sim   | Sim     | Sim    |
| Editar projeto    | Sim   | Não     | Não    |
| Excluir projeto   | Sim   | Não     | Não    |
| Consultar membros | Sim   | Sim     | Sim    |
| Adicionar membros | Sim   | Não     | Não    |
| Consultar achados | Sim   | Sim     | Sim    |
| Criar achados     | Sim   | Sim     | Não    |
| Editar achados    | Sim   | Sim     | Não    |
| Excluir achados   | Sim   | Não     | Não    |
| Exportar achados  | Sim   | Sim     | Sim    |

Todo usuário autenticado pode criar um novo projeto,
tornando-se automaticamente ADMIN desse projeto.

O responsável por um achado deve ser membro do projeto
ao qual o achado pertence.

As permissões são verificadas no backend.

As restrições visuais do frontend não substituem os
mecanismos de autorização da API.

## 8. API REST

URL base:

`http://localhost:3002/v1`

### 8.1. Autenticação

| Método | Endpoint     | Finalidade                    |
| ------ | ------------ | ----------------------------- |
| GET    | /auth/csrf   | Obter token CSRF              |
| POST   | /auth/signup | Cadastrar usuário             |
| POST   | /auth/login  | Autenticar usuário            |
| GET    | /auth/me     | Consultar usuário autenticado |
| POST   | /auth/logout | Encerrar sessão               |

### 8.2. Projetos

| Método | Endpoint      | Finalidade                 |
| ------ | ------------- | -------------------------- |
| GET    | /projects     | Listar projetos acessíveis |
| POST   | /projects     | Criar projeto              |
| GET    | /projects/:id | Consultar projeto          |
| PATCH  | /projects/:id | Atualizar projeto          |
| DELETE | /projects/:id | Excluir projeto            |

### 8.3. Membros

| Método | Endpoint              | Finalidade       |
| ------ | --------------------- | ---------------- |
| GET    | /projects/:id/members | Listar membros   |
| POST   | /projects/:id/members | Adicionar membro |

### 8.4. Achados

| Método | Endpoint               | Finalidade       |
| ------ | ---------------------- | ---------------- |
| GET    | /projects/:id/findings | Listar achados   |
| POST   | /projects/:id/findings | Criar achado     |
| GET    | /findings/:id          | Consultar achado |
| PATCH  | /findings/:id          | Atualizar achado |
| DELETE | /findings/:id          | Excluir achado   |

### 8.5. Dashboard

| Método | Endpoint   | Finalidade            |
| ------ | ---------- | --------------------- |
| GET    | /dashboard | Consultar indicadores |

### 8.6. Healthcheck

O endpoint de verificação da disponibilidade da aplicação
não utiliza o prefixo `/v1`.

| Método | Endpoint | Finalidade                                    |
| ------ | -------- | --------------------------------------------- |
| GET    | /health  | Verificar a disponibilidade da API e do banco |

### 8.7. Severidades

- CRITICAL
- HIGH
- MEDIUM
- LOW
- INFO

### 8.8. Status dos achados

- OPEN
- IN_PROGRESS
- IN_REVIEW
- RESOLVED

### 8.9. Códigos de resposta HTTP

| Código | Significado                                   |
| ------ | --------------------------------------------- |
| 200    | Operação realizada com sucesso                |
| 201    | Recurso criado                                |
| 204    | Operação concluída sem conteúdo               |
| 400    | Dados inválidos                               |
| 401    | Autenticação necessária ou inválida           |
| 403    | Permissão insuficiente ou token CSRF inválido |
| 404    | Recurso não encontrado ou acesso não revelado |
| 409    | Conflito de dados                             |
| 413    | Corpo da requisição acima do limite           |
| 429    | Limite de requisições excedido                |
| 500    | Erro interno                                  |
| 503    | Serviço indisponível                          |

## 9. Testes da API com Bruno

O Bruno pode ser utilizado para realizar requisições HTTP
e verificar o comportamento da API.

Configure a URL base:

`http://localhost:3002/v1`

Mantenha o gerenciamento de cookies habilitado.

### 9.1. Token CSRF

Realize a requisição:

```http
GET /auth/csrf
```

Armazene o token retornado e utilize-o no cabeçalho:

```http
X-CSRF-Token: {{csrfToken}}
```

O token deve ser enviado nas operações que modificam dados.

### 9.2. Cadastro

```http
POST /auth/signup
```

Exemplo com dados fictícios:

```json
{
  "name": "Analista",
  "email": "analista@example.test",
  "password": "senha-de-teste-123"
}
```

### 9.3. Login

```http
POST /auth/login
```

```json
{
  "email": "analista@example.test",
  "password": "senha-de-teste-123"
}
```

Após o login, substitua o token CSRF pelo novo token
retornado pela API.

### 9.4. Criação de projeto

```http
POST /projects
```

```json
{
  "name": "Laboratório",
  "description": "Ambiente autorizado"
}
```

### 9.5. Adição de membro

```http
POST /projects/:id/members
```

```json
{
  "email": "colaborador@example.test",
  "role": "ANALYST"
}
```

O usuário informado deve possuir uma conta cadastrada.

### 9.6. Criação de achado

```http
POST /projects/:id/findings
```

```json
{
  "title": "SQL Injection",
  "description": "Consulta sem parametrização",
  "severity": "HIGH",
  "status": "OPEN",
  "responsibleId": "UUID_DO_RESPONSAVEL",
  "remediation": "Parametrizar consultas",
  "reference": "CWE-89"
}
```

Substitua o identificador do responsável por um UUID válido
de um membro do projeto.

### 9.7. Atualização de achado

```http
PATCH /findings/:id
```

```json
{
  "status": "RESOLVED"
}
```

### 9.8. Encerramento da sessão

```http
POST /auth/logout
```

Após o logout, uma consulta a `/auth/me` deve retornar
HTTP 401.

Para realizar um novo login, obtenha um novo token CSRF.

Todos os dados apresentados nesta seção são exemplos fictícios.

## 10. Mecanismos de segurança

### 10.1. Autenticação

- Hash de senhas com bcrypt.
- Fator de custo 12.
- Comprimento mínimo de 12 caracteres no cadastro.
- Limite máximo de 72 bytes para senhas.
- Mensagens genéricas para credenciais inválidas.

### 10.2. Autorização

- Controle de acesso baseado em papéis.
- Verificação de associação aos projetos.
- Verificação de permissões no backend.
- Restrição das consultas aos recursos autorizados.

### 10.3. Proteção contra IDOR

A API verifica a associação do usuário ao projeto
antes de permitir o acesso aos recursos protegidos.

A utilização de UUIDs não substitui as verificações
de autorização.

### 10.4. Proteção contra CSRF

- Token sincronizado com a sessão.
- Validação do token em operações não consideradas seguras.
- Comparação de tokens com timingSafeEqual.
- Substituição do token após autenticação.
- Proteção das operações de login e cadastro.

### 10.5. Proteção contra SQL Injection

As operações de persistência utilizam o Prisma ORM.

As consultas não são construídas através da concatenação
de entradas fornecidas pelos usuários.

### 10.6. Proteção contra XSS

Os dados apresentados na interface são inseridos
através da propriedade `textContent`.

Evidências contendo marcações HTML são apresentadas
como conteúdo textual.

O Helmet é utilizado para configurar cabeçalhos
de segurança, incluindo Content Security Policy.

### 10.7. Validação de entrada

- Validação de tipos.
- Validação de identificadores.
- Validação de opções permitidas.
- Limites de comprimento.
- Lista explícita de campos autorizados.
- Rejeição de campos não permitidos.
- Limite de 64 KB para o corpo JSON das requisições.

### 10.8. Rate Limiting

As rotas de autenticação possuem um limite local
de 15 tentativas por endereço IP em uma janela
de 10 minutos.

O controle é armazenado em memória e reiniciado
quando o processo da aplicação é encerrado.

### 10.9. Segurança das sessões

- Sessões persistidas no MySQL.
- Regeneração da sessão após login.
- Cookie HttpOnly.
- Cookie SameSite Strict.
- Expiração configurada para uma hora.
- Remoção da sessão no logout.
- Limpeza periódica de sessões expiradas.

O atributo Secure é condicionado ao ambiente de produção.

A configuração Docker atual utiliza HTTP local e não deve
ser considerada adequada para exposição pública.

### 10.10. Segurança da infraestrutura

- Banco de dados sem porta publicada no host.
- Usuário específico para a aplicação.
- Usuário separado para migrations.
- Princípio do menor privilégio para o usuário da API.
- Execução da API como usuário não root.
- Remoção das capabilities do container da API.
- Configuração no-new-privileges.
- Healthchecks para os serviços.
- Geração local de segredos.

### 10.11. Tratamento de erros e logs

A aplicação utiliza tratamento centralizado de erros.

Os logs de requisições não incluem corpos de requisição,
cookies ou URLs.

Erros internos são apresentados ao cliente através
de mensagens genéricas.

## 11. Validação e testes

### 11.1. Ambiente de desenvolvimento

A aplicação foi executada em ambiente Windows com WSL,
utilizando Docker Compose.

Foram realizadas as seguintes verificações:

- Instalação das dependências.
- Geração do Prisma Client.
- Validação do schema Prisma.
- Execução da migration inicial.
- Inicialização dos serviços Docker.
- Verificação dos healthchecks.
- Compilação TypeScript.
- Análise estática com ESLint.
- Formatação com Prettier.
- Testes automatizados.
- Testes manuais através do Bruno e do navegador.
- Auditoria de dependências.
- Reconstrução das imagens Docker.
- Testes de regressão dos mecanismos de segurança.

### 11.2. Testes automatizados

Os testes unitários estão localizados em:

`tests/security.test.ts`

| Teste                                               | Resultado |
| --------------------------------------------------- | --------- |
| Rejeição de campos não permitidos (Mass Assignment) | Aprovado  |
| Rejeição de opção inválida pelo validador           | Aprovado  |
| Rejeição de identificador inválido                  | Aprovado  |
| Preservação textual de evidências                   | Aprovado  |
| Validação de atualizações parciais                  | Aprovado  |

Resultado: 5 testes aprovados e nenhuma falha.

Os testes atuais verificam funções isoladas de validação.

Eles não substituem testes de integração, testes no navegador
ou uma avaliação completa dos mecanismos de segurança.

### 11.3. Testes manuais de segurança

Foram realizadas nove etapas de testes manuais
na versão inicial funcional da aplicação.

Após a revisão de legibilidade, a atualização das dependências
e a reconstrução das imagens Docker, foram realizados testes
de regressão dos mecanismos de segurança.

| Etapa | Mecanismo        | Teste inicial | Regressão |
| ----- | ---------------- | ------------- | --------- |
| 01    | Authentication   | Aprovado      | Aprovado  |
| 02    | RBAC             | Aprovado      | Aprovado  |
| 03    | IDOR             | Aprovado      | Aprovado  |
| 04    | CSRF             | Aprovado      | Aprovado  |
| 05    | SQL Injection    | Aprovado      | Aprovado  |
| 06    | XSS              | Aprovado      | Aprovado  |
| 07    | Input Validation | Aprovado      | Aprovado  |
| 08    | Rate Limiting    | Aprovado      | Aprovado  |
| 09    | Session Security | Aprovado      | Aprovado  |

Entre os comportamentos verificados estão:

- Autenticação com credenciais válidas.
- Rejeição de credenciais inválidas.
- Bloqueio de acesso a recursos protegidos sem autenticação.
- Restrição de operações conforme os papéis dos usuários.
- Bloqueio de acesso indevido a projetos de terceiros.
- Rejeição de requisições com tokens CSRF ausentes ou inválidos.
- Rejeição das tentativas de autenticação utilizando SQL Injection.
- Tratamento textual de conteúdos HTML utilizados nos testes de XSS.
- Rejeição de entradas inválidas.
- Bloqueio temporário após o limite de tentativas de autenticação.
- Restabelecimento do acesso após o período de bloqueio.
- Verificação dos atributos de segurança dos cookies.
- Bloqueio de acesso após o encerramento da sessão.
- Emissão de um novo identificador de sessão após novo login.

Os registros anteriormente armazenados no banco de dados
permaneceram disponíveis após a reconstrução da aplicação.

Os resultados referem-se aos cenários efetivamente
executados durante os testes.

A aprovação desses cenários não garante a ausência
de outras vulnerabilidades.

Testes funcionais adicionais e uma regressão completa
da interface não foram realizados nesta etapa final,
considerando o escopo acadêmico do projeto.

### 11.4. Verificações locais

Para preparar um ambiente de desenvolvimento local
com as dependências já definidas no lockfile:

```bash
npm ci --include=dev
```

Para gerar o Prisma Client, com o ambiente devidamente configurado:

```bash
npm run generate
```

Para verificar a tipagem:

```bash
npm run typecheck
```

Para executar o ESLint:

```bash
npm run lint
```

Para executar os testes automatizados:

```bash
npm test
```

Para compilar a aplicação:

```bash
npm run build
```

Para verificar a formatação do código-fonte:

```bash
npm run format:check
```

## 12. Auditoria de dependências

A análise de composição de software (SCA) foi realizada
através do npm audit.

Na auditoria realizada durante o desenvolvimento,
foram identificados cinco registros de vulnerabilidades
na árvore de dependências.

Foi realizada uma atualização não forçada das dependências
através do comando npm audit fix.

### 12.1. Resultados da auditoria

| Severidade | Antes da correção | Após a correção |
| ---------- | ----------------- | --------------- |
| Baixa      | 1                 | 0               |
| Moderada   | 0                 | 0               |
| Alta       | 3                 | 3               |
| Crítica    | 1                 | 0               |
| Total      | 5                 | 3               |

### 12.2. Dependências corrigidas

| Dependência | Versão anterior | Versão atual |
| ----------- | --------------- | ------------ |
| cross-spawn | 7.1.0           | 7.1.2        |
| minimatch   | 11.0.9          | 11.0.11      |

As atualizações foram registradas no arquivo package-lock.json.

Após as correções, foram realizadas verificações de tipagem,
análise estática, testes automatizados e compilação.

### 12.3. Riscos residuais

Os três registros restantes de severidade alta estão
relacionados à mesma vulnerabilidade na biblioteca effect,
presente na cadeia de dependências do Prisma:

```text
prisma
└── @prisma/config
    └── effect
```

A vulnerabilidade está associada à possibilidade de
negação de serviço por expressões regulares (ReDoS).

A auditoria também apresentou esses registros ao considerar
apenas as dependências de produção.

Durante a avaliação realizada, não foi identificada
uma atualização compatível imediata para solucionar
esses registros sem alterações potencialmente incompatíveis.

Optou-se por preservar a versão funcional do Prisma,
evitando atualizações forçadas ou substituições de
dependências sem validação de compatibilidade.

O risco residual foi mantido temporariamente,
considerando o ambiente local e acadêmico da aplicação.

A possibilidade de exploração no contexto específico
do VulnCase não foi determinada.

A correção definitiva permanece como uma atividade futura.

### 12.4. Reprodução da auditoria

Para analisar a árvore de dependências:

```bash
npm audit
```

Para analisar as dependências de produção:

```bash
npm audit --omit=dev
```

Os resultados do npm audit podem variar conforme
a atualização da base de avisos de segurança.

## 13. Limitações conhecidas

O VulnCase é um MVP acadêmico e não constitui uma solução
industrial de gerenciamento de vulnerabilidades.

Entre suas limitações estão:

- Cadastro aberto para demonstração.
- Ausência de autenticação multifator.
- Ausência de recuperação de senha.
- Ausência de verificação de propriedade do e-mail.
- Ausência de gerenciamento de convites.
- Ausência de remoção e alteração de papéis dos membros.
- Ausência de upload de evidências.
- Ausência de histórico completo de alterações.
- Ausência de deduplicação de achados.
- Ausência de exportação em PDF.
- Ausência de paginação.
- Referências OWASP, CWE e CVE como texto livre.
- Ausência de regras de transição entre status.
- Rate Limiting restrito a um processo.
- Execução local utilizando HTTP.
- Ausência do atributo Secure nos cookies do ambiente HTTP local.
- Cobertura automatizada limitada.
- Ausência de testes específicos de expiração de sessões.
- Ausência de testes específicos de reutilização de cookies invalidados.
- Ausência de uma regressão funcional completa após a refatoração.
- Existência de registros residuais de vulnerabilidades nas dependências.
- Ausência de pipeline de integração contínua.
- Ausência de avaliação formal com ferramentas SAST, DAST e IAST.

Os relatórios JSON podem conter informações sensíveis
e devem ser armazenados e compartilhados adequadamente.

A aplicação foi desenvolvida para execução em ambiente
controlado, não sendo recomendada sua exposição pública
sem uma avaliação adicional de segurança.

## 14. Melhorias futuras

- Corrigir as vulnerabilidades residuais das dependências.
- Ampliar a cobertura de testes automatizados.
- Implementar testes de integração da API.
- Implementar testes automatizados da interface.
- Avaliar as dívidas técnicas identificadas.
- Aprimorar o gerenciamento de sessões.
- Aprimorar o gerenciamento de membros.
- Implementar mecanismos de auditoria.
- Avaliar situações de concorrência.
- Aprimorar o tratamento de erros.
- Configurar HTTPS para ambientes de produção.
- Implementar pipeline de integração contínua.
- Avaliar ferramentas SAST, DAST e IAST.

As melhorias devem ser avaliadas considerando os objetivos
e as restrições do projeto acadêmico.

## 15. Gerência de configuração

O Git é utilizado para o controle de versões do projeto.

A versão inicial funcional foi registrada na branch main
através de um commit de referência.

A revisão de legibilidade foi desenvolvida na branch:

`refactor/code-readability`

As alterações foram organizadas em commits separados,
agrupados por responsabilidade:

1. Arquivos de configuração.
2. Infraestrutura Docker e scripts.
3. Banco de dados e Prisma.
4. Estrutura da API.
5. Mecanismos de segurança.
6. Autenticação.
7. Gerenciamento de projetos.
8. Gerenciamento de achados.
9. Frontend.
10. Testes automatizados.
11. Documentação.
12. Correção de dependências vulneráveis.

A revisão de legibilidade teve como objetivo melhorar
a organização e a compreensão do código-fonte,
sem introduzir novas funcionalidades.

Foram identificadas oportunidades de melhoria
para avaliação posterior.

Após a revisão, foram realizadas as seguintes atividades:

- Validação da tipagem TypeScript.
- Análise estática com ESLint.
- Execução dos testes automatizados.
- Compilação da aplicação.
- Auditoria e atualização de dependências.
- Backup preventivo do banco de dados.
- Reconstrução das imagens Docker.
- Verificação dos serviços e da persistência dos dados.
- Testes de regressão dos mecanismos de segurança.
- Atualização da documentação.

Os arquivos de dependências instaladas, segredos,
artefatos de compilação e código gerado pelo Prisma
não são versionados.

O arquivo package-lock.json é mantido no repositório
para auxiliar na reprodução das instalações.

---

Projeto desenvolvido para fins acadêmicos e educacionais.
