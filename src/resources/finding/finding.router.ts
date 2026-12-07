import { Router } from "express"

import * as findingController from "./finding.controller.js"

export const findingRouter = Router()

// Consulta de um achado
findingRouter.get("/:id", findingController.read)

// Atualização de um achado
findingRouter.patch("/:id", findingController.update)

// Exclusão de um achado
findingRouter.delete("/:id", findingController.remove)
