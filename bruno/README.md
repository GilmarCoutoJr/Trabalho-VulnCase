# VulnCase - Security Tests

## 1. Objetivo

Esta coleção Bruno reúne as requisições utilizadas durante os testes manuais de segurança da aplicação VulnCase.

Seu objetivo é facilitar a verificação dos mecanismos de segurança implementados na API e permitir a reprodução dos cenários de teste.

## 2. Organização dos testes

| Diretório | Objetivo |
| --- | --- |
| 01 - Authentication | Verificar os mecanismos de autenticação. |
| 02 - RBAC | Verificar o controle de acesso baseado em papéis. |
| 03 - IDOR | Verificar a proteção contra acesso indevido a recursos de outros projetos. |
| 04 - CSRF | Verificar a proteção contra requisições não autorizadas por meio de tokens CSRF. |
| 05 - SQL Injection | Verificar a resistência à injeção de comandos SQL. |
| 06 - XSS | Verificar o tratamento de entradas potencialmente maliciosas. |
| 07 - Input Validation | Verificar a validação dos dados recebidos pela API. |
| 08 - Rate Limiting | Verificar a limitação de tentativas de autenticação. |
| 09 - Session Security | Verificar o gerenciamento e encerramento das sessões. |

## 3. Pré-requisitos

- Bruno com suporte ao formato OpenCollection (YAML).
- Aplicação VulnCase em execução.
- Banco de dados inicializado.
- Usuários, projetos e achados cadastrados para os testes.

Por padrão, a aplicação está disponível em:

`http://localhost:3002`

As instruções de instalação e execução da aplicação estão disponíveis no README principal do VulnCase.

## 4. Configuração da coleção

Abra o diretório `bruno/` como uma coleção no Bruno.

O arquivo `environments/Local.example.yml` disponibiliza um modelo de configuração do ambiente de testes.

Em uma nova instalação, crie uma cópia desse arquivo chamada `Local.yml` e altere o campo `name` para `Local`.

Configure as variáveis necessárias e selecione o ambiente Local no Bruno.

### 4.1. Variáveis de ambiente

| Variável | Descrição | Preenchimento |
| --- | --- | --- |
| baseUrl | Endereço da aplicação | Manual |
| ownerEmail | E-mail do administrador | Manual |
| ownerPassword | Senha do administrador | Manual |
| ownerId | Identificador do administrador | Automático |
| analystEmail | E-mail do analista | Manual |
| analystPassword | Senha do analista | Manual |
| analystId | Identificador do analista | Automático |
| viewerEmail | E-mail do visualizador | Manual |
| viewerPassword | Senha do visualizador | Manual |
| projectId | Identificador do projeto principal | Manual |
| findingId | Identificador de um achado do projeto principal | Manual |
| foreignProjectId | Identificador do projeto externo | Manual |
| foreignFindingId | Identificador de um achado do projeto externo | Manual |
| sqlTestFindingId | Identificador do achado utilizado nos testes de SQL Injection | Manual |
| xssTestFindingId | Identificador do achado utilizado nos testes de XSS | Manual |
| csrfToken | Token CSRF da sessão atual | Automático |
| oldCsrfToken | Token CSRF anterior | Automático |

As senhas e os tokens CSRF devem ser tratados como variáveis secretas.

### 4.2. Preenchimento automático dos identificadores

As requisições de autenticação do administrador e do analista possuem scripts de pós-resposta que armazenam o identificador do usuário autenticado.

Quando a API retorna o código HTTP 200, o identificador é obtido do corpo da resposta e armazenado na variável correspondente.

Exemplo para o administrador:

```javascript
if (res.status === 200) {
    bru.setEnvVar("ownerId", res.body.id);
    await bru.runRequest("01 - Authentication/Get CSRF Token");
}
```

Exemplo para o analista:

```javascript
if (res.status === 200) {
    bru.setEnvVar("analystId", res.body.id);
    await bru.runRequest("01 - Authentication/Get CSRF Token");
}
```

É necessário realizar a autenticação de cada usuário antes de executar as requisições que dependem de seu identificador.

Os identificadores de projetos e achados continuam sendo preenchidos manualmente.

### 4.3. Gerenciamento do token CSRF

A requisição Get CSRF Token obtém o token CSRF da sessão atual e o armazena na variável `csrfToken`.

As requisições de autenticação e logout possuem scripts responsáveis por solicitar a atualização desse token após operações bem-sucedidas.

A coleção utiliza o cabeçalho `x-csrf-token` para enviar o token à API.

Durante os testes específicos de CSRF, esse cabeçalho pode ser removido ou substituído propositalmente para verificar o comportamento da aplicação.

## 5. Preparação dos dados

Para reproduzir os cenários de teste, é necessário:

1. Cadastrar três usuários de teste.
2. Criar um projeto principal.
3. Associar os três usuários ao projeto principal com os papéis ADMIN, ANALYST e VIEWER.
4. Criar um segundo projeto administrado pelo usuário visualizador, sem a participação do administrador do projeto principal.
5. Cadastrar os achados necessários em ambos os projetos.
6. Configurar os e-mails e as senhas dos usuários no ambiente do Bruno.
7. Preencher as variáveis com os identificadores dos projetos e achados.

Os identificadores podem ser obtidos pelas respostas da API.

Os identificadores dos achados específicos de SQL Injection e XSS podem ser preenchidos após sua criação durante os testes.

## 6. Execução dos testes

Recomenda-se executar as requisições individualmente, seguindo a ordem das categorias e observando os pré-requisitos de cada cenário.

Procedimento geral:

1. Selecionar o ambiente Local.
2. Executar a requisição Health Check.
3. Executar a requisição Get CSRF Token.
4. Realizar a autenticação com o usuário correspondente ao cenário.
5. Executar as requisições da categoria desejada.
6. Verificar os códigos HTTP e os conteúdos das respostas.
7. Realizar logout antes de alternar entre usuários.

### 6.1. Cuidados durante a execução

- Manter o gerenciamento de cookies habilitado no Bruno.
- Observar as instruções da pasta CSRF referentes ao cabeçalho herdado da coleção.
- Restaurar a configuração original do cabeçalho CSRF após os testes.
- Utilizar o navegador para complementar a verificação dos testes de XSS.
- Respeitar a janela de bloqueio de 10 minutos nos testes de Rate Limiting.
- Utilizar registros descartáveis nas requisições de exclusão.

A coleção foi desenvolvida para execução manual. Não se recomenda executar todas as requisições automaticamente e sem preparação prévia dos dados.

## 7. Principais códigos HTTP esperados

| Código | Significado |
| --- | --- |
| 200 | Requisição executada com sucesso. |
| 201 | Recurso criado com sucesso. |
| 204 | Operação concluída sem conteúdo de resposta. |
| 400 | Dados inválidos. |
| 401 | Autenticação necessária ou credenciais inválidas. |
| 403 | Permissão insuficiente ou token CSRF inválido. |
| 404 | Recurso não encontrado ou acesso ocultado por controle de autorização. |
| 409 | Conflito com um recurso existente. |
| 429 | Limite de tentativas excedido. |

O código esperado depende do cenário executado. Uma resposta de erro pode representar o funcionamento correto de um mecanismo de segurança.

## 8. Segurança e versionamento

O arquivo `environments/Local.yml` é ignorado pelo Git para evitar a publicação de configurações locais.

O arquivo `environments/Local.example.yml` pode ser versionado, pois não contém senhas válidas, tokens de sessão ou identificadores reais do banco de dados.

As entradas propositalmente inválidas utilizadas nos testes de segurança foram preservadas nas requisições.

Não devem ser publicados:

- Senhas reais.
- Tokens CSRF válidos.
- Cookies de sessão.
- Credenciais de acesso ao banco de dados.
- Arquivos de ambiente contendo informações sensíveis.

Esta coleção deve ser utilizada exclusivamente em ambientes de testes autorizados.

## 9. Histórico de validação e limitações

A coleção original foi utilizada durante os testes iniciais e os testes de regressão de segurança do VulnCase.

Para sua distribuição, os identificadores fixos de usuários foram substituídos por variáveis de ambiente.

As requisições de autenticação do administrador e do analista receberam scripts para o preenchimento automático dessas variáveis.

A versão parametrizada e os novos scripts foram revisados estaticamente, mas não foram submetidos a uma nova execução dos testes no Bruno.

Os resultados dos testes realizados, as limitações identificadas e as informações referentes à auditoria de segurança das dependências estão documentados no README principal do projeto.

## 10. Considerações finais

Esta coleção constitui um recurso auxiliar para a validação dos mecanismos de segurança implementados no VulnCase.

Sua utilização facilita a reprodução dos cenários de teste, a avaliação das respostas da API e a demonstração dos controles de segurança desenvolvidos no projeto acadêmico.

A aprovação dos cenários testados não representa uma garantia de ausência de vulnerabilidades na aplicação.