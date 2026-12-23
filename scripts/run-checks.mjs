// Runs every lib/**/*.check.ts self-check (`pnpm check`). Stops on the first failure.
import { globSync } from "node:fs"
import { execFileSync } from "node:child_process"

for (const file of globSync("lib/**/*.check.ts")) {
    execFileSync(process.execPath, ["--import", "tsx", file], { stdio: "inherit" })
}
