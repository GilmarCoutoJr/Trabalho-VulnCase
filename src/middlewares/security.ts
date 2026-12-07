import type { Request, Response, NextFunction } from "express"
import { timingSafeEqual } from "node:crypto"

// Erros HTTP personalizados
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

// Validação de objetos e campos permitidos
export function object(
  value: unknown,
  keys: string[],
): Record<string, unknown> {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).some((key) => !keys.includes(key))
  ) {
    throw new HttpError(400, "Campos inválidos")
  }

  return value as Record<string, unknown>
}

// Validação e normalização de textos
export function text(value: unknown, max: number, min = 1): string {
  if (
    typeof value !== "string" ||
    value.trim().length < min ||
    value.length > max
  ) {
    throw new HttpError(400, "Texto inválido")
  }

  return value.trim()
}

// Validação de valores pertencentes a um conjunto de opções
export function choice<T extends string>(
  value: unknown,
  options: readonly T[],
): T {
  if (typeof value !== "string" || !options.includes(value as T)) {
    throw new HttpError(400, "Opção inválida")
  }

  return value as T
}

// Validação do formato dos identificadores UUID
export function id(value: unknown): string {
  const identifier = text(value, 36)

  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(identifier)) {
    throw new HttpError(400, "ID inválido")
  }

  return identifier
}

// Exigência de autenticação
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.session.uid) {
    throw new HttpError(401, "Autenticação necessária")
  }

  next()
}

// Proteção contra CSRF
export function csrf(req: Request, _res: Response, next: NextFunction) {
  // Métodos que exigem validação do token
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const sessionToken = Buffer.from(req.session.csrf || "")
    const requestToken = Buffer.from(req.get("x-csrf-token") || "")

    // Verifica a presença, o comprimento e o conteúdo dos tokens
    if (
      !sessionToken.length ||
      sessionToken.length !== requestToken.length ||
      !timingSafeEqual(sessionToken, requestToken)
    ) {
      throw new HttpError(403, "Token CSRF inválido")
    }
  }

  next()
}

// Armazenamento das tentativas de autenticação por IP
const attempts = new Map<
  string,
  {
    count: number
    until: number
  }
>()

// Limitação das tentativas de autenticação
export function limitAuth(req: Request, _res: Response, next: NextFunction) {
  const now = Date.now()

  // Remove os registros cujas janelas de tempo expiraram
  for (const [key, value] of attempts) {
    if (value.until <= now) {
      attempts.delete(key)
    }
  }

  // Identifica o endereço IP da requisição
  const key = req.ip || "unknown"
  let entry = attempts.get(key)

  // Inicializa o registro de tentativas
  if (!entry) {
    // Limita a quantidade de registros armazenados
    if (attempts.size >= 10000) {
      throw new HttpError(429, "Tente novamente mais tarde")
    }

    entry = {
      count: 0,
      until: now + 600000,
    }

    attempts.set(key, entry)
  }

  // Permite até 15 requisições dentro da janela de 10 minutos
  if (++entry.count > 15) {
    throw new HttpError(429, "Muitas tentativas")
  }

  next()
}
