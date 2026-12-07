"use strict"

// ==================================================
// Estado da aplicação
// ==================================================

const $ = (id) => document.getElementById(id)

let token = ""
let user = null
let project = null
let projects = []
let members = []
let findings = []
let editing = null

// ==================================================
// Funções auxiliares da interface
// ==================================================

// Criação de elementos com conteúdo textual
const el = (tag, value) => {
  const element = document.createElement(tag)

  element.textContent = value

  return element
}

// Criação de botões com eventos de clique
const button = (label, fn) => {
  const element = el("button", label)

  element.type = "button"
  element.addEventListener("click", () => run(fn))

  return element
}

// Execução de operações e apresentação de erros
async function run(fn) {
  $("message").textContent = ""

  try {
    await fn()
  } catch (error) {
    $("message").textContent = error.message
  }
}

// Conversão dos dados de um formulário em objeto
const formData = (form) => Object.fromEntries(new FormData(form))

// Associação de eventos aos formulários
function bind(id, fn) {
  $(id).addEventListener("submit", (event) => {
    event.preventDefault()

    run(() => fn(formData(event.target)))
  })
}

// ==================================================
// Comunicação com a API
// ==================================================

async function api(path, method = "GET", data) {
  const response = await fetch("/v1" + path, {
    method,

    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": token,
    },

    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  })

  // Respostas sem conteúdo
  if (response.status === 204) {
    return
  }

  const result = await response.json()

  if (!response.ok) {
    throw Error(result.error || "Falha na requisição")
  }

  return result
}

// ==================================================
// Autenticação e sessão
// ==================================================

// Obtenção do token CSRF
async function csrf() {
  token = (await api("/auth/csrf")).token
}

// Carregamento da interface autenticada
async function enter() {
  user = await api("/auth/me")

  $("auth").hidden = true
  $("workspace").hidden = false
  $("logout").hidden = false

  $("welcome").textContent = "Olá, " + user.name

  await refresh()
}

// ==================================================
// Projetos e indicadores
// ==================================================

// Atualização da lista de projetos e indicadores
async function refresh() {
  projects = await api("/projects")

  $("projects").replaceChildren(
    ...projects.map((item) => button(item.name, () => select(item))),
  )

  const dashboard = await api("/dashboard")

  const metrics = [
    [
      "Total",
      dashboard.severity.reduce((total, item) => total + item._count._all, 0),
    ],

    [
      "Críticos",
      dashboard.severity.find((item) => item.severity === "CRITICAL")?._count
        ._all || 0,
    ],

    [
      "Resolvidos",
      dashboard.status.find((item) => item.status === "RESOLVED")?._count
        ._all || 0,
    ],
  ]

  $("metrics").replaceChildren(
    ...metrics.map(([label, count]) => {
      const metric = el("div", "")

      metric.className = "metric"

      metric.append(el("span", label), el("strong", count))

      return metric
    }),
  )
}

// Seleção e carregamento de um projeto
async function select(selectedProject) {
  project = selectedProject

  const role = selectedProject.members[0].role

  members = await api("/projects/" + selectedProject.id + "/members")

  findings = await api("/projects/" + selectedProject.id + "/findings")

  // Atualização dos elementos da interface
  $("projectTitle").textContent = selectedProject.name
  $("projectPanel").hidden = false

  // Restrições visuais conforme o papel do usuário
  $("memberForm").hidden = role !== "ADMIN"
  $("findingForm").hidden = role === "VIEWER"

  $("projectActions").replaceChildren(el("p", selectedProject.description))

  // Operações administrativas
  if (role === "ADMIN") {
    $("projectActions").append(
      button("Editar projeto", async () => {
        const name = prompt("Nome", selectedProject.name)

        if (name === null) {
          return
        }

        const description = prompt("Descrição", selectedProject.description)

        if (description === null) {
          return
        }

        await api("/projects/" + selectedProject.id, "PATCH", {
          name,
          description,
        })

        await refresh()

        await select(projects.find((item) => item.id === selectedProject.id))
      }),

      button("Excluir projeto", async () => {
        if (!confirm("Excluir projeto e todos os achados?")) {
          return
        }

        await api("/projects/" + selectedProject.id, "DELETE")

        project = null

        $("projectPanel").hidden = true

        $("projectTitle").textContent = "Selecione um projeto"

        await refresh()
      }),
    )
  }

  // Preenchimento dos responsáveis disponíveis
  const responsibleSelect = $("findingForm").elements.responsibleId

  responsibleSelect.replaceChildren(
    ...members.map((member) => {
      const option = el("option", member.user.name)

      option.value = member.user.id

      return option
    }),
  )

  clear()
  render()
}

// ==================================================
// Gerenciamento de achados
// ==================================================

// Limpeza do formulário
function clear() {
  editing = null

  $("findingForm").reset()

  $("formTitle").textContent = "Novo achado"
}

// Renderização dos achados do projeto selecionado
function render() {
  const role = project.members[0].role

  // Filtragem por severidade
  const list = findings.filter(
    (finding) => !$("filter").value || finding.severity === $("filter").value,
  )

  $("findings").replaceChildren(
    ...list.map((finding) => {
      const article = el("article", "")

      // Os dados são inseridos como texto, não como HTML
      article.append(
        el("h3", finding.title),

        el("strong", finding.severity + " · " + finding.status),

        el("p", finding.description),

        el(
          "p",
          "Responsável: " +
            (members.find((member) => member.user.id === finding.responsibleId)
              ?.user.name || finding.responsibleId),
        ),

        el("p", "Correção: " + finding.remediation),

        el("p", finding.reference),
      )

      // Administradores e analistas podem editar
      if (role !== "VIEWER") {
        article.append(
          button("Editar", () => {
            editing = finding.id

            const fields = [
              "title",
              "description",
              "severity",
              "status",
              "responsibleId",
              "remediation",
              "reference",
            ]

            for (const field of fields) {
              $("findingForm").elements[field].value = finding[field]
            }

            $("formTitle").textContent = "Editar achado"

            $("findingForm").scrollIntoView()
          }),
        )
      }

      // Apenas administradores podem excluir
      if (role === "ADMIN") {
        article.append(
          button("Excluir", async () => {
            if (confirm("Excluir achado?")) {
              await api("/findings/" + finding.id, "DELETE")

              await refresh()
              await select(project)
            }
          }),
        )
      }

      return article
    }),
  )

  if (!list.length) {
    $("findings").append(el("p", "Nenhum achado."))
  }
}

// ==================================================
// Eventos dos formulários
// ==================================================

// Login
bind("login", async (data) => {
  token = (await api("/auth/login", "POST", data)).token

  await enter()
})

// Cadastro
bind("signup", async (data) => {
  await api("/auth/signup", "POST", data)

  $("signup").reset()

  $("message").textContent = "Conta criada. Faça login."
})

// Criação de projeto
bind("newProject", async (data) => {
  const createdProject = await api("/projects", "POST", data)

  $("newProject").reset()

  await refresh()

  await select(projects.find((item) => item.id === createdProject.id))
})

// Adição de membro
bind("memberForm", async (data) => {
  await api("/projects/" + project.id + "/members", "POST", data)

  $("memberForm").reset()

  await select(project)
})

// Criação ou atualização de achado
bind("findingForm", async (data) => {
  await api(
    editing ? "/findings/" + editing : "/projects/" + project.id + "/findings",

    editing ? "PATCH" : "POST",

    data,
  )

  await refresh()
  await select(project)
})

// ==================================================
// Eventos dos demais elementos
// ==================================================

// Limpeza do formulário de achados
$("cancel").onclick = clear

// Alteração do filtro de severidade
$("filter").onchange = () => {
  if (project) {
    render()
  }
}

// Encerramento da sessão
$("logout").onclick = () =>
  run(async () => {
    await api("/auth/logout", "POST")

    location.reload()
  })

// Exportação dos achados em formato JSON
$("report").onclick = () => {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          project: project.name,
          findings,
        },
        null,
        2,
      ),
    ],
    {
      type: "application/json",
    },
  )

  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")

  link.href = url
  link.download = "vulncase-report.json"

  link.click()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ==================================================
// Inicialização da aplicação
// ==================================================

run(async () => {
  await csrf()

  try {
    await enter()
  } catch (error) {
    if (error.message !== "Autenticação necessária") {
      throw error
    }
  }
})
