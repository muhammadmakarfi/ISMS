import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SoAComplianceData {
  percentage: number;
  implemented: number;
  partial: number;
  planned: number;
  notApplicable: number;
}

interface SoAStatusProps {
  soaCompliance: SoAComplianceData;
}

export function SoAStatus({ soaCompliance }: SoAStatusProps) {
  const controls = [
    { id: 'A.5', name: 'Information Security Policies', status: 'implemented' },
    { id: 'A.6', name: 'Organization of Information Security', status: 'implemented' },
    { id: 'A.8', name: 'Asset Management', status: 'partial' },
    { id: 'A.9', name: 'Access Control', status: 'planned' },
    { id: 'A.12', name: 'Operations Security', status: 'not_applicable' },
  ];

  const getStatusDot = (status: string) => {
    switch (status) {
      case 'implemented':
        return 'bg-chart-2';
      case 'partial':
        return 'bg-chart-1';
      case 'planned':
        return 'bg-chart-4';
      case 'not_applicable':
        return 'bg-destructive';
      default:
        return 'bg-muted';
    }
  };

  return (
    <Card data-testid="soa-status">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>SoA Status</CardTitle>
        <Button variant="ghost" size="sm" data-testid="button-manage-soa">
          Manage
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="relative inline-flex items-center justify-center w-20 h-20">
            <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
              <path 
                className="text-muted stroke-current" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="3"
                d="m18,2.0845 a 15.9155,15.9155 0 0,1 0,31.831 a 15.9155,15.9155 0 0,1 0,-31.831"
              />
              <path 
                className="text-primary stroke-current" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="3" 
                strokeDasharray={`${soaCompliance.percentage}, 100`}
                d="m18,2.0845 a 15.9155,15.9155 0 0,1 0,31.831 a 15.9155,15.9155 0 0,1 0,-31.831"
              />
            </svg>
            <span className="absolute text-xl font-bold text-foreground" data-testid="soa-compliance-percentage">
              {soaCompliance.percentage}%
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Overall Compliance</p>
        </div>
        
        <div className="space-y-3">
          {controls.map((control) => (
            <div key={control.id} className="flex items-center justify-between">
              <span className="text-sm text-foreground" data-testid={`control-${control.id.toLowerCase()}`}>
                {control.id} {control.name}
              </span>
              <span className={`w-3 h-3 ${getStatusDot(control.status)} rounded-full`} />
            </div>
          ))}
        </div>
        
        <div className="pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground">
            <span className="inline-flex items-center mr-3">
              <span className="w-2 h-2 bg-chart-2 rounded-full mr-1" />
              Implemented ({soaCompliance.implemented})
            </span>
            <span className="inline-flex items-center mr-3">
              <span className="w-2 h-2 bg-chart-1 rounded-full mr-1" />
              Partial ({soaCompliance.partial})
            </span>
            <span className="inline-flex items-center mr-3">
              <span className="w-2 h-2 bg-chart-4 rounded-full mr-1" />
              Planned ({soaCompliance.planned})
            </span>
            <span className="inline-flex items-center">
              <span className="w-2 h-2 bg-destructive rounded-full mr-1" />
              N/A ({soaCompliance.notApplicable})
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
