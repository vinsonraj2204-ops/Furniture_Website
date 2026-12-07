/**
 * Tiny non-cryptographic password hash for the demo auth flow.
 * This is NOT secure — it only avoids storing plaintext passwords
 * in localStorage. Real apps must hash server-side.
 */
export async function hashPassword(input: string): Promise<string> {
  const data = new TextEncoder().encode(`nook::${input}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
