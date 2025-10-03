// API endpoint testing script
const http = require("http")

const API_BASE = process.env.API_BASE || "http://localhost:5000"

console.log("🧪 API Endpoint Testing")
console.log("=======================\n")

const testEndpoints = [
  { method: "GET", path: "/api/dashboard/metrics", auth: true },
  { method: "POST", path: "/api/auth/login", auth: false, body: { username: "admin", password: "admin123" } },
  { method: "GET", path: "/api/assets", auth: true },
  { method: "GET", path: "/api/risks", auth: true },
  { method: "GET", path: "/api/incidents", auth: true },
  { method: "GET", path: "/api/users", auth: true },
  { method: "GET", path: "/api/audit-logs", auth: true },
]

let authToken = null

const makeRequest = (method, path, body = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE)
    const options = {
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    }

    const req = http.request(url, options, (res) => {
      let data = ""
      res.on("data", (chunk) => (data += chunk))
      res.on("end", () => {
        try {
          const parsed = data ? JSON.parse(data) : {}
          resolve({ status: res.statusCode, data: parsed, headers: res.headers })
        } catch (e) {
          resolve({ status: res.statusCode, data: data, headers: res.headers })
        }
      })
    })

    req.on("error", reject)

    if (body) {
      req.write(JSON.stringify(body))
    }

    req.end()
  })
}

const runTests = async () => {
  console.log("Testing API endpoints...\n")

  // First, try to login to get auth token
  try {
    console.log("🔐 Testing authentication...")
    const loginResult = await makeRequest("POST", "/api/auth/login", {
      username: "admin",
      password: "admin123",
    })

    if (loginResult.status === 200 && loginResult.data.token) {
      authToken = loginResult.data.token
      console.log("✅ Login successful - Got auth token")
    } else {
      console.log(`❌ Login failed - Status: ${loginResult.status}`)
      console.log("   This might be expected if no admin user exists yet")
    }
  } catch (error) {
    console.log(`❌ Login request failed: ${error.message}`)
  }

  console.log("\n📡 Testing other endpoints...")

  for (const endpoint of testEndpoints) {
    try {
      const headers = endpoint.auth && authToken ? { Authorization: `Bearer ${authToken}` } : {}

      const result = await makeRequest(endpoint.method, endpoint.path, endpoint.body, headers)

      const statusEmoji = result.status < 300 ? "✅" : result.status < 500 ? "⚠️" : "❌"

      console.log(`${statusEmoji} ${endpoint.method} ${endpoint.path} - ${result.status}`)

      if (result.status >= 500) {
        console.log(`   Error: ${result.data.message || "Internal server error"}`)
      } else if (result.status === 401 && endpoint.auth) {
        console.log("   Unauthorized - This is expected without valid auth")
      }
    } catch (error) {
      console.log(`❌ ${endpoint.method} ${endpoint.path} - Connection failed`)
      console.log(`   Error: ${error.message}`)
    }
  }

  console.log("\n📋 Test Summary:")
  console.log("If you see connection failures, make sure the server is running:")
  console.log("  npm run dev:server")
  console.log("\nIf you see 401 errors, that's normal without seeded data.")
  console.log("Run: npm run seed")
}

runTests().catch(console.error)
