export function isTokenExpired(expiresAt: number): boolean {
  // Add a 30-second buffer so we refresh proactively
  return Date.now() >= (expiresAt - 30) * 1000;
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    // Simple base64 decode for RN (no Buffer/atob in Hermes)
    const binary = padded.split('').map(c => c.charCodeAt(0)).join('');
    const decoded = decodeURIComponent(
      padded.split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}
