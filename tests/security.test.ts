import { test } from "node:test"
import assert from "node:assert/strict"

import { object, text, choice, id } from "../src/middlewares/security.js"

import { findingData } from "../src/resources/finding/finding.schema.js"

// ==================================================
// Validação de campos
// ==================================================

// Rejeição de campos não autorizados
test("rejeita mass assignment", () => {
  assert.throws(() =>
    object(
      {
        title: "x",
        projectId: "outro",
      },
      ["title"],
    ),
  )
})

// ==================================================
// Validação de valores e identificadores
// ==================================================

// Rejeição de opções inválidas
test("rejeita severidade inválida", () => {
  assert.throws(() => choice("URGENT", ["HIGH", "LOW"]))
})

// Rejeição de identificadores inválidos
test("rejeita ID inválido", () => {
  assert.throws(() => id("123"))
})

// ==================================================
// Preservação de evidências
// ==================================================

// Preservação de marcações HTML como conteúdo textual
test("preserva texto de evidência sem interpretar HTML", () => {
  assert.equal(text("<script>teste</script>", 100), "<script>teste</script>")
})

// ==================================================
// Atualização parcial de achados
// ==================================================

// Preservação dos campos omitidos na validação parcial
test("PATCH não altera campos omitidos", () => {
  assert.deepEqual(
    findingData(
      {
        status: "RESOLVED",
      },
      true,
    ),
    {
      status: "RESOLVED",
    },
  )
})
