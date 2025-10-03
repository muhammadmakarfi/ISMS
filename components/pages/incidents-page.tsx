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
import type { Incident } from "@/lib/types"
import { Plus, Search, Bell } from "lucide-react"

interface IncidentsPageProps {
  onNavigate: (page: string) => void
}

export function IncidentsPage({ onNavigate }: IncidentsPageProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const { data: incidents = [], isLoading } = useQuery<Incident[]>({
    queryKey: ["incidents"],
    queryFn: () => api.get("/api/incidents"),
  })

  const filteredIncidents = incidents.filter(
    (incident) =>
      incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.reportedBy.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive"
      case "high":
        return "secondary"
      case "medium":
        return "default"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "reported":
        return "destructive"
      case "investigating":
        return "secondary"
      case "resolved":
        return "default"
      case "closed":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <ProtectedRoute requiredRoles={["admin", "security_officer", "staff"]}>
      <MainLayout title="Incidents" subtitle="Track and manage security incidents">
        <div className="space-y-6">
          {/* Header Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search incidents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-incidents"
              />
            </div>
            <Button data-testid="button-add-incident">
              <Plus className="h-4 w-4 mr-2" />
              Report Incident
            </Button>
          </div>

          {/* Incidents Table */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="incidents-table-title">Incidents ({filteredIncidents.length})</CardTitle>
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
                      <TableHead>Incident Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Reported By</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Reported At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIncidents.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-8 text-muted-foreground"
                          data-testid="no-incidents-found"
                        >
                          {searchTerm ? "No incidents match your search" : "No incidents found"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredIncidents.map((incident) => (
                        <TableRow key={incident.id} data-testid={`incident-row-${incident.id}`}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Bell className="h-4 w-4 text-destructive" />
                              <span className="font-medium">{incident.title}</span>
                            </div>
                          </TableCell>
                          <TableCell>{incident.category}</TableCell>
                          <TableCell>
                            <Badge variant={getSeverityVariant(incident.severity)}>{incident.severity}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(incident.status)}>{incident.status}</Badge>
                          </TableCell>
                          <TableCell>{incident.reportedBy}</TableCell>
                          <TableCell>{incident.assignedTo || "Unassigned"}</TableCell>
                          <TableCell>
                            {incident.reportedAt ? new Date(incident.reportedAt).toLocaleDateString() : "N/A"}
                          </TableCell>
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
