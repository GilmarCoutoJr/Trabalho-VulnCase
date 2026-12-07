import type { Request, Response } from "express"

import { id } from "../../middlewares/security.js"
import { access } from "../project/project.service.js"

import * as findingService from "./finding.service.js"

// Listagem dos achados de um projeto
export async function index(req: Request, res: Response) {
  const projectId = id(req.params.id)

  // Verificação de vínculo com o projeto
  await access(projectId, req.session.uid!)

  res.json(await findingService.getAllFindings(projectId))
}

// Criação de um achado
export async function create(req: Request, res: Response) {
  const projectId = id(req.params.id)

  // Apenas administradores e analistas podem criar achados
  await access(projectId, req.session.uid!, ["ADMIN", "ANALYST"])

  res.status(201).json(await findingService.createFinding(projectId, req.body))
}

// Consulta de um achado específico
export async function read(req: Request, res: Response) {
  res.json(
    await findingService.getFindingById(id(req.params.id), req.session.uid!),
  )
}

// Atualização de um achado
export async function update(req: Request, res: Response) {
  res.json(
    await findingService.updateFinding(
      id(req.params.id),
      req.session.uid!,
      req.body,
    ),
  )
}

// Exclusão de um achado
export async function remove(req: Request, res: Response) {
  await findingService.deleteFinding(id(req.params.id), req.session.uid!)

  res.sendStatus(204)
}
