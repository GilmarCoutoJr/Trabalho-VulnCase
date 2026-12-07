import { object,text,choice,id } from '../../middlewares/security.js';
export const severities=['CRITICAL','HIGH','MEDIUM','LOW','INFO'] as const;
export const statuses=['OPEN','IN_PROGRESS','IN_REVIEW','RESOLVED'] as const;
export function findingData(value:unknown,partial=false){const b=object(value,['title','description','severity','status','remediation','responsibleId','reference']);return {
 ...(partial&&b.title===undefined?{}:{title:text(b.title,200)}),
 ...(partial&&b.description===undefined?{}:{description:text(b.description,10000)}),
 ...(partial&&b.severity===undefined?{}:{severity:choice(b.severity,severities)}),
 ...(b.status===undefined?{}:{status:choice(b.status,statuses)}),
 ...(partial&&b.remediation===undefined?{}:{remediation:text(b.remediation,10000)}),
 ...(partial&&b.responsibleId===undefined?{}:{responsibleId:id(b.responsibleId)}),
 ...(b.reference===undefined?{}:{reference:text(b.reference,200,0)})};}
