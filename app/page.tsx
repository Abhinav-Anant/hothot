'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wifi, Shield, Zap, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function LandingPage() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setSuccess(false);

    if (code?.length !== 6) {
      setError('Code must be exactly 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/codes/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code?.toUpperCase() }),
      });

      const data = await response?.json();

      if (response?.ok) {
        setSuccess(true);
        setCode('');
      } else {
        setError(data?.error ?? 'Invalid code. Please try again.');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a237e] via-[#283593] to-[#3949ab] relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-96 h-96 bg-[#FF9800]/10 rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ top: '10%', left: '10%' }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-[#FF9800]/10 rounded-full blur-3xl"
          animate={{
            x: [0, -100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ bottom: '10%', right: '10%' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-4">
            <Wifi className="w-16 h-16 text-[#FF9800]" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Welcome to <span className="text-[#FF9800]">LeoPrime</span> Hotspot
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Enter your authentication code to access high-speed internet
          </p>
        </motion.div>

        {/* Authentication Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-md mx-auto mb-16"
        >
          <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl">
            <h2 className="text-2xl font-semibold text-center mb-6">
              Enter Access Code
            </h2>

            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6"
              >
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-green-700 mb-2">
                  Connection Successful!
                </h3>
                <p className="text-gray-600">
                  You are now connected to the internet. Enjoy your session!
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Input
                    type="text"
                    placeholder="Enter 6-character code"
                    value={code}
                    onChange={(e) => {
                      const value = e?.target?.value?.toUpperCase()?.replace(/[^A-Z]/g, '');
                      if (value?.length <= 6) {
                        setCode(value);
                        setError('');
                      }
                    }}
                    maxLength={6}
                    className="text-center text-2xl tracking-widest font-mono h-14"
                    disabled={loading}
                  />
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    6 uppercase letters (A-Z)
                  </p>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg"
                  >
                    <AlertCircle className="w-5 h-5" />
                    <span className="text-sm">{error}</span>
                  </motion.div>
                )}

                <Button
                  type="submit"
                  className="w-full h-12 text-lg bg-[#FF9800] hover:bg-[#F57C00] text-white"
                  disabled={loading || code?.length !== 6}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    'Connect'
                  )}
                </Button>
              </form>
            )}

            <div className="mt-6 pt-6 border-t text-center">
              <a
                href="/admin/login"
                className="text-sm text-[#1a237e] hover:text-[#FF9800] transition-colors"
              >
                Admin Login
              </a>
            </div>
          </Card>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
        >
          <Card className="p-6 bg-white/90 backdrop-blur hover:shadow-lg transition-shadow">
            <Shield className="w-12 h-12 text-[#FF9800] mb-4" />
            <h3 className="text-lg font-semibold mb-2">Secure Connection</h3>
            <p className="text-sm text-gray-600">
              Your connection is protected with enterprise-grade security
            </p>
          </Card>

          <Card className="p-6 bg-white/90 backdrop-blur hover:shadow-lg transition-shadow">
            <Zap className="w-12 h-12 text-[#FF9800] mb-4" />
            <h3 className="text-lg font-semibold mb-2">High-Speed Internet</h3>
            <p className="text-sm text-gray-600">
              Experience fast and reliable internet connectivity
            </p>
          </Card>

          <Card className="p-6 bg-white/90 backdrop-blur hover:shadow-lg transition-shadow">
            <CheckCircle className="w-12 h-12 text-[#FF9800] mb-4" />
            <h3 className="text-lg font-semibold mb-2">Easy Access</h3>
            <p className="text-sm text-gray-600">
              Simple one-time code authentication for quick connectivity
            </p>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
