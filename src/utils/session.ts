import session from "express-session"
import type { SessionData } from "express-session"

import { prisma } from "./prisma.js"

// Extensão dos dados de sessão utilizados pela aplicação
declare module "express-session" {
  interface SessionData {
    uid?: string
    csrf?: string
  }
}

// Armazenamento das sessões no banco de dados
export class DatabaseStore extends session.Store {
  // Recupera uma sessão existente e verifica sua validade
  get(sid: string, cb: (err: unknown, data?: SessionData | null) => void) {
    prisma.session
      .findUnique({
        where: {
          id: sid,
        },
      })
      .then((row) =>
        cb(
          null,
          row && row.expiresAt > new Date() ? JSON.parse(row.data) : null,
        ),
      )
      .catch(cb)
  }

  // Cria ou atualiza uma sessão
  set(sid: string, data: SessionData, cb?: (err?: unknown) => void) {
    const values = {
      data: JSON.stringify(data),
      expiresAt: new Date(data.cookie.expires || Date.now() + 3600000),
      userId: data.uid || null,
    }

    prisma.session
      .upsert({
        where: {
          id: sid,
        },
        create: {
          id: sid,
          ...values,
        },
        update: values,
      })
      .then(() => cb?.())
      .catch((error) => cb?.(error))
  }

  // Exclui uma sessão existente
  destroy(sid: string, cb?: (err?: unknown) => void) {
    prisma.session
      .deleteMany({
        where: {
          id: sid,
        },
      })
      .then(() => cb?.())
      .catch((error) => cb?.(error))
  }
}
