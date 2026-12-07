import "dotenv/config"
import { defineConfig } from "prisma/config"

export default defineConfig({
  // Localização do schema
  schema: "prisma/schema.prisma",

  // Diretório das migrações
  migrations: {
    path: "prisma/migrations",
  },

  // Configuração da conexão com o banco de dados
  datasource: {
    url: process.env["DATABASE_URL"],
  },
})
