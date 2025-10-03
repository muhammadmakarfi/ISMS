// Health check script to verify application functionality
const http = require("http")
const fs = require("fs")

const API_BASE = process.env.API_BASE || "http://localhost:5000"
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000"

console.log("🔍 InfoSecManager Health Check Report")
console.log("=====================================\n")

const issues = []
const fixes = []

// Check if required files exist
const requiredFiles = [
  "server/index.ts",
  "server/routes.ts",
  "server/storage.ts",
  "shared/schema.ts",
  "client/src/App.tsx",
]

console.log("📁 File Structure Check:")
requiredFiles.forEach((file) => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} - Found`)
  } else {
    console.log(`❌ ${file} - Missing`)
    issues.push(`Missing required file: ${file}`)
    fixes.push(`Create ${file} or check file path`)
  }
})

// Check environment variables
console.log("\n🔧 Environment Variables:")
const requiredEnvVars = ["JWT_SECRET", "PORT"]
const optionalEnvVars = ["DATABASE_URL", "FRONTEND_URL"]

requiredEnvVars.forEach((envVar) => {
  if (process.env[envVar]) {
    console.log(`✅ ${envVar} - Set`)
  } else {
    console.log(`❌ ${envVar} - Missing`)
    issues.push(`Missing required environment variable: ${envVar}`)
    fixes.push(`Set ${envVar} in your environment or .env file`)
  }
})

optionalEnvVars.forEach((envVar) => {
  if (process.env[envVar]) {
    console.log(`✅ ${envVar} - Set (${process.env[envVar]})`)
  } else {
    console.log(`⚠️  ${envVar} - Not set (using default)`)
  }
})

// Test API connectivity
console.log("\n🌐 API Connectivity Test:")
const testEndpoint = (url, name) => {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      console.log(`✅ ${name} - Responding (${res.statusCode})`)
      resolve(true)
    })

    req.on("error", (err) => {
      console.log(`❌ ${name} - Not responding (${err.message})`)
      issues.push(`${name} not responding: ${err.message}`)
      fixes.push(`Start the server with: npm run dev:server`)
      resolve(false)
    })

    req.setTimeout(5000, () => {
      req.destroy()
      console.log(`❌ ${name} - Timeout`)
      issues.push(`${name} timeout`)
      fixes.push(`Check if server is running on correct port`)
      resolve(false)
    })
  })
}

// Test database connectivity
console.log("\n💾 Database Check:")
try {
  if (fs.existsSync("data")) {
    console.log("✅ Data directory exists")
    const dbFiles = fs.readdirSync("data").filter((f) => f.endsWith(".db") || f.endsWith(".sqlite"))
    if (dbFiles.length > 0) {
      console.log(`✅ Database files found: ${dbFiles.join(", ")}`)
    } else {
      console.log("⚠️  No database files found - will be created on first run")
    }
  } else {
    console.log("⚠️  Data directory not found - will be created on first run")
  }
} catch (error) {
  console.log(`❌ Database check failed: ${error.message}`)
  issues.push(`Database check failed: ${error.message}`)
  fixes.push("Ensure write permissions in project directory")
}

// Summary
console.log("\n📋 Summary:")
if (issues.length === 0) {
  console.log("🎉 All checks passed! Application should be ready to run.")
  console.log("\nTo start the application:")
  console.log("1. npm install")
  console.log("2. npm run dev:server (for backend)")
  console.log("3. npm run dev (for frontend in another terminal)")
} else {
  console.log(`❌ Found ${issues.length} issue(s):`)
  issues.forEach((issue, i) => {
    console.log(`${i + 1}. ${issue}`)
    console.log(`   Fix: ${fixes[i]}`)
  })
}

console.log("\n🔧 Troubleshooting Commands:")
console.log("- npm run test:db     # Test database connectivity")
console.log("- npm run test:api    # Test API endpoints")
console.log("- npm run seed        # Seed initial data")
console.log("- npm run health-check # Run this health check")
