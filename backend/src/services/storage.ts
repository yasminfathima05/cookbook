/*
  Storage service: resolves uploads to Firebase Storage using Admin SDK signed URLs.
  For production, consider pre-signed upload URLs from GCS/S3. Here we accept file buffer and write to bucket.
*/
import { getStorage } from 'firebase-admin/storage';
import { v4 as uuid } from 'uuid';

export async function uploadBufferToStorage(buffer: Buffer, contentType: string, folder: string): Promise<string> {
  const bucket = getStorage().bucket();
  const filename = `${folder}/${uuid()}`;
  const file = bucket.file(filename);
  await file.save(buffer, { contentType, resumable: false, public: true });
  await file.makePublic().catch(() => undefined);
  return `https://storage.googleapis.com/${bucket.name}/${filename}`;
}
