/**
 * Google Gmail API Client Service for coDY Bauhaus Digital Infrastructure
 * Implemented following Google Workspace OAuth integration guidelines
 */

export interface GmailMessageHeader {
  name: string;
  value: string;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  snippet?: string;
  historyId?: string;
  internalDate?: string;
  labelIds?: string[];
  from?: string;
  to?: string;
  subject?: string;
  date?: string;
}

export interface GmailMessageDetail extends GmailMessageSummary {
  payload?: {
    partId?: string;
    mimeType?: string;
    filename?: string;
    headers?: GmailMessageHeader[];
    body?: {
      size?: number;
      data?: string;
    };
    parts?: any[];
  };
  decodedBody?: string;
}

export interface GmailLabelItem {
  id: string;
  name: string;
  messageListVisibility?: string;
  labelListVisibility?: string;
  type?: string;
  messagesTotal?: number;
  messagesUnread?: number;
}

/**
 * Base64url encode a string for Gmail API
 */
function base64UrlEncode(str: string): string {
  // Use UTF-8 encoding safely
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Base64url decode a string from Gmail API
 */
function base64UrlDecode(str: string): string {
  try {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch (e) {
    return str;
  }
}

/**
 * Extract plain text or html from Gmail payload parts
 */
export function extractMessageBody(payload: any): string {
  if (!payload) return '';

  // Direct body data
  if (payload.body?.data) {
    return base64UrlDecode(payload.body.data);
  }

  // Recursive search in parts
  if (payload.parts && Array.isArray(payload.parts)) {
    // Look for text/plain first
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return base64UrlDecode(part.body.data);
      }
    }
    // Look for text/html second
    for (const part of payload.parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        return base64UrlDecode(part.body.data);
      }
    }
    // Nested multipart search
    for (const part of payload.parts) {
      if (part.parts) {
        const nested = extractMessageBody(part);
        if (nested) return nested;
      }
    }
  }

  return '';
}

/**
 * Extract header value by name
 */
export function getHeader(headers: GmailMessageHeader[] | undefined, name: string): string {
  if (!headers) return '';
  const match = headers.find(h => h.name.toLowerCase() === name.toLowerCase());
  return match?.value || '';
}

/**
 * List message IDs and summaries from Gmail
 */
export async function listGmailMessages(
  accessToken: string,
  options: {
    query?: string;
    maxResults?: number;
    labelIds?: string[];
    pageToken?: string;
  } = {}
): Promise<{ messages: GmailMessageSummary[]; nextPageToken?: string; resultSizeEstimate?: number }> {
  const url = new URL('https://gmail.googleapis.com/gmail/v1/users/me/messages');
  if (options.query) url.searchParams.set('q', options.query);
  url.searchParams.set('maxResults', String(options.maxResults || 20));
  if (options.labelIds && options.labelIds.length > 0) {
    options.labelIds.forEach(id => url.searchParams.append('labelIds', id));
  }
  if (options.pageToken) url.searchParams.set('pageToken', options.pageToken);

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to list emails (${response.status})`);
  }

  const data = await response.json();
  const rawList: Array<{ id: string; threadId: string }> = data.messages || [];

  // Fetch headers for each message summary in parallel (limit to batch of 15)
  const summaries: GmailMessageSummary[] = await Promise.all(
    rawList.slice(0, 15).map(async (item) => {
      try {
        const metaRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        if (metaRes.ok) {
          const detail = await metaRes.json();
          const headers: GmailMessageHeader[] = detail.payload?.headers || [];
          return {
            id: detail.id,
            threadId: detail.threadId,
            snippet: detail.snippet,
            internalDate: detail.internalDate,
            labelIds: detail.labelIds || [],
            from: getHeader(headers, 'From'),
            to: getHeader(headers, 'To'),
            subject: getHeader(headers, 'Subject') || '(No Subject)',
            date: getHeader(headers, 'Date'),
          };
        }
      } catch (_) {}
      return { id: item.id, threadId: item.threadId, subject: '(Loading...)' };
    })
  );

  return {
    messages: summaries,
    nextPageToken: data.nextPageToken,
    resultSizeEstimate: data.resultSizeEstimate,
  };
}

/**
 * Fetch full email message detail including body
 */
export async function getGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessageDetail> {
  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to retrieve email (${response.status})`);
  }

  const detail = await response.json();
  const headers: GmailMessageHeader[] = detail.payload?.headers || [];
  const decodedBody = extractMessageBody(detail.payload);

  return {
    id: detail.id,
    threadId: detail.threadId,
    snippet: detail.snippet,
    internalDate: detail.internalDate,
    labelIds: detail.labelIds || [],
    from: getHeader(headers, 'From'),
    to: getHeader(headers, 'To'),
    subject: getHeader(headers, 'Subject') || '(No Subject)',
    date: getHeader(headers, 'Date'),
    payload: detail.payload,
    decodedBody,
  };
}

/**
 * Fetch all available Gmail labels
 */
export async function listGmailLabels(accessToken: string): Promise<GmailLabelItem[]> {
  const url = 'https://gmail.googleapis.com/gmail/v1/users/me/labels';

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to list labels (${response.status})`);
  }

  const data = await response.json();
  return data.labels || [];
}

/**
 * Send an email via Gmail API
 */
export async function sendGmailMessage(
  accessToken: string,
  to: string,
  subject: string,
  bodyText: string
): Promise<{ id: string; threadId: string }> {
  // Construct RFC 2822 formatted raw message
  const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
  const messageParts = [
    `To: ${to}`,
    `Subject: ${utf8Subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    bodyText,
  ];
  const rawMessage = messageParts.join('\r\n');
  const encodedRaw = base64UrlEncode(rawMessage);

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: encodedRaw }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to send email (${response.status})`);
  }

  return response.json();
}

/**
 * Create a draft in Gmail
 */
export async function createGmailDraft(
  accessToken: string,
  to: string,
  subject: string,
  bodyText: string
): Promise<{ id: string }> {
  const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
  const messageParts = [
    `To: ${to}`,
    `Subject: ${utf8Subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    '',
    bodyText,
  ];
  const rawMessage = messageParts.join('\r\n');
  const encodedRaw = base64UrlEncode(rawMessage);

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: { raw: encodedRaw },
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to create draft (${response.status})`);
  }

  return response.json();
}

/**
 * Move message to Trash
 */
export async function trashGmailMessage(
  accessToken: string,
  messageId: string
): Promise<void> {
  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/trash`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to trash email (${response.status})`);
  }
}

/**
 * Toggle Star or Read state on message
 */
export async function toggleMessageLabel(
  accessToken: string,
  messageId: string,
  addLabelIds: string[] = [],
  removeLabelIds: string[] = []
): Promise<any> {
  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/modify`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      addLabelIds,
      removeLabelIds,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to modify email labels (${response.status})`);
  }

  return response.json();
}
