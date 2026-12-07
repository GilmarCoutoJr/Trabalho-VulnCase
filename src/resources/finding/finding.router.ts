import { Router } from 'express';
import * as c from './finding.controller.js';
export const findingRouter=Router();
findingRouter.get('/:id',c.read);findingRouter.patch('/:id',c.update);findingRouter.delete('/:id',c.remove);
