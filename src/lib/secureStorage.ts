/**
 * Secure Storage Utility
 *
 * Uses Web Crypto API to encrypt sensitive data before storing in localStorage.
 * This provides a layer of protection for API keys stored in the browser.
 *
 * Note: This is not foolproof security - a determined attacker with access to
 * the browser can still extract keys. For production, consider server-side
 * key management or OAuth flows.
 */

// Encryption key derivation salt (constant, not secret)
const SALT = 'indemnification-architect-v1';

// Encryption algorithm
const ALGORITHM = 'AES-GCM';

/**
 * Derive an encryption key from a password/seed
 */
async function deriveKey(seed: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(seed),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(SALT),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: ALGORITHM, length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Get or create a device-specific seed for encryption
 * This seed is stored in localStorage (not sessionStorage) so keys persist
 */
function getDeviceSeed(): string {
  const SEED_KEY = 'ia_device_seed';
  let seed = localStorage.getItem(SEED_KEY);

  if (!seed) {
    // Generate a random seed for this device/browser
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    seed = Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    localStorage.setItem(SEED_KEY, seed);
  }

  return seed;
}

/**
 * Encrypt a string value
 */
async function encrypt(plaintext: string): Promise<string> {
  const seed = getDeviceSeed();
  const key = await deriveKey(seed);
  const encoder = new TextEncoder();

  // Generate random IV for each encryption
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const ciphertext = await crypto.subtle.encrypt(
    { name: ALGORITHM, iv },
    key,
    encoder.encode(plaintext)
  );

  // Combine IV + ciphertext and encode as base64
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.length);

  return btoa(String.fromCharCode(...combined));
}

/**
 * Decrypt a string value
 */
async function decrypt(encryptedData: string): Promise<string> {
  try {
    const seed = getDeviceSeed();
    const key = await deriveKey(seed);

    // Decode base64
    const combined = Uint8Array.from(atob(encryptedData), (c) => c.charCodeAt(0));

    // Extract IV and ciphertext
    const iv = combined.slice(0, 12);
    const ciphertext = combined.slice(12);

    const plaintext = await crypto.subtle.decrypt(
      { name: ALGORITHM, iv },
      key,
      ciphertext
    );

    return new TextDecoder().decode(plaintext);
  } catch {
    // If decryption fails, return empty string
    return '';
  }
}

/**
 * Store an encrypted value in localStorage
 */
export async function setSecureItem(key: string, value: string): Promise<void> {
  const encrypted = await encrypt(value);
  localStorage.setItem(`ia_secure_${key}`, encrypted);
}

/**
 * Retrieve and decrypt a value from localStorage
 */
export async function getSecureItem(key: string): Promise<string | null> {
  const encrypted = localStorage.getItem(`ia_secure_${key}`);
  if (!encrypted) return null;

  const decrypted = await decrypt(encrypted);
  return decrypted || null;
}

/**
 * Remove an encrypted value from localStorage
 */
export function removeSecureItem(key: string): void {
  localStorage.removeItem(`ia_secure_${key}`);
}

/**
 * Check if a secure item exists (without decrypting)
 */
export function hasSecureItem(key: string): boolean {
  return localStorage.getItem(`ia_secure_${key}`) !== null;
}

/**
 * Get all secure item keys (for debugging/management)
 */
export function listSecureKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('ia_secure_')) {
      keys.push(key.replace('ia_secure_', ''));
    }
  }
  return keys;
}

/**
 * Clear all secure items
 */
export function clearAllSecureItems(): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('ia_secure_')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((key) => localStorage.removeItem(key));
}
