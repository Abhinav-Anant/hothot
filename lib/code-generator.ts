/**
 * Generate random 6-character uppercase alphabetic codes
 */
export function generateCode(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += letters?.charAt(Math.floor(Math.random() * letters?.length));
  }
  return code;
}

/**
 * Generate multiple unique codes
 */
export async function generateUniqueCodes(
  count: number,
  existingCodes: string[]
): Promise<string[]> {
  const codes: string[] = [];
  const codeSet = new Set(existingCodes ?? []);

  while (codes?.length < count) {
    const code = generateCode();
    if (!codeSet?.has(code)) {
      codes?.push(code);
      codeSet?.add(code);
    }
  }

  return codes;
}

/**
 * Convert speed string to MikroTik format
 * e.g., "5" -> "5M/5M", "unlimited" -> "unlimited"
 */
export function formatSpeedLimit(downloadSpeed: string, uploadSpeed?: string): string {
  if (downloadSpeed === 'unlimited') {
    return 'unlimited';
  }
  
  const upload = uploadSpeed ?? downloadSpeed;
  return `${uploadSpeed}M/${downloadSpeed}M`;
}
