/*
Purpose: Firebase Storage helpers for file uploads.
*/
import { getStorageBucket } from '../config/firebase';
import { v4 as uuid } from 'uuid';

export async function uploadBufferToStorage(buffer: Buffer, contentType: string, folder: string): Promise<string> {
  const bucket = getStorageBucket();
  const fileName = `${folder}/${uuid()}`;
  const file = bucket.file(fileName);
  await file.save(buffer, { contentType, public: true, metadata: { cacheControl: 'no-store' } });
  const [url] = await file.getSignedUrl({ action: 'read', expires: Date.now() + 1000 * 60 * 60 * 24 * 365 });
  return url;
}
