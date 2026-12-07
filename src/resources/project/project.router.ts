import { Router } from "express"

import { prisma } from "../../utils/prisma.js"
import {
  object,
  text,
  id,
  choice,
  HttpError,
} from "../../middlewares/security.js"

import { access } from "./project.service.js"

export const projectRouter = Router()

// Listagem dos projetos associados ao usuário autenticado
projectRouter.get("/", async (req, res) =>
  res.json(
    await prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: req.session.uid!,
          },
        },
      },
      include: {
        members: {
          where: {
            userId: req.session.uid!,
          },
          select: {
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ),
)

// Criação de um projeto
projectRouter.post("/", async (req, res) => {
  // Validação dos campos permitidos
  const body = object(req.body, ["name", "description"])

  res.status(201).json(
    await prisma.project.create({
      data: {
        name: text(body.name, 200),
        description: text(body.description, 10000, 0),

        // O criador do projeto recebe o papel de ADMIN
        members: {
          create: {
            userId: req.session.uid!,
            role: "ADMIN",
          },
        },
      },
    }),
  )
})

// Consulta de um projeto específico
projectRouter.get("/:id", async (req, res) => {
  const projectId = id(req.params.id)

  // Verificação de vínculo com o projeto
  await access(projectId, req.session.uid!)

  res.json(
    await prisma.project.findUnique({
      where: {
        id: projectId,
      },
    }),
  )
})

// Atualização de um projeto
projectRouter.patch("/:id", async (req, res) => {
  const projectId = id(req.params.id)

  // Apenas administradores podem atualizar o projeto
  await access(projectId, req.session.uid!, ["ADMIN"])

  const body = object(req.body, ["name", "description"])

  res.json(
    await prisma.project.update({
      where: {
        id: projectId,
      },
      data: {
        // Atualiza somente os campos informados
        ...(body.name !== undefined ? { name: text(body.name, 200) } : {}),

        ...(body.description !== undefined
          ? { description: text(body.description, 10000, 0) }
          : {}),
      },
    }),
  )
})

// Exclusão de um projeto
projectRouter.delete("/:id", async (req, res) => {
  const projectId = id(req.params.id)

  // Apenas administradores podem excluir o projeto
  await access(projectId, req.session.uid!, ["ADMIN"])

  await prisma.project.delete({
    where: {
      id: projectId,
    },
  })

  res.sendStatus(204)
})

// Listagem dos membros de um projeto
projectRouter.get("/:id/members", async (req, res) => {
  const projectId = id(req.params.id)

  // Verificação de vínculo com o projeto
  await access(projectId, req.session.uid!)

  res.json(
    await prisma.projectMember.findMany({
      where: {
        projectId,
      },
      select: {
        role: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
  )
})

// Adição de um membro ao projeto
projectRouter.post("/:id/members", async (req, res) => {
  const projectId = id(req.params.id)

  // Apenas administradores podem adicionar membros
  await access(projectId, req.session.uid!, ["ADMIN"])

  const body = object(req.body, ["email", "role"])

  // Localização do usuário pelo e-mail
  const user = await prisma.user.findUnique({
    where: {
      email: text(body.email, 254).toLowerCase(),
    },
  })

  if (!user) {
    throw new HttpError(404, "Usuário não encontrado")
  }

  // Associação do usuário ao projeto
  res.status(201).json(
    await prisma.projectMember.create({
      data: {
        projectId,
        userId: user.id,
        role: choice(body.role, ["ANALYST", "VIEWER"] as const),
      },
    }),
  )
})
