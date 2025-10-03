import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["admin", "security_officer", "staff", "auditor"]).default("staff"),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, email, password, role } = registerSchema.parse(body)

    // Mock user creation - replace with actual database
    const newUser = {
      id: `user-${Date.now()}`,
      username,
      email,
      role,
      isActive: true,
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json(
      {
        message: "User created successfully",
        user: newUser,
      },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
