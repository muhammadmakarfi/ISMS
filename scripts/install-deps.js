import { execSync } from "child_process"

console.log("Installing required dependencies with npm...")

// Core UI dependencies that are actually needed
const dependencies = [
  "@radix-ui/react-slot",
  "@radix-ui/react-dialog",
  "@radix-ui/react-label",
  "@radix-ui/react-separator",
  "@radix-ui/react-tooltip",
  "@radix-ui/react-toast",
  "@radix-ui/react-toggle",
  "@radix-ui/react-select",
  "@radix-ui/react-avatar",
  "@hookform/resolvers",
  "zod",
  "react-hook-form",
  "geist",
  "@vercel/analytics",
  "next-themes",
  "@radix-ui/react-accordion",
  "@radix-ui/react-alert-dialog",
  "@radix-ui/react-aspect-ratio",
  "react-day-picker",
  "embla-carousel-react",
  "recharts",
  "@radix-ui/react-checkbox",
  "@radix-ui/react-collapsible",
  "cmdk",
  "@radix-ui/react-context-menu",
  "vaul",
  "@radix-ui/react-dropdown-menu",
  "@radix-ui/react-hover-card",
  "input-otp",
  "@radix-ui/react-menubar",
  "@radix-ui/react-navigation-menu",
  "@radix-ui/react-popover",
  "@radix-ui/react-progress",
  "@radix-ui/react-radio-group",
  "react-resizable-panels",
  "@radix-ui/react-scroll-area",
  "@radix-ui/react-slider",
  "sonner",
  "@radix-ui/react-switch",
  "@radix-ui/react-tabs",
  "@radix-ui/react-toggle-group",
  "tailwindcss",
  "wouter",
  "@tanstack/react-query",
  "date-fns",
  "drizzle-kit",
  "express",
  "helmet",
  "express-rate-limit",
  "cors",
  "nanoid",
  "drizzle-orm",
  "drizzle-zod",
  "jsonwebtoken",
  "bcrypt",
]

try {
  // Install dependencies in chunks to avoid command line length limits
  const chunkSize = 10
  for (let i = 0; i < dependencies.length; i += chunkSize) {
    const chunk = dependencies.slice(i, i + chunkSize)
    console.log(
      `Installing chunk ${Math.floor(i / chunkSize) + 1}/${Math.ceil(dependencies.length / chunkSize)}: ${chunk.join(", ")}`,
    )

    const command = `npm install ${chunk.join(" ")}`
    execSync(command, { stdio: "inherit" })
  }

  console.log("✅ All dependencies installed successfully!")

  // Install dev dependencies
  console.log("Installing dev dependencies...")
  execSync("npm install --save-dev @types/node @types/react @types/react-dom @types/jsonwebtoken @types/bcrypt", {
    stdio: "inherit",
  })

  console.log("✅ Setup complete! You can now run: npm run dev")
} catch (error) {
  console.error("❌ Installation failed:", error.message)
  process.exit(1)
}
