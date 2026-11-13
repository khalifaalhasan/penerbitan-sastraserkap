#!/usr/bin/env node

import { spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { createServer } from "node:net"
import { createInterface } from "node:readline/promises"
import path from "node:path"
import process, { stdin, stdout } from "node:process"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const envPath = path.join(root, "apps", "api", ".env")
const envExamplePath = path.join(root, "apps", "api", ".env.example")
const prodComposePath = path.join(root, "docker-compose.prod.yml")
const composeFileArgs = existsSync(prodComposePath) ? ["-f", prodComposePath] : []
const composeEnvArgs = ["compose", ...composeFileArgs, "--env-file", envPath]
const healthUrl = "http://127.0.0.1:4000/health"

const command = process.argv[2]

function quoteForShell(value) {
  const text = String(value)
  return /[\s"]/u.test(text) ? `"${text.replaceAll('"', '\\"')}"` : text
}

function spawnCommand(commandName, args, options) {
  if (process.platform === "win32") {
    const line = [commandName, ...args].map(quoteForShell).join(" ")
    return spawnSync(line, { cwd: root, shell: true, ...options })
  }

  return spawnSync(commandName, args, { cwd: root, shell: false, ...options })
}

function run(commandName, args, options = {}) {
  const result = spawnCommand(commandName, args, { stdio: "inherit", ...options })

  if (result.error) {
    throw result.error
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

function runCapture(commandName, args) {
  return spawnCommand(commandName, args, { encoding: "utf8" })
}

function hasCommand(commandName, args) {
  const result = runCapture(commandName, args)
  return result.status === 0
}

function ensureEnv() {
  if (!existsSync(envPath)) {
    if (!existsSync(envExamplePath)) {
      fail("apps/api/.env.example tidak ditemukan.")
    }

    writeFileSync(envPath, readFileSync(envExamplePath, "utf8"))
    console.log("[env] apps/api/.env dibuat dari .env.example")
  }

  const original = readFileSync(envPath, "utf8")
  const lines = original.split(/\r?\n/)
  let changed = false

  const defaults = {
    POSTGRES_USER: "serkap",
    POSTGRES_PASSWORD: "serkap",
    POSTGRES_DB: "serkap",
    MAIL_QUEUE_ENABLED: "true"
  }

  for (const [key, value] of Object.entries(defaults)) {
    if (!getEnvValue(lines, key)) {
      lines.push(`${key}=${value}`)
      changed = true
    }
  }

  const secret = getEnvValue(lines, "BETTER_AUTH_SECRET")
  const isPlaceholder =
    !secret ||
    secret.length < 16 ||
    secret.includes("change-me") ||
    secret.includes("dev-only-secret")

  if (isPlaceholder) {
    setEnvValue(lines, "BETTER_AUTH_SECRET", randomBytes(48).toString("base64url"))
    changed = true
    console.log("[env] BETTER_AUTH_SECRET acak dibuat otomatis")
  }

  if (changed) {
    writeFileSync(envPath, `${lines.join("\n").replace(/\n+$/, "")}\n`)
  }
}

function getEnvValue(lines, key) {
  const prefix = `${key}=`
  const line = lines.find((item) => item.trimStart().startsWith(prefix))
  return line ? line.slice(line.indexOf(prefix) + prefix.length).trim() : ""
}

function setEnvValue(lines, key, value) {
  const prefix = `${key}=`
  const index = lines.findIndex((item) => item.trimStart().startsWith(prefix))

  if (index >= 0) {
    lines[index] = `${key}=${value}`
  } else {
    lines.push(`${key}=${value}`)
  }
}

function requireDocker() {
  if (!hasCommand("docker", ["--version"])) {
    fail(
      [
        "Docker belum tersedia.",
        "Windows: install Docker Desktop dengan backend WSL2, lalu buka terminal baru.",
        "Linux: install Docker Engine + Compose plugin.",
        "Setelah itu ulangi: corepack pnpm stack:up"
      ].join("\n")
    )
  }

  if (!hasCommand("docker", ["compose", "version"])) {
    fail("Docker Compose v2 tidak tersedia. Pastikan plugin `docker compose` aktif.")
  }
}

function compose(args) {
  run("docker", [...composeEnvArgs, ...args])
}

function portStatus(port) {
  return new Promise((resolve) => {
    const server = createServer()

    server.once("error", () => resolve(false))
    server.once("listening", () => {
      server.close(() => resolve(true))
    })

    server.listen(port, "127.0.0.1")
  })
}

async function waitForHealth(timeoutSeconds = 120) {
  const startedAt = Date.now()
  let lastStatus = "belum ada respons"

  while (Date.now() - startedAt < timeoutSeconds * 1000) {
    try {
      const response = await fetch(healthUrl, {
        signal: AbortSignal.timeout(3000)
      })
      const body = await response.json()
      lastStatus = `${response.status} ${body.status ?? "unknown"}`

      if (response.ok && body.status === "ok") {
        return body
      }
    } catch {
      lastStatus = "belum ada respons"
    }

    await new Promise((resolve) => setTimeout(resolve, 3000))
  }

  fail(
    [
      `Health check timeout (${lastStatus}).`,
      "Lihat log: corepack pnpm stack:logs",
      "Penyebab umum: Postgres/Redis/MinIO belum siap atau secret/env salah."
    ].join("\n")
  )
}

function printInfo() {
  console.log(
    [
      "",
      "Serkap backend siap.",
      "  Web       http://localhost:3000",
      "  API       http://localhost:4000",
      "  Health    http://localhost:4000/health",
      "  Swagger   http://localhost:4000/api/docs",
      "  Mailpit   http://localhost:8025",
      "  MinIO     http://localhost:9001",
      "",
      "Akun seed:",
      "  Admin     admin@serkap.local / Admin123!",
      "  User      penulis@serkap.local / Penulis123!",
      "",
      "Postman: corepack pnpm stack:postman",
      "Log API: corepack pnpm stack:logs"
    ].join("\n")
  )
}

async function confirm(message) {
  if (!stdin.isTTY) {
    fail("Konfirmasi diperlukan. Jalankan ulang dengan flag --yes untuk mode non-interaktif.")
  }

  const readline = createInterface({ input: stdin, output: stdout })
  const answer = (await readline.question(`${message} [y/N] `)).trim().toLowerCase()
  readline.close()

  if (answer !== "y" && answer !== "yes") {
    console.log("Dibatalkan.")
    process.exit(0)
  }
}

function fail(message) {
  console.error(`\n[error] ${message}\n`)
  process.exit(1)
}

async function doctor() {
  const checks = []
  const nodeMajor = Number(process.versions.node.split(".")[0])

  checks.push(["Node.js >= 20.19", nodeMajor > 20 || (nodeMajor === 20 && Number(process.versions.node.split(".")[1]) >= 19)])
  checks.push(["pnpm", hasCommand("corepack", ["pnpm", "--version"])])
  checks.push(["Docker", hasCommand("docker", ["--version"])])
  checks.push(["Docker Compose", hasCommand("docker", ["compose", "version"])])
  checks.push(["apps/api/.env", existsSync(envPath)])

  for (const [name, ok] of checks) {
    console.log(`${ok ? "OK  " : "FAIL"}  ${name}`)
  }

  const ports = [3000, 4000, 5432, 6379, 9000, 9001, 1025, 8025]

  for (const port of ports) {
    const free = await portStatus(port)
    console.log(`${free ? "FREE" : "BUSY"}  port ${port}`)
  }

  if (checks.some(([, ok]) => !ok)) {
    console.log("\nAda prasyarat yang belum terpenuhi. Lihat docs/runbook.md.")
    process.exit(1)
  }

  console.log("\nPrasyarat dasar terpenuhi.")
}

async function main() {
  switch (command) {
    case "up": {
      ensureEnv()
      requireDocker()
      compose(["up", "-d", "--build"])
      const health = await waitForHealth()
      printInfo()
      console.log(`\nHealth: ${health.status}`)
      break
    }

    case "down": {
      requireDocker()
      compose(["down", "--remove-orphans"])
      break
    }

    case "reset": {
      requireDocker()
      if (!process.argv.includes("--yes")) {
        await confirm("Hapus semua container DAN volume (database, Redis, MinIO)?")
      }
      compose(["down", "-v", "--remove-orphans"])
      ensureEnv()
      compose(["up", "-d", "--build"])
      await waitForHealth()
      printInfo()
      break
    }

    case "logs": {
      requireDocker()
      const service = process.argv[3] ?? "api"
      compose(["logs", "-f", "--tail=200", service])
      break
    }

    case "health": {
      try {
        const response = await fetch(healthUrl, {
          signal: AbortSignal.timeout(5000)
        })
        const body = await response.json()
        console.log(JSON.stringify(body, null, 2))
        process.exit(response.ok && body.status === "ok" ? 0 : 1)
      } catch (error) {
        fail(`API tidak merespons di ${healthUrl}: ${error.message}`)
      }
      break
    }

    case "doctor": {
      await doctor()
      break
    }

    case "seed": {
      requireDocker()
      compose(["exec", "-T", "api", "node", "dist/seed.js"])
      break
    }

    case "postman": {
      try {
        const response = await fetch(healthUrl, {
          signal: AbortSignal.timeout(3000)
        })
        if (!response.ok) {
          fail("API belum sehat. Jalankan `corepack pnpm stack:up` lebih dulu.")
        }
      } catch {
        fail("API belum hidup di http://localhost:4000. Jalankan `corepack pnpm stack:up`.")
      }

      run("corepack", [
        "pnpm",
        "exec",
        "newman",
        "run",
        "postman/Serkap-API.postman_collection.json",
        "--delay-request",
        "4000",
        "--reporters",
        "cli"
      ])
      break
    }

    default:
      console.log(
        [
          "Usage: node scripts/stack.mjs <command>",
          "",
          "  up        build + start stack, tunggu health",
          "  down      stop containers (volume tetap)",
          "  reset     hapus container + volume, start ulang",
          "  logs [s]  tail log service (default api)",
          "  health    cek /health",
          "  doctor    cek Node/pnpm/Docker/env/port",
          "  seed      jalankan seed di container API",
          "  postman   jalankan Newman (delay 4s)"
        ].join("\n")
      )
      process.exit(command ? 1 : 0)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
