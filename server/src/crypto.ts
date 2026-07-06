import crypto from 'node:crypto';

// Demo stand-in for KMS envelope encryption. The key is generated per process
// (or taken from FLASHCASH_VAULT_KEY); in production this would be a KMS data key.
const KEY_ID = 'local-demo-key-v1';
const key = process.env.FLASHCASH_VAULT_KEY
  ? Buffer.from(process.env.FLASHCASH_VAULT_KEY, 'hex')
  : crypto.createHash('sha256').update('flash-cash-demo-only').digest();

export function encryptPii(plaintext: string): { blob: Buffer; keyId: string } {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return { blob: Buffer.concat([iv, tag, ct]), keyId: KEY_ID };
}

export function decryptPii(blob: Buffer): string {
  const iv = blob.subarray(0, 12);
  const tag = blob.subarray(12, 28);
  const ct = blob.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
}
