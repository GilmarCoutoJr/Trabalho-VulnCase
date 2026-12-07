import { cleanEnv, str, port, url } from "envalid";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

export function getEnv() {
    return cleanEnv(process.env, {
        NODE_ENV: str({
            choices: ["development", "test", "production"],
            default: "development",
        }),
        PORT: port({ default: 3000 }),
        DATABASE_URL: url(),
    });
}