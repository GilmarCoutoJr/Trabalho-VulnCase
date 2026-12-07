# Estágio de construção da aplicação
FROM node:24-bookworm-slim AS build

WORKDIR /app

# Instalação das dependências do sistema
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        openssl \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Instalação das dependências do Node.js
COPY package*.json ./
RUN npm ci

# Cópia dos arquivos necessários para a compilação
COPY prisma ./prisma
COPY prisma.config.ts tsconfig.json ./
COPY src ./src

# Geração do Prisma Client e compilação do TypeScript
RUN DATABASE_URL=mysql://placeholder:placeholder@localhost:3306/placeholder \
    npm run generate \
    && npm run build


# Estágio de migração do banco de dados
FROM build AS migration

USER node

CMD ["npm", "run", "migrate"]


# Estágio de execução da aplicação
FROM build AS production

# Remoção das dependências de desenvolvimento
RUN npm prune --omit=dev

# Inclusão dos arquivos do frontend
COPY frontend ./frontend

# Execução com usuário sem privilégios administrativos
USER node

EXPOSE 3333

CMD ["npm", "run", "start:prod"]
