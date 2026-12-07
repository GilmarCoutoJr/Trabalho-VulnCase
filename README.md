# VulnCase — MVP acadêmico

Derivado do TP-SmartNotes, commit d67c2bbe555c78412da007a73177a4a186183d06. Projeto independente, sem importar notas ou banco anterior. Mantém Express, TypeScript, Prisma, MySQL, Docker, Envalid, Helmet, Morgan, bcryptjs e express-session. A interface é HTML/CSS/JS nativo servido pelo Express (mesma origem, sem CORS); não exige React nem novas dependências. Validação estrita própria e limitação local de autenticação substituem Zod e express-rate-limit nesta versão. Sessões persistidas via Prisma, CSRF por token sincronizado. API preserva prefixo original `/v1`.

## Executar no WSL

Descompacte em `~/projetos` (não dentro do SmartNotes), entre em `VulnCase` e execute:

```bash
bash setup.sh
docker compose config --quiet
docker compose up --build -d
docker compose ps -a
docker compose logs migrate api
```

Abra http://localhost:3002. A migration deve terminar com código 0, API deve ficar healthy. O serviço usa HTTP local e cookie sem Secure; não exponha à rede. Para produção é necessário HTTPS, configuração de proxy confiável se aplicável, revisão de CSP/HSTS, limites distribuídos, backups e testes. Não altere senhas de um volume já inicializado sem rotacionar no MySQL. `docker compose down` para parar; não use `-v` se quiser manter dados. Não versione `.env`. O script gera senhas hexadecimais adequadas à URL do banco. Se a porta estiver ocupada, altere HOST_PORT.

## Demonstração

Crie conta com senha de 12 caracteres ou mais (máximo 72 bytes), entre, crie projeto, registre achado com título, descrição, severidade, status, responsável e correção. Edite o status, filtre severidade, veja os indicadores e exporte JSON. Para testar colaboração, crie segunda conta em janela privada e adicione o email ao projeto como ANALYST ou VIEWER. ADMIN cria e exclui projetos/achados e adiciona membros; ANALYST cria/edita achados; VIEWER lê. Não há remoção ou alteração de membros nesta versão. O responsável deve ser membro do projeto. A exportação é local e contém dados sensíveis: proteja o arquivo.

## Bruno

Base `http://localhost:3002/v1`. Ative cookie jar. GET `/auth/csrf`, copie `token` para header `X-CSRF-Token` em POST/PATCH/DELETE. POST `/auth/signup` com `{ "name":"Analista", "email":"analista@example.test", "password":"senha-de-teste-123" }`. POST `/auth/login` com email e senha; substitua token pelo retornado no login. GET `/auth/me`; POST `/projects` com `{ "name":"Laboratório", "description":"Ambiente autorizado" }`; GET `/projects`; GET `/projects/:id/members`; POST `/projects/:id/findings` com `{ "title":"SQL Injection", "description":"Consulta sem parametrização", "severity":"HIGH", "status":"OPEN", "responsibleId":"UUID retornado por members", "remediation":"Parametrizar consultas", "reference":"CWE-89" }` (substitua UUID). GET `/projects/:id/findings`; PATCH `/findings/:id` com `{ "status":"RESOLVED" }`; DELETE `/findings/:id`; GET `/dashboard`; POST `/auth/logout`. Projetos também têm GET/PATCH/DELETE `/projects/:id`; POST `/projects/:id/members` aceita email e role ANALYST ou VIEWER.

## Segurança e mudanças

- Note virou Finding, mantendo controller/service/router/schema e operações CRUD. Project, User, ProjectMember e Session foram adicionados. Migrations antigas substituídas por migration inicial independente.
- Hash bcrypt custo 12, regeneração de sessão no login, cookie HttpOnly/SameSite Strict, expiração de uma hora, logout no servidor, token CSRF inclusive no login. Limite de 15 tentativas por IP a cada 10 minutos (processo único; reinício zera). Cadastro aberto para demonstração local.
- Autorização por associação ao projeto e papel, inclusive nas consultas de dashboard. IDs não substituem autorização. Campos permitidos explicitamente e limites de tamanho. Prisma sem SQL concatenado. Interface usa textContent, não innerHTML. Erros genéricos e logs sem corpo, cookies ou URL.
- Banco sem porta publicada, usuário da API apenas DML, usuário separado para migration, root só inicialização. API executa como node, sem capabilities e com no-new-privileges. Healthcheck consulta banco. phpMyAdmin removido.
- Limitações: sem upload de evidências, auditoria de alterações, deduplicação, PDF, recuperação de senha, MFA, revogação de membros ou gestão de convites. Referência OWASP/CWE/CVE é texto livre. Status não impõe transições. Sem integração CI/IAST. Não é solução industrial.

## Validação

Neste ambiente não há Docker e o cache npm não contém todas as dependências originais. Não foi possível instalar, gerar Prisma, compilar TypeScript ou executar integração. A migration SQL foi escrita manualmente e precisa ser validada com MySQL. Sintaxe JS e shell verificadas. Lockfile original preservado com nome/versão ajustados. Não foi realizada auditoria atual de dependências.

No WSL, após build:

```bash
docker compose run --rm --no-deps migrate npm run typecheck
docker compose run --rm --no-deps -v "$PWD/tests:/app/tests:ro" migrate npm test
```

Teste manualmente: sem login => 401; sem token em POST => 403; campo extra ou severidade inválida => 400; usuário sem vínculo => 404; VIEWER tentando editar => 403; responsável de outro projeto => 400; logout invalida sessão; texto `<script>alert(1)</script>` aparece literalmente. Teste persistência após `docker compose restart api`. Execute SCA (`npm audit` após instalar dependências), SAST (Semgrep) e DAST (OWASP ZAP apenas contra localhost autorizado). Resultados ainda não obtidos. Antes de publicar, revise dependências, faça testes de concorrência, autorização e sessões, e configure TLS.
