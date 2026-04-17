'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, RefreshCw, Power, Activity, Wifi } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatBytes, formatDuration } from '@/lib/utils-format';

interface ActiveSession {
  '.id': string;
  server: string;
  user: string;
  address: string;
  'mac-address': string;
  uptime: string;
  bytesIn: string;
  bytesOut: string;
  'idle-time': string;
  router?: {
    id: string;
    name: string;
    location: string | null;
  } | null;
}

export default function ActiveSessionsPage() {
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchSessions = async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const response = await fetch('/api/sessions/active');
      if (response?.ok) {
        const data = await response?.json();
        setSessions(data?.sessions ?? []);
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDisconnect = async (sessionId: string, username: string) => {
    if (!confirm(`Disconnect user ${username}?`)) return;

    try {
      const response = await fetch('/api/sessions/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, username }),
      });

      if (response?.ok) {
        fetchSessions();
      }
    } catch (error) {
      console.error('Failed to disconnect session:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Active Sessions</h1>
          <p className="text-gray-600 mt-1">Monitor and manage live hotspot connections</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="text-lg px-4 py-2">
            <Users className="w-5 h-5 mr-2" />
            {sessions?.length ?? 0} Active
          </Badge>
          <Button
            variant="outline"
            onClick={() => fetchSessions(true)}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <Card className="p-12">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF9800]"></div>
          </div>
        </Card>
      ) : sessions?.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {sessions?.map((session, index) => (
            <motion.div
              key={session?.['.id']}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-4">
                    {/* Router Info */}
                    {session?.router && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded-md w-fit">
                        <Wifi className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">{session.router.name}</span>
                        {session.router.location && (
                          <span className="text-gray-500">• {session.router.location}</span>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {/* User Info */}
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Username</p>
                        <p className="font-mono font-bold text-lg text-[#1a237e]">
                          {session?.user}
                        </p>
                      </div>

                      {/* Connection Info */}
                      <div>
                        <p className="text-sm text-gray-500 mb-1">IP Address</p>
                        <p className="font-mono text-sm">{session?.address}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          MAC: {session?.['mac-address']}
                        </p>
                      </div>

                    {/* Session Time */}
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Session Duration</p>
                      <p className="font-semibold">
                        {formatDuration(session?.uptime)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Idle: {session?.['idle-time'] ?? '0s'}
                      </p>
                    </div>

                      {/* Data Usage */}
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Data Usage</p>
                        <div className="space-y-1">
                          <p className="text-sm">
                            <span className="text-green-600">↓</span>{' '}
                            {formatBytes(session?.bytesIn)}
                          </p>
                          <p className="text-sm">
                            <span className="text-blue-600">↑</span>{' '}
                            {formatBytes(session?.bytesOut)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDisconnect(session?.['.id'], session?.user)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Power className="w-4 h-4 mr-2" />
                    Disconnect
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card className="p-12">
          <div className="text-center text-gray-500">
            <Activity className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg">No active sessions</p>
            <p className="text-sm mt-1">Users will appear here when they connect</p>
          </div>
        </Card>
      )}
    </div>
  );
}
