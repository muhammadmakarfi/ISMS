import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { SoaControl } from '@shared/schema';
import { SOA_STATUSES } from '@/lib/constants';
import { ClipboardCheck, Search, Download, Edit, Calendar } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const updateControlSchema = z.object({
  status: z.enum(['implemented', 'partial', 'planned', 'not_applicable']),
  implementationNotes: z.string().optional(),
  evidence: z.string().optional(),
  responsible: z.string().optional(),
});

export default function SoA() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [editingControl, setEditingControl] = useState<SoaControl | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: controls = [], isLoading } = useQuery<SoaControl[]>({
    queryKey: ['/api/soa-controls'],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<SoaControl> }) => {
      const response = await apiRequest('PUT', `/api/soa-controls/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/soa-controls'] });
      setDialogOpen(false);
      setEditingControl(null);
      toast({
        title: 'Control updated',
        description: 'The SoA control has been successfully updated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error updating control',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('GET', '/api/export/soa');
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'soa-controls.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: 'Export successful',
        description: 'SoA controls have been exported to CSV.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Export failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const form = useForm({
    resolver: zodResolver(updateControlSchema),
    defaultValues: {
      status: 'planned' as const,
      implementationNotes: '',
      evidence: '',
      responsible: '',
    },
  });

  const filteredControls = controls.filter(control => {
    const matchesSearch = control.controlId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         control.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         control.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || control.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || control.category === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categories = Array.from(new Set(controls.map(c => c.category))).sort();

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'implemented':
        return 'default';
      case 'partial':
        return 'secondary';
      case 'planned':
        return 'outline';
      case 'not_applicable':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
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

  const handleEdit = (control: SoaControl) => {
    setEditingControl(control);
    form.reset({
      status: control.status as any,
      implementationNotes: control.implementationNotes || '',
      evidence: control.evidence || '',
      responsible: control.responsible || '',
    });
    setDialogOpen(true);
  };

  const onSubmit = (data: any) => {
    if (editingControl) {
      updateMutation.mutate({ id: editingControl.id, data });
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingControl(null);
    }
  };

  return (
    <MainLayout title="Statement of Applicability" subtitle="Manage ISO 27001 Annex A control implementation">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search controls..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-controls"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-32" data-testid="select-filter-category">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48" data-testid="select-filter-status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.values(SOA_STATUSES).map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            onClick={() => exportMutation.mutate()}
            disabled={exportMutation.isPending}
            data-testid="button-export-soa"
          >
            <Download className="h-4 w-4 mr-2" />
            {exportMutation.isPending ? 'Exporting...' : 'Export CSV'}
          </Button>
        </div>

        {/* Controls Table */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="controls-table-title">
              SoA Controls ({filteredControls.length})
            </CardTitle>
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
                    <TableHead>Control ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Responsible</TableHead>
                    <TableHead>Review Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredControls.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground" data-testid="no-controls-found">
                        {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' ? 'No controls match your filters' : 'No controls found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredControls.map((control) => (
                      <TableRow key={control.id} data-testid={`control-row-${control.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 ${getStatusColor(control.status)} rounded-full`} />
                            <span className="font-mono font-medium" data-testid={`control-id-${control.id}`}>
                              {control.controlId}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <span className="font-medium" data-testid={`control-title-${control.id}`}>
                              {control.title}
                            </span>
                            <p className="text-sm text-muted-foreground truncate max-w-xs">
                              {control.description}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell data-testid={`control-category-${control.id}`}>{control.category}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(control.status)} data-testid={`control-status-${control.id}`}>
                            {control.status.charAt(0).toUpperCase() + control.status.slice(1).replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell data-testid={`control-responsible-${control.id}`}>
                          {control.responsible || 'Unassigned'}
                        </TableCell>
                        <TableCell data-testid={`control-review-date-${control.id}`}>
                          {control.reviewDate ? new Date(control.reviewDate).toLocaleDateString() : 'Not set'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEdit(control)}
                            data-testid={`button-edit-control-${control.id}`}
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

        {/* Edit Control Dialog */}
        <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle data-testid="dialog-title-control">
                Edit Control: {editingControl?.controlId}
              </DialogTitle>
            </DialogHeader>
            {editingControl && (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="control-form">
                  <div className="text-sm text-muted-foreground mb-4">
                    <strong>{editingControl.title}</strong>
                    <p>{editingControl.description}</p>
                  </div>

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Implementation Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-control-status">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="implemented">Implemented</SelectItem>
                            <SelectItem value="partial">Partially Implemented</SelectItem>
                            <SelectItem value="planned">Planned</SelectItem>
                            <SelectItem value="not_applicable">Not Applicable</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="responsible"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Responsible Person/Team</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Enter responsible person or team"
                            data-testid="input-control-responsible"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="implementationNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Implementation Notes</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            placeholder="Describe how this control is implemented..."
                            rows={3}
                            data-testid="textarea-implementation-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="evidence"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Evidence</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            placeholder="Document evidence of implementation..."
                            rows={3}
                            data-testid="textarea-evidence"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                      data-testid="button-cancel-control"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={updateMutation.isPending}
                      data-testid="button-save-control"
                    >
                      {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </Form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
