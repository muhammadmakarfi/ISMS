// Setup verification script
import { readFileSync } from "fs"

console.log("[v0] InfoSec Manager Setup Check")
console.log("================================")

// Check package.json
try {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"))
  console.log("✅ Package.json found")
  console.log(`   Name: ${pkg.name}`)
  console.log(`   Version: ${pkg.version}`)
} catch (error) {
  console.log("❌ Package.json not found or invalid")
}

// Check environment variables
const requiredEnvVars = ["DATABASE_URL", "JWT_SECRET", "JWT_EXPIRES_IN", "FRONTEND_URL", "API_BASE"]

console.log("\n📋 Environment Variables:")
requiredEnvVars.forEach((envVar) => {
  if (process.env[envVar]) {
    console.log(`✅ ${envVar} is set`)
  } else {
    console.log(`❌ ${envVar} is missing`)
  }
})

// Check critical dependencies
const criticalDeps = ["@tanstack/react-query", "next", "react", "jsonwebtoken", "bcryptjs"]

console.log("\n📦 Critical Dependencies:")
try {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"))
  criticalDeps.forEach((dep) => {
    if (pkg.dependencies[dep]) {
      console.log(`✅ ${dep} v${pkg.dependencies[dep]}`)
    } else {
      console.log(`❌ ${dep} is missing`)
    }
  })
} catch (error) {
  console.log("❌ Could not check dependencies")
}

console.log("\n🚀 Ready to run: npm run dev")
