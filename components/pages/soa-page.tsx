"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ClipboardCheck } from "lucide-react"

interface SoAPageProps {
  onNavigate: (page: string) => void
}

export function SoAPage({ onNavigate }: SoAPageProps) {
  return (
    <ProtectedRoute requiredRoles={["admin", "security_officer", "auditor"]}>
      <MainLayout title="Statement of Applicability" subtitle="ISO 27001 controls implementation status">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ClipboardCheck className="h-5 w-5" />
                <span>SoA Controls</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <ClipboardCheck className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p>Statement of Applicability controls will be displayed here.</p>
                <p className="text-sm">This feature is under development.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    </ProtectedRoute>
  )
}
