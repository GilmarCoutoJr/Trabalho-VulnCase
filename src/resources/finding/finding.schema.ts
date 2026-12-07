import { object, text, choice, id } from "../../middlewares/security.js"

// Severidades permitidas para os achados
export const severities = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"] as const

// Status permitidos para os achados
export const statuses = [
  "OPEN",
  "IN_PROGRESS",
  "IN_REVIEW",
  "RESOLVED",
] as const

// Validação dos dados de criação e atualização dos achados
export function findingData(value: unknown, partial = false) {
  // Validação dos campos permitidos
  const body = object(value, [
    "title",
    "description",
    "severity",
    "status",
    "remediation",
    "responsibleId",
    "reference",
  ])

  // Campos omitidos em atualizações parciais são preservados
  return {
    ...(partial && body.title === undefined
      ? {}
      : { title: text(body.title, 200) }),

    ...(partial && body.description === undefined
      ? {}
      : { description: text(body.description, 10000) }),

    ...(partial && body.severity === undefined
      ? {}
      : { severity: choice(body.severity, severities) }),

    ...(body.status === undefined
      ? {}
      : { status: choice(body.status, statuses) }),

    ...(partial && body.remediation === undefined
      ? {}
      : { remediation: text(body.remediation, 10000) }),

    ...(partial && body.responsibleId === undefined
      ? {}
      : { responsibleId: id(body.responsibleId) }),

    ...(body.reference === undefined
      ? {}
      : { reference: text(body.reference, 200, 0) }),
  }
}
