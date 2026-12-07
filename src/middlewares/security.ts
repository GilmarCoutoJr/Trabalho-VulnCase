import type { Request, Response, NextFunction } from 'express';
import { timingSafeEqual } from 'node:crypto';
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export function object(value: unknown, keys: string[]) : Record<string,unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(k=>!keys.includes(k))) throw new HttpError(400,'Campos inválidos');
  return value as Record<string,unknown>;
}
export function text(value: unknown, max: number, min=1): string {
  if(typeof value !== 'string' || value.trim().length<min || value.length>max) throw new HttpError(400,'Texto inválido');
  return value.trim();
}
export function choice<T extends string>(value: unknown, options: readonly T[]): T {
  if(typeof value !== 'string' || !options.includes(value as T)) throw new HttpError(400,'Opção inválida'); return value as T;
}
export function id(value: unknown): string { const v=text(value,36); if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v)) throw new HttpError(400,'ID inválido'); return v; }
export function requireAuth(req: Request, _res: Response, next: NextFunction) { if(!req.session.uid) throw new HttpError(401,'Autenticação necessária'); next(); }
export function csrf(req: Request,_res: Response,next: NextFunction) {
  if(!['GET','HEAD','OPTIONS'].includes(req.method)) { const a=Buffer.from(req.session.csrf || ''); const b=Buffer.from(req.get('x-csrf-token') || ''); if(!a.length || a.length!==b.length || !timingSafeEqual(a,b)) throw new HttpError(403,'Token CSRF inválido'); } next();
}
const attempts=new Map<string,{count:number,until:number}>();
export function limitAuth(req: Request,_res: Response,next: NextFunction) { const now=Date.now(); for(const [k,v] of attempts) if(v.until<=now) attempts.delete(k); const key=req.ip || 'unknown'; let entry=attempts.get(key); if(!entry){ if(attempts.size>=10000) throw new HttpError(429,'Tente novamente mais tarde'); entry={count:0,until:now+600000}; attempts.set(key,entry); } if(++entry.count>15) throw new HttpError(429,'Muitas tentativas'); next(); }
