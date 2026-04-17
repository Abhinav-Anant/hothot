'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, XCircle, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils-format';

interface HotspotCode {
  id: string;
  code: string;
  downloadSpeed: string;
  uploadSpeed: string;
  validityPeriod: number;
  status: string;
  createdAt: string;
  usedAt: string | null;
  expiresAt: string | null;
  generatedBy: string;
  notes: string;
  router?: {
    id: string;
    name: string;
    location: string | null;
  };
}

export default function ManageCodesPage() {
  const [codes, setCodes] = useState<HotspotCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCodes();
  }, [statusFilter, searchQuery]);

  const fetchCodes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        search: searchQuery,
      });
      const response = await fetch(`/api/codes/list?${params}`);
      if (response?.ok) {
        const data = await response?.json();
        setCodes(data?.codes ?? []);
      }
    } catch (error) {
      console.error('Failed to fetch codes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (codeId: string) => {
    if (!confirm('Are you sure you want to revoke this code?')) return;

    try {
      const response = await fetch('/api/codes/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codeId }),
      });

      if (response?.ok) {
        fetchCodes();
      }
    } catch (error) {
      console.error('Failed to revoke code:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      unused: 'bg-blue-100 text-blue-800',
      used: 'bg-green-100 text-green-800',
      expired: 'bg-gray-100 text-gray-800',
      revoked: 'bg-red-100 text-red-800',
    };
    return variants?.[status] ?? 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Manage Codes</h1>
        <p className="text-gray-600 mt-1">View and manage all hotspot codes</p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search codes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e?.target?.value ?? '')}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="unused">Unused</SelectItem>
                <SelectItem value="used">Used</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="revoked">Revoked</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={fetchCodes}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Codes List */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF9800]"></div>
          </div>
        ) : codes?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Speed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Validity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Router
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Used At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {codes?.map((code) => (
                  <motion.tr
                    key={code?.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 font-mono font-semibold text-lg">
                      {code?.code}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {code?.downloadSpeed}M
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {code?.validityPeriod} min
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        className={getStatusBadge(code?.status)}
                        variant="secondary"
                      >
                        {code?.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="font-medium">{code?.router?.name || 'Unknown'}</div>
                      {code?.router?.location && (
                        <div className="text-xs text-gray-400">{code?.router?.location}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatRelativeTime(code?.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {code?.usedAt ? formatRelativeTime(code?.usedAt) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {code?.status === 'unused' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRevoke(code?.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Revoke
                        </Button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No codes found</p>
            <p className="text-sm mt-1">Generate some codes to get started</p>
          </div>
        )}
      </Card>
    </div>
  );
}
