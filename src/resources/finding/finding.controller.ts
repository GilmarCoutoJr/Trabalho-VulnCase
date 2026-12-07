import type { Request,Response } from 'express';
import { id } from '../../middlewares/security.js';
import { access } from '../project/project.service.js';
import * as service from './finding.service.js';
export async function index(req:Request,res:Response){const p=id(req.params.id);await access(p,req.session.uid!);res.json(await service.getAllFindings(p));}
export async function create(req:Request,res:Response){const p=id(req.params.id);await access(p,req.session.uid!,['ADMIN','ANALYST']);res.status(201).json(await service.createFinding(p,req.body));}
export async function read(req:Request,res:Response){res.json(await service.getFindingById(id(req.params.id),req.session.uid!));}
export async function update(req:Request,res:Response){res.json(await service.updateFinding(id(req.params.id),req.session.uid!,req.body));}
export async function remove(req:Request,res:Response){await service.deleteFinding(id(req.params.id),req.session.uid!);res.sendStatus(204);}
