// InfoSecManager Installation Script - Node.js version
// This script automates the complete setup process

const fs = require("fs")
const path = require("path")
const crypto = require("crypto")

// Colors for console output
const colors = {
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  reset: "\x1b[0m",
}

function printStatus(message) {
  console.log(`${colors.blue}[INFO]${colors.reset} ${message}`)
}

function printSuccess(message) {
  console.log(`${colors.green}[SUCCESS]${colors.reset} ${message}`)
}

function printWarning(message) {
  console.log(`${colors.yellow}[WARNING]${colors.reset} ${message}`)
}

function printError(message) {
  console.log(`${colors.red}[ERROR]${colors.reset} ${message}`)
}

function checkNodeVersion() {
  printStatus("Checking Node.js installation...")
  const nodeVersion = process.version
  printSuccess(`Node.js found: ${nodeVersion}`)

  const majorVersion = Number.parseInt(nodeVersion.slice(1).split(".")[0])
  if (majorVersion < 18) {
    printError(`Node.js version 18+ required. Current: ${nodeVersion}`)
    process.exit(1)
  }
}

function setupEnvironment() {
  printStatus("Setting up environment configuration...")

  const envPath = ".env.local"
  if (!fs.existsSync(envPath)) {
    const jwtSecret = crypto.randomBytes(32).toString("hex")
    const envContent = `NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
JWT_SECRET=${jwtSecret}
JWT_EXPIRES_IN=24h
API_BASE=http://localhost:3001/api
REPL_ID=local-development
`

    fs.writeFileSync(envPath, envContent)
    printSuccess("Environment file created with secure defaults")
  } else {
    printWarning("Environment file already exists, skipping...")
  }
}

async function main() {
  console.log("\n🔐 InfoSecManager Installation Script")
  console.log("======================================\n")

  printStatus("Starting InfoSecManager installation...")

  checkNodeVersion()
  setupEnvironment()

  console.log("\n" + colors.green + "[SUCCESS]" + colors.reset + " Installation completed successfully!\n")
  console.log("🚀 Quick Start Commands:")
  console.log("  npm run dev         # Start development server")
  console.log("  npm run build       # Build for production")
  console.log("  npm run start       # Start production server\n")
  console.log("🌐 Access URLs:")
  console.log("  Application: http://localhost:3000\n")
  console.log("👤 Default Login:")
  console.log("  Email:    admin@infosec.local")
  console.log("  Password: Admin123!\n")
  printWarning("Remember to change default passwords in production!")
}

main().catch((error) => {
  printError(`Installation failed: ${error.message}`)
  process.exit(1)
})
