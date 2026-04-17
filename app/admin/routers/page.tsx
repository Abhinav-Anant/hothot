'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { 
  Wifi, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Loader2,
  MapPin,
  Network,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

interface Router {
  id: string;
  name: string;
  host: string;
  username: string;
  isActive: boolean;
  location: string | null;
  networkId: string | null;
  createdAt: string;
}

export default function RoutersPage() {
  const [routers, setRouters] = useState<Router[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRouter, setEditingRouter] = useState<Router | null>(null);
  const [testingRouter, setTestingRouter] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    host: '',
    username: '',
    password: '',
    location: '',
    networkId: '',
    isActive: true,
  });

  useEffect(() => {
    fetchRouters();
  }, []);

  const fetchRouters = async () => {
    try {
      const response = await fetch('/api/routers/list');
      const data = await response.json();
      setRouters(data.routers || []);
    } catch (error) {
      console.error('Failed to fetch routers:', error);
      toast.error('Failed to load routers');
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async (router: Router) => {
    setTestingRouter(router.id);
    try {
      const response = await fetch('/api/routers/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host: router.host,
          username: router.username,
          password: formData.password || 'test', // Need actual password for real test
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Connection successful!');
      } else {
        toast.error(data.message || 'Connection failed');
      }
    } catch (error) {
      toast.error('Failed to test connection');
    } finally {
      setTestingRouter(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingRouter ? '/api/routers/update' : '/api/routers/create';
      const method = editingRouter ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ...(editingRouter && { id: editingRouter.id }),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(editingRouter ? 'Router updated successfully' : 'Router added successfully');
        setShowAddForm(false);
        setEditingRouter(null);
        setFormData({
          name: '',
          host: '',
          username: '',
          password: '',
          location: '',
          networkId: '',
          isActive: true,
        });
        fetchRouters();
      } else {
        toast.error(data.error || 'Failed to save router');
      }
    } catch (error) {
      toast.error('Failed to save router');
    }
  };

  const handleEdit = (router: Router) => {
    setEditingRouter(router);
    setFormData({
      name: router.name,
      host: router.host,
      username: router.username,
      password: '', // Password needs to be re-entered for security
      location: router.location || '',
      networkId: router.networkId || '',
      isActive: router.isActive,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (routerId: string) => {
    if (!confirm('Are you sure you want to delete this router? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch('/api/routers/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: routerId }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Router deleted successfully');
        fetchRouters();
      } else {
        toast.error(data.error || 'Failed to delete router');
      }
    } catch (error) {
      toast.error('Failed to delete router');
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingRouter(null);
    setFormData({
      name: '',
      host: '',
      username: '',
      password: '',
      location: '',
      networkId: '',
      isActive: true,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Router Configuration</h1>
          <p className="text-gray-500 mt-1">Manage MikroTik routers across different locations</p>
        </div>
        {!showAddForm && (
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Router
          </Button>
        )}
      </div>

      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingRouter ? 'Edit Router' : 'Add New Router'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Router Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Main Branch Router"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Downtown Office"
                  />
                </div>
                <div>
                  <Label htmlFor="host">IP Address / Host *</Label>
                  <Input
                    id="host"
                    value={formData.host}
                    onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                    placeholder="e.g., 192.168.10.1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="username">Username *</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="MikroTik username"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="MikroTik password"
                    required={!editingRouter}
                  />
                  {editingRouter && (
                    <p className="text-xs text-gray-500 mt-1">
                      Leave blank to keep existing password
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="networkId">Network ID (Optional)</Label>
                  <Input
                    id="networkId"
                    value={formData.networkId}
                    onChange={(e) => setFormData({ ...formData, networkId: e.target.value })}
                    placeholder="16-character network ID"
                    maxLength={16}
                    className="font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    For private network connectivity (e.g., VPN network)
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isActive" className="font-normal">
                    Router is active
                  </Label>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  {editingRouter ? 'Update Router' : 'Add Router'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-4">
        {routers.length === 0 ? (
          <Card className="p-12 text-center">
            <Wifi className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No routers configured</h3>
            <p className="text-gray-500 mb-4">Add your first MikroTik router to get started</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Router
            </Button>
          </Card>
        ) : (
          routers.map((router) => (
            <motion.div
              key={router.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{router.name}</h3>
                      {router.isActive ? (
                        <Badge className="bg-green-500 hover:bg-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <XCircle className="h-3 w-3 mr-1" />
                          Inactive
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Wifi className="h-4 w-4" />
                        <span className="font-mono">{router.host}</span>
                      </div>
                      {router.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>{router.location}</span>
                        </div>
                      )}
                      {router.networkId && (
                        <div className="flex items-center gap-2">
                          <Network className="h-4 w-4" />
                          <span className="font-mono text-xs">{router.networkId}</span>
                        </div>
                      )}
                      <div className="text-xs text-gray-400">
                        Added {new Date(router.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(router)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(router.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
