import { prisma } from '../../utils/prisma.js';
import { HttpError } from '../../middlewares/security.js';
import { access } from '../project/project.service.js';
import { findingData } from './finding.schema.js';
export const getAllFindings=(projectId:string)=>prisma.finding.findMany({where:{projectId},orderBy:{createdAt:'desc'}});
async function responsible(projectId:string,userId:string){if(!await prisma.projectMember.findUnique({where:{projectId_userId:{projectId,userId}}}))throw new HttpError(400,'Responsável deve pertencer ao projeto');}
export async function createFinding(projectId:string,value:unknown){const d=findingData(value);await responsible(projectId,d.responsibleId!);return prisma.finding.create({data:{projectId,title:d.title!,description:d.description!,severity:d.severity!,remediation:d.remediation!,responsibleId:d.responsibleId!,...(d.status?{status:d.status}:{}),...(d.reference!==undefined?{reference:d.reference}:{})}});}
export async function getFindingById(id:string,uid:string,write=false,remove=false){const f=await prisma.finding.findUnique({where:{id}});if(!f)throw new HttpError(404,'Achado não encontrado');await access(f.projectId,uid,remove?['ADMIN']:write?['ADMIN','ANALYST']:undefined);return f;}
export async function updateFinding(id:string,uid:string,value:unknown){const f=await getFindingById(id,uid,true);const d=findingData(value,true);if(d.responsibleId)await responsible(f.projectId,d.responsibleId);return prisma.finding.update({where:{id},data:d});}
export async function deleteFinding(id:string,uid:string){await getFindingById(id,uid,true,true);return prisma.finding.delete({where:{id}});}
