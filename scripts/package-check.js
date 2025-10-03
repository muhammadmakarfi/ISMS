// Package Dependency Checker
// Verifies all required dependencies are properly installed

const fs = require("fs")
const path = require("path")
const { execSync } = require("child_process")

console.log("🔍 InfoSecManager Dependency Check")
console.log("===================================")

// Read package.json
const packagePath = path.join(process.cwd(), "package.json")
if (!fs.existsSync(packagePath)) {
  console.error("❌ package.json not found")
  process.exit(1)
}

const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"))
const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies }

console.log(`📦 Checking ${Object.keys(dependencies).length} dependencies...\n`)

// Critical dependencies for InfoSecManager
const criticalDeps = {
  next: "Next.js framework",
  react: "React library",
  express: "Backend server",
  jsonwebtoken: "Authentication",
  bcryptjs: "Password hashing",
  "drizzle-orm": "Database ORM",
  "@tanstack/react-query": "State management",
  zod: "Schema validation",
  tailwindcss: "Styling framework",
  typescript: "Type safety",
}

const issues = []
const warnings = []

// Check critical dependencies
console.log("🔑 Critical Dependencies:")
for (const [dep, description] of Object.entries(criticalDeps)) {
  try {
    const version = execSync(`npm list ${dep} --depth=0`, { encoding: "utf8", stdio: "pipe" })
    const match = version.match(new RegExp(`${dep}@([\\d\\.\\w-]+)`))
    if (match) {
      console.log(`  ✅ ${dep}@${match[1]} - ${description}`)
    } else {
      console.log(`  ⚠️  ${dep} - ${description} (version unclear)`)
      warnings.push(`${dep}: Version unclear`)
    }
  } catch (error) {
    console.log(`  ❌ ${dep} - ${description} (MISSING)`)
    issues.push(`${dep}: Required for ${description}`)
  }
}

// Check Node.js version
console.log("\n🟢 Runtime Environment:")
try {
  const nodeVersion = process.version
  const majorVersion = Number.parseInt(nodeVersion.slice(1).split(".")[0])

  if (majorVersion >= 18) {
    console.log(`  ✅ Node.js ${nodeVersion} (supported)`)
  } else {
    console.log(`  ❌ Node.js ${nodeVersion} (requires 18+)`)
    issues.push("Node.js: Version 18+ required")
  }
} catch (error) {
  console.log("  ❌ Node.js version check failed")
  issues.push("Node.js: Version check failed")
}

// Check npm version
try {
  const npmVersion = execSync("npm --version", { encoding: "utf8" }).trim()
  console.log(`  ✅ npm ${npmVersion}`)
} catch (error) {
  console.log("  ❌ npm not available")
  issues.push("npm: Package manager not available")
}

// Security dependencies check
console.log("\n🔒 Security Dependencies:")
const securityDeps = ["helmet", "cors", "express-rate-limit", "bcryptjs", "jsonwebtoken"]
securityDeps.forEach((dep) => {
  if (dependencies[dep]) {
    console.log(`  ✅ ${dep}`)
  } else {
    console.log(`  ⚠️  ${dep} (recommended for security)`)
    warnings.push(`${dep}: Recommended for enhanced security`)
  }
})

// Development tools check
console.log("\n🛠️  Development Tools:")
const devTools = ["typescript", "@types/node", "@types/react", "tailwindcss", "postcss"]
devTools.forEach((tool) => {
  if (dependencies[tool]) {
    console.log(`  ✅ ${tool}`)
  } else {
    console.log(`  ⚠️  ${tool} (development tool)`)
    warnings.push(`${tool}: Development tool missing`)
  }
})

// Summary
console.log("\n📊 Summary:")
console.log(`  Total dependencies: ${Object.keys(dependencies).length}`)
console.log(`  Critical issues: ${issues.length}`)
console.log(`  Warnings: ${warnings.length}`)

if (issues.length > 0) {
  console.log("\n❌ Critical Issues Found:")
  issues.forEach((issue) => console.log(`  • ${issue}`))
  console.log("\nRun: npm install")
  process.exit(1)
}

if (warnings.length > 0) {
  console.log("\n⚠️  Warnings:")
  warnings.forEach((warning) => console.log(`  • ${warning}`))
}

console.log("\n✅ Dependency check completed successfully!")
console.log("\nNext steps:")
console.log("  1. npm run health-check")
console.log("  2. npm run dev:full")
