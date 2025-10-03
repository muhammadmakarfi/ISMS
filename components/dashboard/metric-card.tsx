"use client"

import { Card, CardContent } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string | number
  change?: {
    value: string
    direction: "up" | "down"
    label: string
  }
  icon: LucideIcon
  variant?: "default" | "primary" | "warning" | "danger" | "success"
}

export function MetricCard({ title, value, change, icon: Icon, variant = "default" }: MetricCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "primary":
        return "bg-primary/10 text-primary"
      case "warning":
        return "bg-chart-1/10 text-chart-1"
      case "danger":
        return "bg-destructive/10 text-destructive"
      case "success":
        return "bg-chart-2/10 text-chart-2"
      default:
        return "bg-primary/10 text-primary"
    }
  }

  const getChangeColor = () => {
    if (!change) return ""

    switch (variant) {
      case "warning":
        return change.direction === "down" ? "text-chart-2" : "text-chart-1"
      case "danger":
        return change.direction === "up" ? "text-destructive" : "text-chart-2"
      default:
        return change.direction === "up" ? "text-chart-2" : "text-chart-1"
    }
  }

  return (
    <Card data-testid={`metric-card-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p
              className="text-2xl font-bold text-foreground"
              data-testid={`metric-value-${title.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {value}
            </p>
            {change && (
              <p className={`text-xs flex items-center mt-1 ${getChangeColor()}`}>
                <span className="mr-1">{change.direction === "up" ? "↑" : "↓"}</span>
                <span>
                  {change.value} {change.label}
                </span>
              </p>
            )}
          </div>
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getVariantStyles()}`}>
            <Icon className="text-xl" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
