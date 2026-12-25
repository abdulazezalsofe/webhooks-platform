import {
  DecryptCommand,
  GenerateDataKeyCommand,
  KMSClient,
} from '@aws-sdk/client-kms';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import {
  ServiceUnavailableException,
  type OnModuleDestroy,
} from '@nestjs/common';
import type { KeyProtectionConfiguration } from '../../config/environment.js';

export interface KeyContext {
  organizationId: string;
  resourceId: string;
  versionId: string;
  purpose: 'source-hmac' | 'destination-hmac';
}
export interface ProtectedSecret {
  ciphertext: Buffer;
  nonce: Buffer;
  tag: Buffer;
  wrappedKey: Buffer;
  keyRef: string;
  algorithm: 'aes-256-gcm-v1';
}

function contextFields(context: KeyContext): Record<string, string> {
  return {
    organizationId: context.organizationId,
    resourceId: context.resourceId,
    versionId: context.versionId,
    purpose: context.purpose,
  };
}
function aad(context: KeyContext): Buffer {
  return Buffer.from(JSON.stringify(contextFields(context)), 'utf8');
}
function encrypt(key: Buffer, plaintext: Buffer, associated: Buffer) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  cipher.setAAD(associated);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return { ciphertext, nonce, tag: cipher.getAuthTag() };
}
function decrypt(
  key: Buffer,
  ciphertext: Buffer,
  nonce: Buffer,
  tag: Buffer,
  associated: Buffer,
): Buffer {
  const cipher = createDecipheriv('aes-256-gcm', key, nonce);
  cipher.setAAD(associated);
  cipher.setAuthTag(tag);
  return Buffer.concat([cipher.update(ciphertext), cipher.final()]);
}

export class KeyProtection implements OnModuleDestroy {
  private readonly kms?: KMSClient;

  constructor(private readonly config: KeyProtectionConfiguration) {
    if (config.kind === 'aws-kms')
      this.kms = new KMSClient({ region: config.region, maxAttempts: 2 });
  }

  async protect(
    plaintext: Buffer,
    context: KeyContext,
  ): Promise<ProtectedSecret> {
    let key: Buffer | undefined;
    try {
      let wrappedKey: Buffer;
      let keyRef: string;
      if (this.config.kind === 'local') {
        key = randomBytes(32);
        const wrappingKey = Buffer.from(this.config.key, 'base64');
        try {
          const wrapped = encrypt(wrappingKey, key, aad(context));
          wrappedKey = Buffer.concat([
            wrapped.nonce,
            wrapped.tag,
            wrapped.ciphertext,
          ]);
        } finally {
          wrappingKey.fill(0);
        }
        keyRef = 'local-v1';
      } else if (this.config.kind === 'aws-kms' && this.kms) {
        const result = await this.kms.send(
          new GenerateDataKeyCommand({
            KeyId: this.config.keyId,
            KeySpec: 'AES_256',
            EncryptionContext: contextFields(context),
          }),
          { abortSignal: AbortSignal.timeout(3000) },
        );
        if (!result.Plaintext || !result.CiphertextBlob) throw new Error();
        key = Buffer.from(result.Plaintext);
        result.Plaintext.fill(0);
        wrappedKey = Buffer.from(result.CiphertextBlob);
        keyRef = this.config.keyId;
      } else throw new Error();
      if (key.length !== 32) throw new Error();
      return {
        ...encrypt(key, plaintext, aad(context)),
        wrappedKey,
        keyRef,
        algorithm: 'aes-256-gcm-v1',
      };
    } catch {
      throw new ServiceUnavailableException('Key protection unavailable');
    } finally {
      key?.fill(0);
    }
  }

  async reveal(secret: ProtectedSecret, context: KeyContext): Promise<Buffer> {
    let key: Buffer | undefined;
    try {
      if (secret.algorithm !== 'aes-256-gcm-v1') throw new Error();
      if (this.config.kind === 'local' && secret.keyRef === 'local-v1') {
        const wrappingKey = Buffer.from(this.config.key, 'base64');
        try {
          key = decrypt(
            wrappingKey,
            secret.wrappedKey.subarray(28),
            secret.wrappedKey.subarray(0, 12),
            secret.wrappedKey.subarray(12, 28),
            aad(context),
          );
        } finally {
          wrappingKey.fill(0);
        }
      } else if (
        this.config.kind === 'aws-kms' &&
        this.kms &&
        secret.keyRef === this.config.keyId
      ) {
        const result = await this.kms.send(
          new DecryptCommand({
            KeyId: this.config.keyId,
            CiphertextBlob: secret.wrappedKey,
            EncryptionContext: contextFields(context),
          }),
          { abortSignal: AbortSignal.timeout(3000) },
        );
        if (!result.Plaintext) throw new Error();
        key = Buffer.from(result.Plaintext);
        result.Plaintext.fill(0);
      } else throw new Error();
      if (key.length !== 32) throw new Error();
      return decrypt(
        key,
        secret.ciphertext,
        secret.nonce,
        secret.tag,
        aad(context),
      );
    } catch {
      throw new ServiceUnavailableException('Key protection unavailable');
    } finally {
      key?.fill(0);
    }
  }

  onModuleDestroy(): void {
    this.kms?.destroy();
  }
}
