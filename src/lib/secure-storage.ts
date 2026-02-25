const STORAGE_KEY_SALT = 'brydge::zustand::v1';

async function getKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(STORAGE_KEY_SALT),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode('zustand'),
      iterations: 100_000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encrypt(value: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await getKey();

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(value)
  );

  return JSON.stringify({
    iv: Array.from(iv),
    data: Array.from(new Uint8Array(encrypted))
  });
}

async function decrypt(value: string): Promise<string> {
  const parsed = JSON.parse(value);
  const key = await getKey();

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(parsed.iv) },
    key,
    new Uint8Array(parsed.data)
  );

  return new TextDecoder().decode(decrypted);
}

export const encryptedStorage = {
  async getItem(name: string): Promise<string | null> {
    const raw = localStorage.getItem(name);
    if (!raw) return null;
    return decrypt(raw);
  },

  async setItem(name: string, value: string): Promise<void> {
    const encrypted = await encrypt(value);
    localStorage.setItem(name, encrypted);
  },

  async removeItem(name: string): Promise<void> {
    localStorage.removeItem(name);
  }
};
