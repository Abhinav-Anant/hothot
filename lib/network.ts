/**
 * Network ID utility functions.
 * Network IDs are stored as metadata on routers for organizational purposes.
 * The actual VPN service (e.g., ZeroTier) must be configured separately on the host machine.
 */

/**
 * Validate network ID format (16 hex characters)
 */
export function isValidNetworkId(networkId: string): boolean {
  return /^[a-fA-F0-9]{16}$/.test(networkId);
}
