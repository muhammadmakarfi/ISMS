import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface RiskDistribution {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

interface RiskChartProps {
  riskDistribution: RiskDistribution;
}

export function RiskChart({ riskDistribution }: RiskChartProps) {
  const total = riskDistribution.critical + riskDistribution.high + riskDistribution.medium + riskDistribution.low;
  
  const riskLevels = [
    { 
      name: 'Critical', 
      count: riskDistribution.critical, 
      color: 'bg-destructive',
      percentage: total > 0 ? (riskDistribution.critical / total) * 100 : 0
    },
    { 
      name: 'High', 
      count: riskDistribution.high, 
      color: 'bg-chart-1',
      percentage: total > 0 ? (riskDistribution.high / total) * 100 : 0
    },
    { 
      name: 'Medium', 
      count: riskDistribution.medium, 
      color: 'bg-chart-4',
      percentage: total > 0 ? (riskDistribution.medium / total) * 100 : 0
    },
    { 
      name: 'Low', 
      count: riskDistribution.low, 
      color: 'bg-chart-2',
      percentage: total > 0 ? (riskDistribution.low / total) * 100 : 0
    },
  ];

  return (
    <Card data-testid="risk-distribution-chart">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Risk Distribution</CardTitle>
        <Button variant="ghost" size="sm" data-testid="button-view-all-risks">
          View All
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {riskLevels.map((level) => (
          <div key={level.name} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 ${level.color} rounded-full`} />
              <span className="text-sm text-foreground">{level.name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-24 bg-muted rounded-full h-2">
                <div 
                  className={`${level.color} h-2 rounded-full transition-all duration-300`}
                  style={{ width: `${level.percentage}%` }}
                />
              </div>
              <span className="text-sm font-medium text-foreground w-8 text-right" data-testid={`risk-count-${level.name.toLowerCase()}`}>
                {level.count}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
