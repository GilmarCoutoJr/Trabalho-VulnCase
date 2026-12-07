import { prisma } from "../../utils/prisma.js"
import { HttpError } from "../../middlewares/security.js"
import { access } from "../project/project.service.js"

import { findingData } from "./finding.schema.js"

// Listagem dos achados de um projeto
export const getAllFindings = (projectId: string) =>
  prisma.finding.findMany({
    where: {
      projectId,
    },
    orderBy: {
      createdAt: "desc",
    },
  })

// Verificação de vínculo do responsável com o projeto
async function validateResponsible(projectId: string, userId: string) {
  if (
    !(await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
    }))
  ) {
    throw new HttpError(400, "Responsável deve pertencer ao projeto")
  }
}

// Criação de um achado
export async function createFinding(projectId: string, value: unknown) {
  // Validação dos dados recebidos
  const data = findingData(value)

  // O responsável deve pertencer ao projeto
  await validateResponsible(projectId, data.responsibleId!)

  return prisma.finding.create({
    data: {
      projectId,
      title: data.title!,
      description: data.description!,
      severity: data.severity!,
      remediation: data.remediation!,
      responsibleId: data.responsibleId!,

      // Campos opcionais
      ...(data.status ? { status: data.status } : {}),

      ...(data.reference !== undefined ? { reference: data.reference } : {}),
    },
  })
}

// Consulta de um achado e verificação de permissões
export async function getFindingById(
  id: string,
  uid: string,
  write = false,
  remove = false,
) {
  const finding = await prisma.finding.findUnique({
    where: {
      id,
    },
  })

  if (!finding) {
    throw new HttpError(404, "Achado não encontrado")
  }

  // Define as permissões necessárias conforme a operação
  await access(
    finding.projectId,
    uid,
    remove ? ["ADMIN"] : write ? ["ADMIN", "ANALYST"] : undefined,
  )

  return finding
}

// Atualização de um achado
export async function updateFinding(id: string, uid: string, value: unknown) {
  // Verificação de acesso para operações de escrita
  const finding = await getFindingById(id, uid, true)

  // Validação parcial dos dados recebidos
  const data = findingData(value, true)

  // Validação do responsável, caso tenha sido informado
  if (data.responsibleId) {
    await validateResponsible(finding.projectId, data.responsibleId)
  }

  return prisma.finding.update({
    where: {
      id,
    },
    data,
  })
}

// Exclusão de um achado
export async function deleteFinding(id: string, uid: string) {
  // Verificação de acesso administrativo
  await getFindingById(id, uid, true, true)

  return prisma.finding.delete({
    where: {
      id,
    },
  })
}
