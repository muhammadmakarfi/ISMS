import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  mfaCode: z.string().optional(),
})

// Mock user data - replace with actual database
const mockUsers = [
  {
    id: "1",
    username: "admin",
    email: "admin@securecore.com",
    password: "admin123", // In real app, this would be hashed
    role: "admin",
    isActive: true,
  },
  {
    id: "2",
    username: "security",
    email: "security@securecore.com",
    password: "security123",
    role: "security_officer",
    isActive: true,
  },
  {
    id: "3",
    username: "staff",
    email: "staff@securecore.com",
    password: "staff123",
    role: "staff",
    isActive: true,
  },
]

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password, mfaCode } = loginSchema.parse(body)

    // Find user
    const user = mockUsers.find((u) => u.username === username)
    if (!user || !user.isActive) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 })
    }

    // Check password (in real app, use bcrypt)
    if (user.password !== password) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 })
    }

    // Generate mock token (in real app, use JWT)
    const token = `mock-token-${user.id}-${Date.now()}`

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
