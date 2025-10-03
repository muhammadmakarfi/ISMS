"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { History } from "lucide-react"

interface AuditLogsPageProps {
  onNavigate: (page: string) => void
}

export function AuditLogsPage({ onNavigate }: AuditLogsPageProps) {
  return (
    <ProtectedRoute requiredRoles={["admin", "security_officer", "auditor"]}>
      <MainLayout title="Audit Logs" subtitle="System activity and security events">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <History className="h-5 w-5" />
                <span>Audit Trail</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <History className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p>Audit logs will be displayed here.</p>
                <p className="text-sm">This feature is under development.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    </ProtectedRoute>
  )
}
