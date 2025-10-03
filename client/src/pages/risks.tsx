"use client"

import { useState } from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import { MainLayout } from "@/components/layout/main-layout"
import { RiskForm } from "@/components/forms/risk-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiRequest, queryClient } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"
import type { Risk, InsertRisk } from "@/lib/schema" // Updated import to use local schema instead of @shared/schema
import { RISK_STATUSES } from "@/lib/constants"
import { Plus, Search, AlertTriangle, Edit } from "lucide-react"

export default function Risks() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRisk, setEditingRisk] = useState<Risk | null>(null)
  const { toast } = useToast()

  const { data: risks = [], isLoading } = useQuery<Risk[]>({
    queryKey: ["/api/risks"],
  })

  const createMutation = useMutation({
    mutationFn: async (data: InsertRisk) => {
      const response = await apiRequest("POST", "/api/risks", data)
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/risks"] })
      setDialogOpen(false)
      toast({
        title: "Risk created",
        description: "The risk has been successfully added to the register.",
      })
    },
    onError: (error) => {
      toast({
        title: "Error creating risk",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Risk> }) => {
      const response = await apiRequest("PUT", `/api/risks/${id}`, data)
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/risks"] })
      setDialogOpen(false)
      setEditingRisk(null)
      toast({
        title: "Risk updated",
        description: "The risk has been successfully updated.",
      })
    },
    onError: (error) => {
      toast({
        title: "Error updating risk",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  const filteredRisks = risks.filter((risk) => {
    const matchesSearch =
      risk.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      risk.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      risk.owner.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || risk.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const getRiskSeverity = (score: number) => {
    if (score >= 15) return { label: "Critical", variant: "destructive" as const }
    if (score >= 10) return { label: "High", variant: "secondary" as const }
    if (score >= 5) return { label: "Medium", variant: "default" as const }
    return { label: "Low", variant: "outline" as const }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "open":
        return "destructive"
      case "mitigated":
        return "default"
      case "accepted":
        return "secondary"
      case "transferred":
        return "outline"
      case "closed":
        return "outline"
      default:
        return "outline"
    }
  }

  const handleEdit = (risk: Risk) => {
    setEditingRisk(risk)
    setDialogOpen(true)
  }

  const handleFormSubmit = (data: InsertRisk) => {
    if (editingRisk) {
      updateMutation.mutate({ id: editingRisk.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open)
    if (!open) {
      setEditingRisk(null)
    }
  }

  return (
    <MainLayout title="Risk Register" subtitle="Identify, assess, and manage security risks">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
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
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48" data-testid="select-filter-status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.values(RISK_STATUSES).map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-risk">
                <Plus className="h-4 w-4 mr-2" />
                Add Risk
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle data-testid="dialog-title-risk">{editingRisk ? "Edit Risk" : "Add New Risk"}</DialogTitle>
              </DialogHeader>
              <RiskForm
                risk={editingRisk}
                onSubmit={handleFormSubmit}
                isLoading={createMutation.isPending || updateMutation.isPending}
              />
            </DialogContent>
          </Dialog>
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
                    <TableHead className="text-right">Actions</TableHead>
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
                        {searchTerm || filterStatus !== "all" ? "No risks match your filters" : "No risks found"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRisks.map((risk) => {
                      const severity = getRiskSeverity(risk.riskScore)
                      return (
                        <TableRow key={risk.id} data-testid={`risk-row-${risk.id}`}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <AlertTriangle className="h-4 w-4 text-chart-1" />
                              <span className="font-medium" data-testid={`risk-title-${risk.id}`}>
                                {risk.title}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell data-testid={`risk-category-${risk.id}`}>{risk.category}</TableCell>
                          <TableCell data-testid={`risk-owner-${risk.id}`}>{risk.owner}</TableCell>
                          <TableCell data-testid={`risk-likelihood-${risk.id}`}>{risk.likelihood}</TableCell>
                          <TableCell data-testid={`risk-impact-${risk.id}`}>{risk.impact}</TableCell>
                          <TableCell>
                            <Badge variant={severity.variant} data-testid={`risk-score-${risk.id}`}>
                              {risk.riskScore} - {severity.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(risk.status)} data-testid={`risk-status-${risk.id}`}>
                              {risk.status.charAt(0).toUpperCase() + risk.status.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(risk)}
                                data-testid={`button-edit-risk-${risk.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
