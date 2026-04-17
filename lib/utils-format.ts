/**
 * Format bytes to human-readable format
 */
export function formatBytes(bytes: number | bigint | string): string {
  const numBytes = typeof bytes === 'bigint' ? Number(bytes) : typeof bytes === 'string' ? parseInt(bytes ?? '0', 10) : bytes ?? 0;
  
  if (numBytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(numBytes) / Math.log(k));
  
  return `${(numBytes / Math.pow(k, i))?.toFixed(2)} ${sizes?.[i]}`;
}

/**
 * Format seconds to human-readable duration
 */
export function formatDuration(seconds: number | string): string {
  const numSeconds = typeof seconds === 'string' ? parseInt(seconds ?? '0', 10) : seconds ?? 0;
  
  const hours = Math.floor(numSeconds / 3600);
  const minutes = Math.floor((numSeconds % 3600) / 60);
  const secs = numSeconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
}

/**
 * Format date to relative time
 */
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const target = typeof date === 'string' ? new Date(date) : date;
  const diffMs = now?.getTime() - target?.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}
