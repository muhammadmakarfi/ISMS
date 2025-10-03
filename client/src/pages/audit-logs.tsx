"use client"

import { useState } from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import { MainLayout } from "@/components/layout/main-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiRequest } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"
import type { AuditLog } from "@/lib/schema" // Updated import to use local schema instead of @shared/schema
import { Search, Download, History, User, Shield, AlertTriangle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterAction, setFilterAction] = useState<string>("all")
  const [filterUser, setFilterUser] = useState<string>("all")
  const { toast } = useToast()

  const { data: logs = [], isLoading } = useQuery<AuditLog[]>({
    queryKey: ["/api/audit-logs"],
  })

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("GET", "/api/export/audit-logs")
      return response.blob()
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "audit-logs.json"
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast({
        title: "Export successful",
        description: "Audit logs have been exported.",
      })
    },
    onError: (error) => {
      toast({
        title: "Export failed",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.resourceId && log.resourceId.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesAction = filterAction === "all" || log.action.includes(filterAction.toUpperCase())
    const matchesUser = filterUser === "all" || log.userId === filterUser
    return matchesSearch && matchesAction && matchesUser
  })

  const uniqueActions = Array.from(new Set(logs.map((log) => log.action.split("_")[0]))).sort()
  const uniqueUsers = Array.from(new Set(logs.map((log) => log.userId))).sort()

  const getActionIcon = (action: string) => {
    if (action.includes("LOGIN") || action.includes("AUTH")) {
      return <User className="h-4 w-4 text-primary" />
    }
    if (action.includes("SECURITY") || action.includes("FAILED")) {
      return <Shield className="h-4 w-4 text-chart-1" />
    }
    if (action.includes("ERROR") || action.includes("UNAUTHORIZED")) {
      return <AlertTriangle className="h-4 w-4 text-destructive" />
    }
    return <History className="h-4 w-4 text-muted-foreground" />
  }

  const getActionVariant = (action: string) => {
    if (action.includes("SUCCESS") || action.includes("CREATED") || action.includes("UPDATED")) {
      return "default"
    }
    if (action.includes("FAILED") || action.includes("ERROR") || action.includes("UNAUTHORIZED")) {
      return "destructive"
    }
    if (action.includes("LOGIN") || action.includes("EXPORTED")) {
      return "secondary"
    }
    return "outline"
  }

  return (
    <MainLayout title="Audit Logs" subtitle="View system audit trail and security events">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-logs"
              />
            </div>
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger className="w-32" data-testid="select-filter-action">
                <SelectValue placeholder="Action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {uniqueActions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterUser} onValueChange={setFilterUser}>
              <SelectTrigger className="w-32" data-testid="select-filter-user">
                <SelectValue placeholder="User" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                {uniqueUsers.map((userId) => (
                  <SelectItem key={userId} value={userId}>
                    {userId}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            onClick={() => exportMutation.mutate()}
            disabled={exportMutation.isPending}
            data-testid="button-export-logs"
          >
            <Download className="h-4 w-4 mr-2" />
            {exportMutation.isPending ? "Exporting..." : "Export JSON"}
          </Button>
        </div>

        {/* Audit Logs Table */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="logs-table-title">Audit Logs ({filteredLogs.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="h-12 bg-muted animate-pulse rounded" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-8 text-muted-foreground"
                        data-testid="no-logs-found"
                      >
                        {searchTerm || filterAction !== "all" || filterUser !== "all"
                          ? "No logs match your filters"
                          : "No audit logs found"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLogs.map((log) => (
                      <TableRow key={log.id} data-testid={`log-row-${log.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getActionIcon(log.action)}
                            <Badge variant={getActionVariant(log.action)} data-testid={`log-action-${log.id}`}>
                              {log.action.replace(/_/g, " ")}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell data-testid={`log-resource-${log.id}`}>
                          {log.resource}
                          {log.resourceId && (
                            <span className="text-muted-foreground text-sm"> ({log.resourceId.slice(0, 8)}...)</span>
                          )}
                        </TableCell>
                        <TableCell data-testid={`log-user-${log.id}`}>{log.userId}</TableCell>
                        <TableCell data-testid={`log-ip-${log.id}`}>{log.ipAddress || "Unknown"}</TableCell>
                        <TableCell data-testid={`log-timestamp-${log.id}`}>
                          {formatDistanceToNow(new Date(log.timestamp!), { addSuffix: true })}
                        </TableCell>
                        <TableCell data-testid={`log-details-${log.id}`}>
                          {log.details ? (
                            <span className="text-sm text-muted-foreground truncate max-w-xs block">
                              {JSON.stringify(log.details)}
                            </span>
                          ) : (
                            "No details"
                          )}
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
  )
}
