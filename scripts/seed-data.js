// Data seeding script for initial setup
console.log("🌱 Seeding InfoSecManager Database")
console.log("==================================\n")

const seedData = {
  users: [
    {
      username: "admin",
      email: "admin@infosec.local",
      password: "admin123", // Will be hashed by the system
      role: "admin",
    },
    {
      username: "security_officer",
      email: "security@infosec.local",
      password: "security123",
      role: "security_officer",
    },
    {
      username: "staff_user",
      email: "staff@infosec.local",
      password: "staff123",
      role: "staff",
    },
  ],
  assets: [
    {
      name: "Web Server",
      type: "server",
      owner: "IT Department",
      classification: "internal",
      ipAddress: "192.168.1.100",
      operatingSystem: "Ubuntu 22.04",
      location: "Data Center A",
      confidentialityImpact: "medium",
      integrityImpact: "high",
      availabilityImpact: "high",
    },
    {
      name: "Employee Database",
      type: "database",
      owner: "HR Department",
      classification: "confidential",
      confidentialityImpact: "high",
      integrityImpact: "high",
      availabilityImpact: "medium",
    },
  ],
  risks: [
    {
      title: "Unauthorized Access to Web Server",
      description: "Risk of unauthorized access due to weak authentication",
      category: "security",
      likelihood: "medium",
      impact: "high",
      riskLevel: "high",
      status: "open",
      owner: "Security Team",
    },
  ],
}

console.log("📝 Sample data prepared:")
console.log(`- ${seedData.users.length} users`)
console.log(`- ${seedData.assets.length} assets`)
console.log(`- ${seedData.risks.length} risks`)

console.log("\n🚀 To seed this data:")
console.log("1. Start the server: npm run dev:server")
console.log("2. The server will automatically seed initial data on first run")
console.log("3. Or use the API endpoints to create data manually")

console.log("\n🔐 Default login credentials:")
seedData.users.forEach((user) => {
  console.log(`- ${user.role}: ${user.username} / ${user.password}`)
})

console.log("\n⚠️  Remember to change default passwords in production!")
