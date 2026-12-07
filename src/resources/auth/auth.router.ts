import { Router } from "express"
import bcrypt from "bcryptjs"
import { randomBytes } from "node:crypto"

import { prisma } from "../../utils/prisma.js"
import {
  object,
  text,
  HttpError,
  limitAuth,
  requireAuth,
} from "../../middlewares/security.js"

export const authRouter = Router()

// Campos do usuário permitidos nas respostas
const safeUserFields = {
  id: true,
  name: true,
  email: true,
} as const

// Hash auxiliar para reduzir diferenças temporais na autenticação
const dummyHash = bcrypt.hashSync(randomBytes(32).toString("hex"), 12)

// Geração e recuperação do token CSRF
authRouter.get("/csrf", (req, res) => {
  req.session.csrf ||= randomBytes(32).toString("hex")

  res.json({
    token: req.session.csrf,
  })
})

// Cadastro de usuários
authRouter.post("/signup", limitAuth, async (req, res) => {
  // Validação dos campos permitidos
  const body = object(req.body, ["name", "email", "password"])

  // Validação e normalização do e-mail
  const email = text(body.email, 254).toLowerCase()

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, "Email inválido")
  }

  // Validação do nome
  const name = text(body.name, 100)

  // Validação da senha
  const password = body.password

  if (
    typeof password !== "string" ||
    password.length < 12 ||
    Buffer.byteLength(password) > 72
  ) {
    throw new HttpError(400, "Senha: mínimo 12 caracteres e máximo 72 bytes")
  }

  // Geração do hash da senha
  const passwordHash = await bcrypt.hash(password, 12)

  // Persistência do usuário
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  })

  res.status(201).json({
    message: "Cadastro realizado",
  })
})

// Autenticação de usuários
authRouter.post("/login", limitAuth, async (req, res) => {
  // Validação dos dados recebidos
  const body = object(req.body, ["email", "password"])
  const email = text(body.email, 254).toLowerCase()
  const password = body.password

  if (typeof password !== "string" || Buffer.byteLength(password) > 72) {
    throw new HttpError(401, "Credenciais inválidas")
  }

  // Consulta do usuário pelo e-mail
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  })

  // Verificação da senha com hash real ou auxiliar
  const validPassword = await bcrypt.compare(
    password,
    user?.passwordHash || dummyHash,
  )

  if (!user || !validPassword) {
    throw new HttpError(401, "Credenciais inválidas")
  }

  // Regeneração da sessão para prevenir Session Fixation
  await new Promise<void>((resolve, reject) =>
    req.session.regenerate((error) => (error ? reject(error) : resolve())),
  )

  // Associação do usuário à nova sessão
  req.session.uid = user.id

  // Renovação do token CSRF
  req.session.csrf = randomBytes(32).toString("hex")

  // Retorno dos dados permitidos do usuário
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    token: req.session.csrf,
  })
})

// Consulta dos dados do usuário autenticado
authRouter.get("/me", requireAuth, async (req, res) => {
  res.json(
    await prisma.user.findUniqueOrThrow({
      where: {
        id: req.session.uid!,
      },
      select: safeUserFields,
    }),
  )
})

// Encerramento da sessão
authRouter.post("/logout", requireAuth, async (req, res) => {
  // Exclusão da sessão armazenada
  await new Promise<void>((resolve, reject) =>
    req.session.destroy((error) => (error ? reject(error) : resolve())),
  )

  // Remoção do cookie de sessão
  res.clearCookie("vulncase.sid", {
    path: "/",
  })

  res.sendStatus(204)
})
