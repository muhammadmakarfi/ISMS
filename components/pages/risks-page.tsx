"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { MainLayout } from "@/components/layout/main-layout"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { api } from "@/lib/api-client"
import type { Risk } from "@/lib/types"
import { Plus, Search, AlertTriangle } from "lucide-react"

interface RisksPageProps {
  onNavigate: (page: string) => void
}

export function RisksPage({ onNavigate }: RisksPageProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const { data: risks = [], isLoading } = useQuery<Risk[]>({
    queryKey: ["risks"],
    queryFn: () => api.get("/api/risks"),
  })

  const filteredRisks = risks.filter(
    (risk) =>
      risk.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      risk.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      risk.owner.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getRiskSeverityVariant = (score: number) => {
    if (score >= 20) return "destructive"
    if (score >= 15) return "secondary"
    if (score >= 10) return "default"
    return "outline"
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "open":
        return "destructive"
      case "mitigated":
        return "default"
      case "accepted":
        return "secondary"
      case "closed":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <ProtectedRoute requiredRoles={["admin", "security_officer", "staff"]}>
      <MainLayout title="Risk Register" subtitle="Identify, assess, and manage organizational risks">
        <div className="space-y-6">
          {/* Header Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search risks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-risks"
              />
            </div>
            <Button data-testid="button-add-risk">
              <Plus className="h-4 w-4 mr-2" />
              Add Risk
            </Button>
          </div>

          {/* Risks Table */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="risks-table-title">Risks ({filteredRisks.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-12 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Risk Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Likelihood</TableHead>
                      <TableHead>Impact</TableHead>
                      <TableHead>Risk Score</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Review Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRisks.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={8}
                          className="text-center py-8 text-muted-foreground"
                          data-testid="no-risks-found"
                        >
                          {searchTerm ? "No risks match your search" : "No risks found"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRisks.map((risk) => (
                        <TableRow key={risk.id} data-testid={`risk-row-${risk.id}`}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <AlertTriangle className="h-4 w-4 text-chart-1" />
                              <span className="font-medium">{risk.title}</span>
                            </div>
                          </TableCell>
                          <TableCell>{risk.category}</TableCell>
                          <TableCell>{risk.owner}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{risk.likelihood}/5</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{risk.impact}/5</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getRiskSeverityVariant(risk.riskScore)}>{risk.riskScore}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(risk.status)}>{risk.status}</Badge>
                          </TableCell>
                          <TableCell>{risk.reviewDate || "N/A"}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    </ProtectedRoute>
  )
}
