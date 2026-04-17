'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Ticket, Download, CheckCircle, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface GeneratedCode {
  id: string;
  code: string;
  downloadSpeed: string;
  validityPeriod: number;
}

interface Router {
  id: string;
  name: string;
  host: string;
  isActive: boolean;
  location: string | null;
}

export default function GenerateCodesPage() {
  const [count, setCount] = useState('10');
  const [downloadSpeed, setDownloadSpeed] = useState('5');
  const [validityPeriod, setValidityPeriod] = useState('60');
  const [notes, setNotes] = useState('');
  const [routerId, setRouterId] = useState('');
  const [routers, setRouters] = useState<Router[]>([]);
  const [loadingRouters, setLoadingRouters] = useState(true);
  const [loading, setLoading] = useState(false);
  const [generatedCodes, setGeneratedCodes] = useState<GeneratedCode[]>([]);

  useEffect(() => {
    fetchRouters();
  }, []);

  const fetchRouters = async () => {
    try {
      const response = await fetch('/api/routers/list');
      const data = await response.json();
      const activeRouters = (data.routers || []).filter((r: Router) => r.isActive);
      setRouters(activeRouters);
      // Auto-select first router if available
      if (activeRouters.length > 0 && !routerId) {
        setRouterId(activeRouters[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch routers:', error);
    } finally {
      setLoadingRouters(false);
    }
  };

  const handleGenerate = async () => {
    if (!routerId) {
      alert('Please select a router');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/codes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count: parseInt(count ?? '1', 10),
          downloadSpeed,
          uploadSpeed: 'unlimited',
          validityPeriod: parseInt(validityPeriod ?? '60', 10),
          notes,
          routerId,
        }),
      });

      if (response?.ok) {
        const data = await response?.json();
        setGeneratedCodes(data?.codes ?? []);
      }
    } catch (error) {
      console.error('Failed to generate codes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const csv = [
      ['Code', 'Download Speed', 'Validity (minutes)', 'Notes'].join(','),
      ...generatedCodes?.map((code) =>
        [
          code?.code,
          code?.downloadSpeed,
          code?.validityPeriod,
          notes,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL?.createObjectURL(blob);
    const a = document?.createElement('a');
    a.href = url;
    a.download = `leoprime-codes-${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
    a?.click();
    URL?.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWindow = window?.open('', '_blank');
    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>LeoPrime Hotspot Codes</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
            }
            h1 {
              color: #1a237e;
              margin-bottom: 20px;
            }
            .codes-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 15px;
              margin-top: 20px;
            }
            .code-card {
              border: 2px solid #FF9800;
              border-radius: 8px;
              padding: 15px;
              text-align: center;
            }
            .code {
              font-size: 24px;
              font-weight: bold;
              letter-spacing: 2px;
              color: #1a237e;
              margin: 10px 0;
            }
            .info {
              font-size: 12px;
              color: #666;
            }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>LeoPrime Hotspot Access Codes</h1>
          <p>Generated on: ${new Date()?.toLocaleDateString()}</p>
          <p>Speed: ${downloadSpeed}M | Validity: ${validityPeriod} minutes</p>
          <div class="codes-grid">
            ${generatedCodes
              ?.map(
                (code) => `
              <div class="code-card">
                <div class="info">LeoPrime Hotspot</div>
                <div class="code">${code?.code}</div>
                <div class="info">${downloadSpeed}M - ${validityPeriod}min</div>
              </div>
            `
              )
              ?.join('')}
          </div>
        </body>
      </html>
    `;
    printWindow?.document?.write(content);
    printWindow?.document?.close();
    setTimeout(() => {
      printWindow?.print();
    }, 250);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Generate Codes</h1>
        <p className="text-gray-600 mt-1">Create new hotspot access codes</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Generation Form */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Ticket className="w-6 h-6 text-[#FF9800]" />
            <h2 className="text-xl font-semibold">Code Configuration</h2>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="router">Select Router *</Label>
              {loadingRouters ? (
                <div className="flex items-center justify-center py-3 px-4 border rounded-md">
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  <span className="text-sm text-gray-500">Loading routers...</span>
                </div>
              ) : routers.length === 0 ? (
                <div className="py-3 px-4 border rounded-md bg-yellow-50 text-yellow-800 text-sm">
                  No active routers configured. Please add a router first.
                </div>
              ) : (
                <Select value={routerId} onValueChange={setRouterId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a router" />
                  </SelectTrigger>
                  <SelectContent>
                    {routers.map((router) => (
                      <SelectItem key={router.id} value={router.id}>
                        {router.name} {router.location ? `(${router.location})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div>
              <Label htmlFor="count">Number of Codes</Label>
              <Input
                id="count"
                type="number"
                min="1"
                max="1000"
                value={count}
                onChange={(e) => setCount(e?.target?.value ?? '')}
                placeholder="10"
              />
            </div>

            <div>
              <Label htmlFor="speed">Download Speed</Label>
              <Select value={downloadSpeed} onValueChange={setDownloadSpeed}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Mbps</SelectItem>
                  <SelectItem value="2">2 Mbps</SelectItem>
                  <SelectItem value="5">5 Mbps</SelectItem>
                  <SelectItem value="10">10 Mbps</SelectItem>
                  <SelectItem value="20">20 Mbps</SelectItem>
                  <SelectItem value="50">50 Mbps</SelectItem>
                  <SelectItem value="100">100 Mbps</SelectItem>
                  <SelectItem value="unlimited">Unlimited</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="validity">Validity Period</Label>
              <Select value={validityPeriod} onValueChange={setValidityPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                  <SelectItem value="240">4 hours</SelectItem>
                  <SelectItem value="480">8 hours</SelectItem>
                  <SelectItem value="1440">24 hours</SelectItem>
                  <SelectItem value="10080">7 days</SelectItem>
                  <SelectItem value="43200">30 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e?.target?.value ?? '')}
                placeholder="Add any notes about this batch of codes"
                rows={3}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full bg-[#FF9800] hover:bg-[#F57C00]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Ticket className="w-4 h-4 mr-2" />
                  Generate Codes
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Generated Codes */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Generated Codes</h2>

          {generatedCodes?.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-sm text-green-700">
                  Successfully generated {generatedCodes?.length} codes
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleExport}
                  variant="outline"
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
                <Button onClick={handlePrint} variant="outline" className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>

              <div className="max-h-96 overflow-y-auto space-y-2">
                {generatedCodes?.map((code) => (
                  <div
                    key={code?.id}
                    className="p-3 bg-gray-50 rounded-lg font-mono text-center"
                  >
                    <p className="text-2xl font-bold text-[#1a237e] tracking-widest">
                      {code?.code}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {code?.downloadSpeed}M - {code?.validityPeriod} min
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Ticket className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p>No codes generated yet</p>
              <p className="text-sm mt-1">Configure and generate codes to see them here</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
