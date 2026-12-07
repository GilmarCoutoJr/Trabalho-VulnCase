import { prisma } from "../../utils/prisma.js"
import { HttpError } from "../../middlewares/security.js"

import type { Role } from "../../generated/prisma/enums.js"

// Verificação de vínculo e permissões do usuário no projeto
export async function access(
  projectId: string,
  userId: string,
  roles: Role[] = ["ADMIN", "ANALYST", "VIEWER"],
) {
  // Consulta do vínculo entre o projeto e o usuário
  const member = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
  })

  // Impede o acesso de usuários externos ao projeto
  if (!member) {
    throw new HttpError(404, "Projeto não encontrado")
  }

  // Verifica se o papel do membro permite a operação
  if (!roles.includes(member.role)) {
    throw new HttpError(403, "Permissão insuficiente")
  }

  return member
}
