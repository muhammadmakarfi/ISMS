import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Server, Database, Laptop, MoreHorizontal } from "lucide-react"
import type { Asset } from "@/lib/schema"

interface AssetOverviewProps {
  assets: Asset[]
}

export function AssetOverview({ assets }: AssetOverviewProps) {
  const getAssetIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "server":
        return <Server className="h-4 w-4 text-primary" />
      case "database":
        return <Database className="h-4 w-4 text-chart-2" />
      case "endpoint":
        return <Laptop className="h-4 w-4 text-chart-4" />
      default:
        return <Server className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getClassificationVariant = (classification: string) => {
    switch (classification) {
      case "restricted":
        return "destructive"
      case "confidential":
        return "secondary"
      case "internal":
        return "default"
      default:
        return "outline"
    }
  }

  const getCIADot = (rating: number) => {
    const colors = [
      "bg-chart-2", // 1-2: Low (green)
      "bg-chart-2",
      "bg-chart-4", // 3: Medium (yellow)
      "bg-chart-1", // 4: High (orange)
      "bg-destructive", // 5: Critical (red)
    ]
    return colors[rating - 1] || "bg-muted"
  }

  return (
    <Card className="lg:col-span-2" data-testid="asset-overview">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Asset Overview</CardTitle>
        <div className="flex space-x-2">
          <Button size="sm" data-testid="button-add-asset">
            Add Asset
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export-assets">
            Export CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground py-3">Asset Name</th>
                <th className="text-left text-xs font-medium text-muted-foreground py-3">Type</th>
                <th className="text-left text-xs font-medium text-muted-foreground py-3">Owner</th>
                <th className="text-left text-xs font-medium text-muted-foreground py-3">Classification</th>
                <th className="text-left text-xs font-medium text-muted-foreground py-3">CIA Rating</th>
                <th className="text-right text-xs font-medium text-muted-foreground py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-muted-foreground" data-testid="no-assets">
                    No assets found
                  </td>
                </tr>
              ) : (
                assets.slice(0, 5).map((asset) => (
                  <tr
                    key={asset.id}
                    className="border-b border-border hover:bg-accent/50 transition-colors"
                    data-testid={`asset-row-${asset.id}`}
                  >
                    <td className="py-3">
                      <div className="flex items-center space-x-2">
                        {getAssetIcon(asset.type)}
                        <span className="text-sm font-medium text-foreground" data-testid={`asset-name-${asset.id}`}>
                          {asset.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="text-sm text-foreground" data-testid={`asset-type-${asset.id}`}>
                        {asset.type}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="text-sm text-foreground" data-testid={`asset-owner-${asset.id}`}>
                        {asset.owner}
                      </span>
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={getClassificationVariant(asset.classification)}
                        data-testid={`asset-classification-${asset.id}`}
                      >
                        {asset.classification.charAt(0).toUpperCase() + asset.classification.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex space-x-1">
                        <span
                          className={`w-2 h-2 ${getCIADot(asset.confidentialityImpact)} rounded-full`}
                          title={`Confidentiality: ${asset.confidentialityImpact}/5`}
                        />
                        <span
                          className={`w-2 h-2 ${getCIADot(asset.integrityImpact)} rounded-full`}
                          title={`Integrity: ${asset.integrityImpact}/5`}
                        />
                        <span
                          className={`w-2 h-2 ${getCIADot(asset.availabilityImpact)} rounded-full`}
                          title={`Availability: ${asset.availabilityImpact}/5`}
                        />
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <Button variant="ghost" size="sm" data-testid={`asset-actions-${asset.id}`}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
