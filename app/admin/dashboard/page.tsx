'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Ticket,
  Users,
  Activity,
  TrendingUp,
  Wifi,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { formatRelativeTime } from '@/lib/utils-format';

interface DashboardStats {
  codes: {
    total: number;
    used: number;
    unused: number;
    expired: number;
    revoked: number;
    byStatus: Array<{ name: string; value: number }>;
  };
  sessions: {
    total: number;
    active: number;
    disconnected: number;
  };
  router: {
    status: string;
    resources: any;
    online: number;
    active: number;
    total: number;
    statuses: Array<{ id: string; name: string; online: boolean; error?: string }>;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    description: string;
    performedBy: string;
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats/dashboard');
      if (response?.ok) {
        const data = await response?.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#60B5FF', '#FF9898', '#80D8C3', '#A19AD3'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF9800]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Hotspot management overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Codes</p>
                <p className="text-3xl font-bold text-[#1a237e] mt-2">
                  {stats?.codes?.total ?? 0}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {stats?.codes?.unused ?? 0} unused
                </p>
              </div>
              <div className="p-3 bg-[#60B5FF]/10 rounded-lg">
                <Ticket className="w-8 h-8 text-[#60B5FF]" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Sessions</p>
                <p className="text-3xl font-bold text-[#1a237e] mt-2">
                  {stats?.sessions?.active ?? 0}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {stats?.sessions?.total ?? 0} total
                </p>
              </div>
              <div className="p-3 bg-[#80D8C3]/10 rounded-lg">
                <Users className="w-8 h-8 text-[#80D8C3]" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Codes Used</p>
                <p className="text-3xl font-bold text-[#1a237e] mt-2">
                  {stats?.codes?.used ?? 0}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {stats?.codes?.total ? ((stats?.codes?.used / stats?.codes?.total) * 100)?.toFixed(1) : 0}% utilization
                </p>
              </div>
              <div className="p-3 bg-[#FF9898]/10 rounded-lg">
                <TrendingUp className="w-8 h-8 text-[#FF9898]" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Routers</p>
                <p className="text-xl font-bold text-[#1a237e] mt-2">
                  {stats?.router?.online ?? 0}/{stats?.router?.active ?? 0} Online
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      (stats?.router?.online ?? 0) > 0
                        ? 'bg-green-500'
                        : (stats?.router?.total ?? 0) > 0
                        ? 'bg-red-500'
                        : 'bg-gray-400'
                    }`}
                  />
                  <p className="text-sm text-gray-500">
                    {(stats?.router?.total ?? 0) === 0
                      ? 'No routers configured'
                      : (stats?.router?.online ?? 0) > 0
                      ? 'Connected'
                      : 'All offline'}
                  </p>
                </div>
              </div>
              <div className="p-3 bg-[#A19AD3]/10 rounded-lg">
                <Wifi className="w-8 h-8 text-[#A19AD3]" />
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Code Status Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Code Status Distribution</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.codes?.byStatus ?? []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={(entry) => `${entry?.name}: ${entry?.value}`}
                  >
                    {stats?.codes?.byStatus?.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS?.[index % COLORS?.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '11px',
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    wrapperStyle={{ fontSize: 11 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-[#FF9800]" />
              <h2 className="text-xl font-semibold">Recent Activity</h2>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {stats?.recentActivity?.length ? (
                stats?.recentActivity?.map((activity) => (
                  <div
                    key={activity?.id}
                    className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{activity?.action?.replace(/_/g, ' ')}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {activity?.description}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          by {activity?.performedBy}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                        {formatRelativeTime(activity?.createdAt)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
