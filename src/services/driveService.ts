/**
 * Google Drive API Client Service for coDY Portfolio & Bauhaus Ecosystem
 * Built under Google Workspace OAuth integration guidelines
 */

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  iconLink?: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  parents?: string[];
  starred?: boolean;
  shared?: boolean;
  owners?: Array<{
    displayName?: string;
    emailAddress?: string;
    photoLink?: string;
  }>;
}

export interface DriveAboutInfo {
  user?: {
    displayName?: string;
    emailAddress?: string;
    photoLink?: string;
  };
  storageQuota?: {
    limit?: string;
    usage?: string;
    usageInDrive?: string;
    usageInDriveTrash?: string;
  };
}

/**
 * List files from Google Drive
 */
export async function listDriveFiles(
  accessToken: string,
  options: {
    folderId?: string;
    searchQuery?: string;
    mimeTypeFilter?: string;
    pageSize?: number;
    pageToken?: string;
  } = {}
): Promise<{ files: DriveFileItem[]; nextPageToken?: string }> {
  if (!accessToken) throw new Error('Missing Google Drive access token');

  const { folderId, searchQuery, mimeTypeFilter, pageSize = 30, pageToken } = options;

  const queries: string[] = ['trashed = false'];

  if (folderId) {
    queries.push(`'${folderId}' in parents`);
  }

  if (searchQuery && searchQuery.trim()) {
    const escaped = searchQuery.trim().replace(/'/g, "\\'");
    queries.push(`name contains '${escaped}'`);
  }

  if (mimeTypeFilter && mimeTypeFilter !== 'all') {
    if (mimeTypeFilter === 'folder') {
      queries.push(`mimeType = 'application/vnd.google-apps.folder'`);
    } else if (mimeTypeFilter === 'document') {
      queries.push(`(mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/pdf' or mimeType contains 'text/')`);
    } else if (mimeTypeFilter === 'spreadsheet') {
      queries.push(`mimeType = 'application/vnd.google-apps.spreadsheet'`);
    } else if (mimeTypeFilter === 'presentation') {
      queries.push(`mimeType = 'application/vnd.google-apps.presentation'`);
    } else if (mimeTypeFilter === 'image') {
      queries.push(`mimeType contains 'image/'`);
    } else if (mimeTypeFilter === 'video') {
      queries.push(`mimeType contains 'video/'`);
    }
  }

  const q = queries.join(' and ');
  const fields = 'nextPageToken,files(id,name,mimeType,size,modifiedTime,iconLink,thumbnailLink,webViewLink,webContentLink,parents,starred,shared,owners(displayName,emailAddress,photoLink))';
  const url = new URL('https://www.googleapis.com/drive/v3/files');
  url.searchParams.set('q', q);
  url.searchParams.set('fields', fields);
  url.searchParams.set('pageSize', String(pageSize));
  url.searchParams.set('orderBy', 'folder,modifiedTime desc');
  if (pageToken) url.searchParams.set('pageToken', pageToken);

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Google Drive API error (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  return {
    files: data.files || [],
    nextPageToken: data.nextPageToken,
  };
}

/**
 * Get Google Drive user & storage quota info
 */
export async function getDriveAbout(accessToken: string): Promise<DriveAboutInfo> {
  if (!accessToken) throw new Error('Missing Google Drive access token');

  const url = 'https://www.googleapis.com/drive/v3/about?fields=user(displayName,emailAddress,photoLink),storageQuota(limit,usage,usageInDrive,usageInDriveTrash)';
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to load Drive info: ${err}`);
  }

  return res.json();
}

/**
 * Create a new folder in Google Drive
 */
export async function createDriveFolder(
  accessToken: string,
  name: string,
  parentId?: string
): Promise<DriveFileItem> {
  if (!accessToken) throw new Error('Missing Google Drive access token');

  const metadata: Record<string, any> = {
    name: name.trim() || 'Untitled Folder',
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  const res = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to create folder: ${err}`);
  }

  return res.json();
}

/**
 * Upload a file to Google Drive using multipart upload
 */
export async function uploadDriveFile(
  accessToken: string,
  file: File,
  parentId?: string
): Promise<DriveFileItem> {
  if (!accessToken) throw new Error('Missing Google Drive access token');

  const metadata: Record<string, any> = {
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  const boundary = '-------BauhausDriveBoundary' + Date.now();
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const reader = new FileReader();
  const fileData = await new Promise<ArrayBuffer>((resolve, reject) => {
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });

  const metadataPart = `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}`;
  const mediaHeader = `${delimiter}Content-Type: ${file.type || 'application/octet-stream'}\r\n\r\n`;

  const enc = new TextEncoder();
  const metadataBuffer = enc.encode(metadataPart);
  const mediaHeaderBuffer = enc.encode(mediaHeader);
  const closeBuffer = enc.encode(closeDelimiter);

  const combined = new Uint8Array(
    metadataBuffer.byteLength +
    mediaHeaderBuffer.byteLength +
    fileData.byteLength +
    closeBuffer.byteLength
  );

  let offset = 0;
  combined.set(metadataBuffer, offset);
  offset += metadataBuffer.byteLength;
  combined.set(mediaHeaderBuffer, offset);
  offset += mediaHeaderBuffer.byteLength;
  combined.set(new Uint8Array(fileData), offset);
  offset += fileData.byteLength;
  combined.set(closeBuffer, offset);

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: combined,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Upload failed: ${err}`);
  }

  return res.json();
}

/**
 * Create a text or markdown document directly in Google Drive
 */
export async function createDriveTextFile(
  accessToken: string,
  filename: string,
  content: string,
  mimeType = 'text/markdown',
  parentId?: string
): Promise<DriveFileItem> {
  if (!accessToken) throw new Error('Missing Google Drive access token');

  const metadata: Record<string, any> = {
    name: filename,
    mimeType,
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  const boundary = '-------BauhausTextFileBoundary' + Date.now();
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const body = 
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${mimeType}; charset=UTF-8\r\n\r\n` +
    content +
    closeDelimiter;

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to create text document: ${err}`);
  }

  return res.json();
}

/**
 * Delete a file or folder from Google Drive
 * CAUTION: Destructive operation requiring explicit user confirmation
 */
export async function deleteDriveFile(
  accessToken: string,
  fileId: string
): Promise<void> {
  if (!accessToken) throw new Error('Missing Google Drive access token');
  if (!fileId) throw new Error('Missing fileId to delete');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok && res.status !== 204) {
    const err = await res.text();
    throw new Error(`Failed to delete file from Google Drive: ${err}`);
  }
}

/**
 * Move file to trash (safer alternative)
 */
export async function trashDriveFile(
  accessToken: string,
  fileId: string
): Promise<DriveFileItem> {
  if (!accessToken) throw new Error('Missing Google Drive access token');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ trashed: true }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to move file to trash: ${err}`);
  }

  return res.json();
}

/**
 * Toggle starred state of a file in Google Drive
 */
export async function toggleStarDriveFile(
  accessToken: string,
  fileId: string,
  currentlyStarred: boolean
): Promise<DriveFileItem> {
  if (!accessToken) throw new Error('Missing Google Drive access token');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ starred: !currentlyStarred }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to toggle star: ${err}`);
  }

  return res.json();
}

/**
 * Format bytes into human readable string (KB, MB, GB)
 */
export function formatBytes(bytesStr?: string | number): string {
  if (!bytesStr) return '0 B';
  const bytes = typeof bytesStr === 'string' ? parseInt(bytesStr, 10) : bytesStr;
  if (isNaN(bytes) || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
