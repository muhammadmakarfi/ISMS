// Database connectivity and schema testing
const fs = require("fs")
const path = require("path")

console.log("💾 Database Testing")
console.log("==================\n")

const checkDatabaseSetup = () => {
  console.log("🔍 Checking database setup...")

  // Check if data directory exists
  const dataDir = path.join(process.cwd(), "data")
  if (!fs.existsSync(dataDir)) {
    console.log("⚠️  Data directory does not exist - will be created on first run")
    try {
      fs.mkdirSync(dataDir, { recursive: true })
      console.log("✅ Created data directory")
    } catch (error) {
      console.log(`❌ Failed to create data directory: ${error.message}`)
      return false
    }
  } else {
    console.log("✅ Data directory exists")
  }

  // Check for database files
  try {
    const files = fs.readdirSync(dataDir)
    const dbFiles = files.filter((f) => f.endsWith(".db") || f.endsWith(".sqlite"))

    if (dbFiles.length > 0) {
      console.log(`✅ Found database files: ${dbFiles.join(", ")}`)
    } else {
      console.log("ℹ️  No database files found - will be created on first server start")
    }
  } catch (error) {
    console.log(`❌ Error reading data directory: ${error.message}`)
    return false
  }

  return true
}

const checkSchemaFiles = () => {
  console.log("\n📋 Checking schema files...")

  const schemaFile = path.join(process.cwd(), "shared", "schema.ts")
  if (fs.existsSync(schemaFile)) {
    console.log("✅ Schema file exists")
    try {
      const content = fs.readFileSync(schemaFile, "utf8")
      const tables = ["users", "assets", "risks", "incidents", "soaControls", "auditLogs"]

      tables.forEach((table) => {
        if (content.includes(table)) {
          console.log(`✅ ${table} schema found`)
        } else {
          console.log(`⚠️  ${table} schema not found`)
        }
      })
    } catch (error) {
      console.log(`❌ Error reading schema file: ${error.message}`)
    }
  } else {
    console.log("❌ Schema file not found")
    return false
  }

  return true
}

const checkStorageFile = () => {
  console.log("\n🗄️  Checking storage implementation...")

  const storageFile = path.join(process.cwd(), "server", "storage.ts")
  if (fs.existsSync(storageFile)) {
    console.log("✅ Storage file exists")
  } else {
    console.log("❌ Storage file not found")
    console.log("   This file should contain database operations")
    return false
  }

  return true
}

// Run all checks
const runDatabaseTests = () => {
  const checks = [checkDatabaseSetup(), checkSchemaFiles(), checkStorageFile()]

  const passed = checks.filter(Boolean).length
  const total = checks.length

  console.log(`\n📊 Database Test Results: ${passed}/${total} checks passed`)

  if (passed === total) {
    console.log("🎉 Database setup looks good!")
  } else {
    console.log("⚠️  Some database issues found. Check the output above.")
  }

  console.log("\n💡 Next steps:")
  console.log("1. Start the server: npm run dev:server")
  console.log("2. The database will be initialized automatically")
  console.log("3. Run: npm run seed (to add initial data)")
}

runDatabaseTests()
