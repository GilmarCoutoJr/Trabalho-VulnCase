FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci
COPY prisma ./prisma
COPY prisma.config.ts tsconfig.json ./
COPY src ./src
RUN DATABASE_URL=mysql://placeholder:placeholder@localhost:3306/placeholder npm run generate && npm run build
FROM build AS migration
USER node
CMD ["npm","run","migrate"]
FROM build AS production
RUN npm prune --omit=dev
COPY frontend ./frontend
USER node
EXPOSE 3333
CMD ["npm","run","start:prod"]
