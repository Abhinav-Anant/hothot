import axios, { AxiosInstance } from 'axios';

export interface MikrotikConfig {
  host: string;
  username: string;
  password: string;
  useHttps?: boolean;
}

interface HotspotUser {
  name: string;
  password: string;
  profile?: string;
  comment?: string;
  'limit-uptime'?: string;
  'limit-bytes-total'?: string;
}

interface HotspotProfile {
  name: string;
  'rate-limit'?: string;
  'session-timeout'?: string;
  'shared-users'?: number;
}

interface ActiveSession {
  '.id': string;
  server: string;
  user: string;
  address: string;
  'mac-address': string;
  'login-by': string;
  uptime: string;
  'idle-time': string;
  'keepalive-timeout': string;
  'bytes-in': string;
  'bytes-out': string;
  'packets-in': string;
  'packets-out': string;
}

export class MikrotikAPI {
  private client: AxiosInstance;
  private config: MikrotikConfig;

  constructor(config: MikrotikConfig) {
    this.config = config;
    const protocol = config?.useHttps ? 'https' : 'http';
    const baseURL = `${protocol}://${config?.host}/rest`;

    this.client = axios.create({
      baseURL,
      auth: {
        username: config?.username ?? '',
        password: config?.password ?? '',
      },
      headers: {
        'Content-Type': 'application/json',
      },
      // For testing with self-signed certificates
      httpsAgent: config?.useHttps ? new (require('https').Agent)({
        rejectUnauthorized: false,
      }) : undefined,
      timeout: 10000,
    });
  }

  // Test connection to MikroTik
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client?.get('/system/identity');
      return response?.status === 200;
    } catch (error) {
      console.error('MikroTik connection test failed:', error);
      return false;
    }
  }

  // Create a hotspot user profile with speed limits
  async createHotspotProfile(profile: HotspotProfile): Promise<any> {
    try {
      const response = await this.client?.put('/ip/hotspot/user/profile', profile);
      return response?.data;
    } catch (error) {
      console.error('Failed to create hotspot profile:', error);
      throw error;
    }
  }

  // Get all hotspot profiles
  async getHotspotProfiles(): Promise<any[]> {
    try {
      const response = await this.client?.get('/ip/hotspot/user/profile');
      return response?.data ?? [];
    } catch (error) {
      console.error('Failed to get hotspot profiles:', error);
      return [];
    }
  }

  // Create a hotspot user (code)
  async createHotspotUser(user: HotspotUser): Promise<any> {
    try {
      const response = await this.client?.put('/ip/hotspot/user', user);
      return response?.data;
    } catch (error) {
      console.error('Failed to create hotspot user:', error);
      throw error;
    }
  }

  // Get all hotspot users
  async getHotspotUsers(): Promise<any[]> {
    try {
      const response = await this.client?.get('/ip/hotspot/user');
      return response?.data ?? [];
    } catch (error) {
      console.error('Failed to get hotspot users:', error);
      return [];
    }
  }

  // Remove a hotspot user
  async removeHotspotUser(userId: string): Promise<void> {
    try {
      await this.client?.delete(`/ip/hotspot/user/${userId}`);
    } catch (error) {
      console.error('Failed to remove hotspot user:', error);
      throw error;
    }
  }

  // Get active hotspot sessions
  async getActiveSessions(): Promise<ActiveSession[]> {
    try {
      const response = await this.client?.get('/ip/hotspot/active');
      return response?.data ?? [];
    } catch (error) {
      console.error('Failed to get active sessions:', error);
      return [];
    }
  }

  // Disconnect a specific session
  async disconnectSession(sessionId: string): Promise<void> {
    try {
      await this.client?.delete(`/ip/hotspot/active/${sessionId}`);
    } catch (error) {
      console.error('Failed to disconnect session:', error);
      throw error;
    }
  }

  // Get system resources
  async getSystemResources(): Promise<any> {
    try {
      const response = await this.client?.get('/system/resource');
      return response?.data?.[0] ?? {};
    } catch (error) {
      console.error('Failed to get system resources:', error);
      return {};
    }
  }
}

// Create MikroTik API instance with router configuration
export function createMikrotikAPI(config: MikrotikConfig): MikrotikAPI {
  return new MikrotikAPI(config);
}

// Legacy singleton instance for backward compatibility
let mikrotikInstance: MikrotikAPI | null = null;

export function getMikrotikAPI(): MikrotikAPI {
  if (!mikrotikInstance) {
    mikrotikInstance = new MikrotikAPI({
      host: process.env.MIKROTIK_HOST ?? '192.168.10.1',
      username: process.env.MIKROTIK_USERNAME ?? 'Spiderlink',
      password: process.env.MIKROTIK_PASSWORD ?? 'SpiderSpider@321',
      useHttps: false,
    });
  }
  return mikrotikInstance;
}
