import { prisma } from '../../utils/prisma.js';
import { HttpError } from '../../middlewares/security.js';
import type { Role } from '../../generated/prisma/enums.js';
export async function access(projectId:string,userId:string,roles:Role[]=['ADMIN','ANALYST','VIEWER']) { const member=await prisma.projectMember.findUnique({where:{projectId_userId:{projectId,userId}}}); if(!member) throw new HttpError(404,'Projeto não encontrado'); if(!roles.includes(member.role)) throw new HttpError(403,'Permissão insuficiente'); return member; }
