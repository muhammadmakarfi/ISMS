import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MainLayout } from '@/components/layout/main-layout';
import { AssetForm } from '@/components/forms/asset-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Asset, InsertAsset } from '@shared/schema';
import { ASSET_CLASSIFICATIONS, CLASSIFICATION_LABELS } from '@/lib/constants';
import { Plus, Search, Download, Upload, Server, Database, Laptop, MoreHorizontal, Edit, Trash2 } from 'lucide-react';

export default function Assets() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClassification, setFilterClassification] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const { toast } = useToast();

  const { data: assets = [], isLoading } = useQuery<Asset[]>({
    queryKey: ['/api/assets'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertAsset) => {
      const response = await apiRequest('POST', '/api/assets', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      setDialogOpen(false);
      toast({
        title: 'Asset created',
        description: 'The asset has been successfully added to the inventory.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error creating asset',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Asset> }) => {
      const response = await apiRequest('PUT', `/api/assets/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      setDialogOpen(false);
      setEditingAsset(null);
      toast({
        title: 'Asset updated',
        description: 'The asset has been successfully updated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error updating asset',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/assets/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assets'] });
      toast({
        title: 'Asset deleted',
        description: 'The asset has been successfully removed from the inventory.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error deleting asset',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('GET', '/api/export/assets');
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'assets.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: 'Export successful',
        description: 'Asset inventory has been exported to CSV.',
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

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClassification = filterClassification === 'all' || asset.classification === filterClassification;
    return matchesSearch && matchesClassification;
  });

  const getAssetIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'server':
        return <Server className="h-4 w-4 text-primary" />;
      case 'database':
        return <Database className="h-4 w-4 text-chart-2" />;
      case 'endpoint':
        return <Laptop className="h-4 w-4 text-chart-4" />;
      default:
        return <Server className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getClassificationVariant = (classification: string) => {
    switch (classification) {
      case 'restricted':
        return 'destructive';
      case 'confidential':
        return 'secondary';
      case 'internal':
        return 'default';
      default:
        return 'outline';
    }
  };

  const getCIADot = (rating: number) => {
    const colors = [
      'bg-chart-2', // 1-2: Low (green)
      'bg-chart-2',
      'bg-chart-4', // 3: Medium (yellow)
      'bg-chart-1', // 4: High (orange)
      'bg-destructive' // 5: Critical (red)
    ];
    return colors[rating - 1] || 'bg-muted';
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this asset?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormSubmit = (data: InsertAsset) => {
    if (editingAsset) {
      updateMutation.mutate({ id: editingAsset.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingAsset(null);
    }
  };

  return (
    <MainLayout title="Asset Inventory" subtitle="Manage and track your information assets">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-assets"
              />
            </div>
            <Select value={filterClassification} onValueChange={setFilterClassification}>
              <SelectTrigger className="w-48" data-testid="select-filter-classification">
                <SelectValue placeholder="Filter by classification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classifications</SelectItem>
                {Object.entries(CLASSIFICATION_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => exportMutation.mutate()}
              disabled={exportMutation.isPending}
              data-testid="button-export-assets"
            >
              <Download className="h-4 w-4 mr-2" />
              {exportMutation.isPending ? 'Exporting...' : 'Export CSV'}
            </Button>
            <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-asset">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Asset
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle data-testid="dialog-title-asset">
                    {editingAsset ? 'Edit Asset' : 'Add New Asset'}
                  </DialogTitle>
                </DialogHeader>
                <AssetForm
                  asset={editingAsset}
                  onSubmit={handleFormSubmit}
                  isLoading={createMutation.isPending || updateMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Assets Table */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="assets-table-title">
              Assets ({filteredAssets.length})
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
                    <TableHead>Asset Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Classification</TableHead>
                    <TableHead>CIA Rating</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground" data-testid="no-assets-found">
                        {searchTerm || filterClassification !== 'all' ? 'No assets match your filters' : 'No assets found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAssets.map((asset) => (
                      <TableRow key={asset.id} data-testid={`asset-row-${asset.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getAssetIcon(asset.type)}
                            <span className="font-medium" data-testid={`asset-name-${asset.id}`}>
                              {asset.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell data-testid={`asset-type-${asset.id}`}>{asset.type}</TableCell>
                        <TableCell data-testid={`asset-owner-${asset.id}`}>{asset.owner}</TableCell>
                        <TableCell>
                          <Badge variant={getClassificationVariant(asset.classification)} data-testid={`asset-classification-${asset.id}`}>
                            {CLASSIFICATION_LABELS[asset.classification as keyof typeof CLASSIFICATION_LABELS]}
                          </Badge>
                        </TableCell>
                        <TableCell>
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
                        </TableCell>
                        <TableCell data-testid={`asset-location-${asset.id}`}>{asset.location || 'N/A'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleEdit(asset)}
                              data-testid={`button-edit-asset-${asset.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDelete(asset.id)}
                              data-testid={`button-delete-asset-${asset.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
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
