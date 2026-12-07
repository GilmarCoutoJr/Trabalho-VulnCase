import { PrismaMariaDb } from "@prisma/adapter-mariadb"

import { PrismaClient } from "../generated/prisma/client.js"
import { getEnv } from "./getEnv.js"

// Configuração do adaptador de conexão com o banco
const adapter = new PrismaMariaDb(getEnv().DATABASE_URL)

// Instância compartilhada do Prisma Client
export const prisma = new PrismaClient({
  adapter,
})
