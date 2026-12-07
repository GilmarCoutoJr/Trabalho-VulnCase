import express from "express"
import type { Request, Response, NextFunction } from "express"
import helmet from "helmet"
import morgan from "morgan"
import session from "express-session"

import { getEnv } from "./utils/getEnv.js"
import { prisma } from "./utils/prisma.js"
import { DatabaseStore } from "./utils/session.js"
import { csrf, HttpError } from "./middlewares/security.js"
import router from "./router/v1router.js"

// Configurações da aplicação
const env = getEnv()
const secret = process.env.SESSION_SECRET

if (!secret || secret.length < 32) {
  throw new Error("SESSION_SECRET deve ter pelo menos 32 caracteres")
}

// Inicialização do Express
const app = express()

app.disable("x-powered-by")

// Cabeçalhos de segurança
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        upgradeInsecureRequests: null,
      },
    },
    ...(env.NODE_ENV === "production"
      ? {}
      : { strictTransportSecurity: false }),
  }),
)

// Registro das requisições
app.use(morgan(":method :status :response-time ms"))

// Processamento do corpo das requisições
app.use(express.json({ limit: "64kb" }))

// Verificação da disponibilidade da aplicação e do banco
app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`

    res.json({ status: "ok" })
  } catch {
    res.status(503).json({ status: "unavailable" })
  }
})

// Configuração dos middlewares e das rotas da API
app.use(
  "/v1",

  // Impede o armazenamento em cache das respostas
  (_req, res, next) => {
    res.set("Cache-Control", "no-store")
    next()
  },

  // Configuração das sessões de autenticação
  session({
    name: "vulncase.sid",
    secret,
    store: new DatabaseStore(),
    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000,
    },
  }),

  // Proteção contra CSRF
  csrf,

  // Roteador principal
  router,
)

// Tratamento de rotas inexistentes da API
app.use("/v1", (_req, res) => {
  res.status(404).json({
    error: "Rota não encontrada",
  })
})

// Disponibilização dos arquivos estáticos do frontend
app.use(express.static("frontend"))

// Tratamento centralizado de erros
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  // Erros definidos pela aplicação
  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: err.message,
    })

    return
  }

  const e = err as {
    code?: string
    status?: number
  }

  // Violação de restrição de unicidade
  if (e.code === "P2002") {
    res.status(409).json({
      error: "Registro já existente",
    })

    return
  }

  // Registro não encontrado
  if (e.code === "P2025") {
    res.status(404).json({
      error: "Registro não encontrado",
    })

    return
  }

  // Requisição inválida ou acima do limite permitido
  if (e.status === 400 || e.status === 413) {
    res.status(e.status).json({
      error: "Requisição inválida",
    })

    return
  }

  // Erros internos não previstos
  console.error("Erro interno", e.code || "unknown")

  res.status(500).json({
    error: "Erro interno",
  })
})

// Limpeza das sessões expiradas a cada 10 minutos
setInterval(() => {
  void prisma.session
    .deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    })
    .catch(() => console.error("Falha na limpeza de sessões"))
}, 600000).unref()

// Inicialização do servidor HTTP
app.listen(env.PORT, "0.0.0.0", () => {
  console.log(`VulnCase: ${env.PORT}`)
})
