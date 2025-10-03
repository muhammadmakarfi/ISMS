import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Shield, Info } from "lucide-react"
import type { Incident } from "@/lib/schema"
import { formatDistanceToNow } from "date-fns"

interface RecentIncidentsProps {
  incidents: Incident[]
}

export function RecentIncidents({ incidents }: RecentIncidentsProps) {
  const getIncidentIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-destructive" />
      case "high":
        return <AlertTriangle className="h-4 w-4 text-chart-1" />
      case "medium":
        return <Shield className="h-4 w-4 text-chart-4" />
      default:
        return <Info className="h-4 w-4 text-primary" />
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "resolved":
        return "default"
      case "investigating":
        return "secondary"
      case "reported":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <Card data-testid="recent-incidents">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Incidents</CardTitle>
        <Button variant="ghost" size="sm" data-testid="button-view-all-incidents">
          View All
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {incidents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground" data-testid="no-incidents">
            No recent incidents
          </div>
        ) : (
          incidents.slice(0, 5).map((incident) => (
            <div
              key={incident.id}
              className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
              data-testid={`incident-${incident.id}`}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    incident.severity === "critical"
                      ? "bg-destructive/10"
                      : incident.severity === "high"
                        ? "bg-chart-1/10"
                        : incident.severity === "medium"
                          ? "bg-chart-4/10"
                          : "bg-primary/10"
                  }`}
                >
                  {getIncidentIcon(incident.severity)}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground" data-testid={`incident-title-${incident.id}`}>
                    {incident.title}
                  </p>
                  <p className="text-xs text-muted-foreground" data-testid={`incident-time-${incident.id}`}>
                    {formatDistanceToNow(new Date(incident.reportedAt!), { addSuffix: true })}
                  </p>
                </div>
              </div>
              <Badge variant={getStatusVariant(incident.status)} data-testid={`incident-status-${incident.id}`}>
                {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
