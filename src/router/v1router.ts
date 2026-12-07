import { Router } from "express"

import { authRouter } from "../resources/auth/auth.router.js"
import { projectRouter } from "../resources/project/project.router.js"
import { findingRouter } from "../resources/finding/finding.router.js"
import * as findingController from "../resources/finding/finding.controller.js"

import { requireAuth } from "../middlewares/security.js"
import { prisma } from "../utils/prisma.js"

const router = Router()

// Rotas de autenticação
router.use("/auth", authRouter)

// Exige autenticação para as rotas seguintes
router.use(requireAuth)

// Gerenciamento de projetos
router.use("/projects", projectRouter)

// Achados associados aos projetos
router.get("/projects/:id/findings", findingController.index)
router.post("/projects/:id/findings", findingController.create)

// Gerenciamento individual dos achados
router.use("/findings", findingRouter)

// Indicadores do dashboard
router.get("/dashboard", async (req, res) => {
  // Restringe os resultados aos projetos do usuário autenticado
  const where = {
    project: {
      members: {
        some: {
          userId: req.session.uid!,
        },
      },
    },
  }

  // Agrupa os achados por severidade e status
  const [severity, status] = await Promise.all([
    prisma.finding.groupBy({
      by: ["severity"],
      where,
      _count: {
        _all: true,
      },
    }),

    prisma.finding.groupBy({
      by: ["status"],
      where,
      _count: {
        _all: true,
      },
    }),
  ])

  res.json({
    severity,
    status,
  })
})

export default router
