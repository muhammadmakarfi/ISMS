import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MainLayout } from '@/components/layout/main-layout';
import { IncidentForm } from '@/components/forms/incident-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Incident, InsertIncident } from '@shared/schema';
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES } from '@/lib/constants';
import { Plus, Search, AlertTriangle, Shield, Info, Bell, Edit } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Incidents() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null);
  const { toast } = useToast();

  const { data: incidents = [], isLoading } = useQuery<Incident[]>({
    queryKey: ['/api/incidents'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertIncident) => {
      const response = await apiRequest('POST', '/api/incidents', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/incidents'] });
      setDialogOpen(false);
      toast({
        title: 'Incident reported',
        description: 'The incident has been successfully reported and logged.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error reporting incident',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Incident> }) => {
      const response = await apiRequest('PUT', `/api/incidents/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/incidents'] });
      setDialogOpen(false);
      setEditingIncident(null);
      toast({
        title: 'Incident updated',
        description: 'The incident has been successfully updated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error updating incident',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.reportedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || incident.status === filterStatus;
    const matchesSeverity = filterSeverity === 'all' || incident.severity === filterSeverity;
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const getIncidentIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-chart-1" />;
      case 'medium':
        return <Shield className="h-4 w-4 text-chart-4" />;
      default:
        return <Info className="h-4 w-4 text-primary" />;
    }
  };

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'destructive';
      case 'high':
        return 'secondary';
      case 'medium':
        return 'default';
      default:
        return 'outline';
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'default';
      case 'investigating':
        return 'secondary';
      case 'reported':
        return 'destructive';
      case 'closed':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const handleEdit = (incident: Incident) => {
    setEditingIncident(incident);
    setDialogOpen(true);
  };

  const handleFormSubmit = (data: InsertIncident) => {
    if (editingIncident) {
      updateMutation.mutate({ id: editingIncident.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingIncident(null);
    }
  };

  return (
    <MainLayout title="Incident Management" subtitle="Track and manage security incidents">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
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
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger className="w-32" data-testid="select-filter-severity">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                {Object.values(INCIDENT_SEVERITIES).map((severity) => (
                  <SelectItem key={severity} value={severity}>
                    {severity.charAt(0).toUpperCase() + severity.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48" data-testid="select-filter-status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.values(INCIDENT_STATUSES).map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
              <Button data-testid="button-report-incident">
                <Bell className="h-4 w-4 mr-2" />
                Report Incident
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle data-testid="dialog-title-incident">
                  {editingIncident ? 'Update Incident' : 'Report New Incident'}
                </DialogTitle>
              </DialogHeader>
              <IncidentForm
                incident={editingIncident}
                onSubmit={handleFormSubmit}
                isLoading={createMutation.isPending || updateMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Incidents Table */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="incidents-table-title">
              Incidents ({filteredIncidents.length})
            </CardTitle>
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
                    <TableHead>Incident</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reported By</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Reported</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIncidents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground" data-testid="no-incidents-found">
                        {searchTerm || filterStatus !== 'all' || filterSeverity !== 'all' ? 'No incidents match your filters' : 'No incidents found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredIncidents.map((incident) => (
                      <TableRow key={incident.id} data-testid={`incident-row-${incident.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              incident.severity === 'critical' ? 'bg-destructive/10' :
                              incident.severity === 'high' ? 'bg-chart-1/10' :
                              incident.severity === 'medium' ? 'bg-chart-4/10' : 'bg-primary/10'
                            }`}>
                              {getIncidentIcon(incident.severity)}
                            </div>
                            <div>
                              <span className="font-medium" data-testid={`incident-title-${incident.id}`}>
                                {incident.title}
                              </span>
                              <p className="text-sm text-muted-foreground truncate max-w-xs">
                                {incident.description}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getSeverityVariant(incident.severity)} data-testid={`incident-severity-${incident.id}`}>
                            {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell data-testid={`incident-category-${incident.id}`}>{incident.category}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(incident.status)} data-testid={`incident-status-${incident.id}`}>
                            {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell data-testid={`incident-reported-by-${incident.id}`}>{incident.reportedBy}</TableCell>
                        <TableCell data-testid={`incident-assigned-to-${incident.id}`}>
                          {incident.assignedTo || 'Unassigned'}
                        </TableCell>
                        <TableCell data-testid={`incident-reported-at-${incident.id}`}>
                          {formatDistanceToNow(new Date(incident.reportedAt!), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEdit(incident)}
                            data-testid={`button-edit-incident-${incident.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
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
  );
}
