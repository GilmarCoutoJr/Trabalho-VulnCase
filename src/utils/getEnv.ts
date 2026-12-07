import { cleanEnv, str, port, url } from "envalid"
import dotenv from "dotenv"

// Carregamento das variáveis de ambiente
dotenv.config({ quiet: true })

// Validação das configurações da aplicação
export function getEnv() {
  return cleanEnv(process.env, {
    // Ambiente de execução
    NODE_ENV: str({
      choices: ["development", "test", "production"],
      default: "development",
    }),

    // Porta do servidor HTTP
    PORT: port({
      default: 3000,
    }),

    // URL de conexão com o banco de dados
    DATABASE_URL: url(),
  })
}
