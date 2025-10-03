// Quick Start Script for InfoSecManager - Node.js version
// For experienced developers who want to get up and running fast

const fs = require("fs")
const crypto = require("crypto")

console.log("🚀 InfoSecManager Quick Start")
console.log("=============================\n")

// Check if we're in the right directory
if (!fs.existsSync("package.json")) {
  console.log("❌ Error: package.json not found. Run this script from the project root.")
  process.exit(1)
}

console.log("📦 Dependencies already available in v0 environment...")

// Setup environment
console.log("⚙️  Setting up environment...")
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
  console.log("✅ Environment configured")
} else {
  console.log("⚠️  Environment file exists, skipping...")
}

console.log("🌱 Initial data will be seeded on first run...")

console.log("\n🎉 Setup complete!")
console.log("\nApplication ready to run:")
console.log("Frontend: http://localhost:3000")
console.log("\nDefault login: admin@infosec.local / Admin123!")

console.log("\n✅ InfoSecManager is ready to use!")
