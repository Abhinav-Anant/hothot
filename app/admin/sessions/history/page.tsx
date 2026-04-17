'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { History, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatBytes, formatDuration, formatRelativeTime } from '@/lib/utils-format';

interface SessionHistory {
  id: string;
  username: string;
  ipAddress: string;
  macAddress: string;
  bytesIn: string;
  bytesOut: string;
  sessionTime: number;
  startTime: string;
  endTime: string | null;
  status: string;
  disconnectReason: string | null;
  code: {
    code: string;
    downloadSpeed: string;
  };
  router?: {
    id: string;
    name: string;
    location: string | null;
  };
}

export default function SessionHistoryPage() {
  const [sessions, setSessions] = useState<SessionHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const response = await fetch('/api/sessions/history');
      if (response?.ok) {
        const data = await response?.json();
        setSessions(data?.sessions ?? []);
      }
    } catch (error) {
      console.error('Failed to fetch session history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      disconnected: 'bg-gray-100 text-gray-800',
      expired: 'bg-red-100 text-red-800',
    };
    return variants?.[status] ?? 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Session History</h1>
          <p className="text-gray-600 mt-1">View all past hotspot sessions</p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchHistory(true)}
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF9800]"></div>
          </div>
        ) : sessions?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Router
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    IP Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Data Usage
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Started
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sessions?.map((session) => (
                  <motion.tr
                    key={session?.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-mono font-semibold">
                          {session?.code?.code}
                        </p>
                        <p className="text-xs text-gray-500">
                          {session?.code?.downloadSpeed}M
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {session?.router ? (
                        <div>
                          <div className="font-medium">{session.router.name}</div>
                          {session.router.location && (
                            <div className="text-xs text-gray-400">{session.router.location}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">Unknown</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-mono text-sm">
                          {session?.ipAddress ?? 'N/A'}
                        </p>
                        {session?.macAddress && (
                          <p className="text-xs text-gray-500">
                            {session?.macAddress}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {formatDuration(session?.sessionTime)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p>
                          <span className="text-green-600">↓</span>{' '}
                          {formatBytes(session?.bytesIn)}
                        </p>
                        <p>
                          <span className="text-blue-600">↑</span>{' '}
                          {formatBytes(session?.bytesOut)}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatRelativeTime(session?.startTime)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        className={getStatusBadge(session?.status)}
                        variant="secondary"
                      >
                        {session?.status}
                      </Badge>
                      {session?.disconnectReason && (
                        <p className="text-xs text-gray-500 mt-1">
                          {session?.disconnectReason}
                        </p>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <History className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p>No session history</p>
            <p className="text-sm mt-1">Sessions will appear here once users connect</p>
          </div>
        )}
      </Card>
    </div>
  );
}
