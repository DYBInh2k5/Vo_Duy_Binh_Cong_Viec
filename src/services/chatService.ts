export interface ChatSpace {
  name: string; // e.g., "spaces/AAA..."
  type?: 'ROOM' | 'DM' | 'SPACE' | 'GROUP_CHAT' | 'DIRECT_MESSAGE' | 'TYPE_UNSPECIFIED';
  spaceType?: 'SPACE' | 'GROUP_CHAT' | 'DIRECT_MESSAGE' | 'SPACE_TYPE_UNSPECIFIED';
  displayName?: string;
  singleUserBotDm?: boolean;
  threaded?: boolean;
  spaceThreadingState?: 'THREADED_MESSAGES' | 'GROUPED_MESSAGES' | 'UNTHREADED_MESSAGES';
  spaceHistoryState?: string;
  externalUserAllowed?: boolean;
  createTime?: string;
  lastActiveTime?: string;
  membershipCount?: {
    joinedDirectHumanUserCount?: number;
    joinedGroupCount?: number;
  };
  spaceDetails?: {
    description?: string;
    guidelines?: string;
  };
  spaceUri?: string;
}

export interface ChatEmojiReactionSummary {
  emoji?: {
    unicode?: string;
    customEmoji?: {
      uid?: string;
      name?: string;
      emojiName?: string;
    };
  };
  reactionCount?: number;
}

export interface ChatMessage {
  name: string; // e.g., "spaces/AAA.../messages/BBB..."
  sender?: {
    name?: string;
    displayName?: string;
    type?: 'HUMAN' | 'BOT' | 'TYPE_UNSPECIFIED';
    domainId?: string;
  };
  createTime?: string;
  lastUpdateTime?: string;
  text?: string;
  formattedText?: string;
  thread?: {
    name?: string;
    threadKey?: string;
  };
  space?: {
    name?: string;
    type?: string;
    displayName?: string;
  };
  emojiReactionSummaries?: ChatEmojiReactionSummary[];
  threadReply?: boolean;
}

export interface ChatMember {
  name: string;
  state?: 'JOINED' | 'INVITED' | 'NOT_A_MEMBER';
  role?: 'ROLE_MEMBER' | 'ROLE_MANAGER' | 'ROLE_ASSISTANT_MANAGER';
  createTime?: string;
  member?: {
    name?: string;
    displayName?: string;
    type?: 'HUMAN' | 'BOT';
    domainId?: string;
  };
}

export interface ChatReaction {
  name: string;
  user?: {
    name?: string;
    displayName?: string;
    type?: string;
  };
  emoji?: {
    unicode?: string;
  };
}

export const CHAT_PROJECT_ID = 'gen-lang-client-0881280765';
export const CHAT_CONSOLE_CONFIG_URL = `https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=${CHAT_PROJECT_ID}`;

export class ChatApiError extends Error {
  status: number;
  code: 'CHAT_APP_NOT_CONFIGURED' | 'WORKSPACE_REQUIRED' | 'UNAUTHORIZED' | 'API_ERROR';
  consoleUrl?: string;

  constructor(
    message: string,
    status: number,
    code: 'CHAT_APP_NOT_CONFIGURED' | 'WORKSPACE_REQUIRED' | 'UNAUTHORIZED' | 'API_ERROR' = 'API_ERROR',
    consoleUrl?: string
  ) {
    super(message);
    this.name = 'ChatApiError';
    this.status = status;
    this.code = code;
    this.consoleUrl = consoleUrl;
  }
}

const CHAT_API_BASE = 'https://chat.googleapis.com/v1';

async function chatFetch<T>(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  if (!accessToken) {
    throw new ChatApiError('Missing OAuth access token. Please sign in with Google Workspace.', 401, 'UNAUTHORIZED');
  }

  const res = await fetch(`${CHAT_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const rawMsg: string = errBody?.error?.message || `Google Chat API error (HTTP ${res.status})`;

    // Detect the explicit 404 Chat App not configured condition documented in Google Chat API
    if (
      res.status === 404 ||
      rawMsg.toLowerCase().includes('google chat app not found') ||
      rawMsg.toLowerCase().includes('configure the app in the google cloud console')
    ) {
      throw new ChatApiError(
        rawMsg,
        res.status,
        'CHAT_APP_NOT_CONFIGURED',
        CHAT_CONSOLE_CONFIG_URL
      );
    }

    if (res.status === 401) {
      throw new ChatApiError(rawMsg, 401, 'UNAUTHORIZED');
    }

    if (
      res.status === 403 &&
      (rawMsg.toLowerCase().includes('consumer') ||
        rawMsg.toLowerCase().includes('workspace') ||
        rawMsg.toLowerCase().includes('permission') ||
        rawMsg.toLowerCase().includes('not enabled'))
    ) {
      throw new ChatApiError(rawMsg, 403, 'WORKSPACE_REQUIRED', CHAT_CONSOLE_CONFIG_URL);
    }

    throw new ChatApiError(rawMsg, res.status, 'API_ERROR');
  }

  if (res.status === 204) {
    return {} as T;
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : {}) as T;
}

export const listSpaces = async (
  accessToken: string,
  pageSize = 50
): Promise<ChatSpace[]> => {
  const data = await chatFetch<{ spaces?: ChatSpace[] }>(
    `/spaces?pageSize=${pageSize}`,
    accessToken
  );
  return data.spaces || [];
};

export const createSpace = async (
  accessToken: string,
  displayName: string,
  description?: string
): Promise<ChatSpace> => {
  const body: Record<string, any> = {
    spaceType: 'SPACE',
    displayName: displayName.trim(),
  };

  if (description && description.trim()) {
    body.spaceDetails = { description: description.trim() };
  }

  return chatFetch<ChatSpace>('/spaces', accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
};

export const deleteSpace = async (
  accessToken: string,
  spaceName: string
): Promise<void> => {
  await chatFetch<void>(`/${spaceName}`, accessToken, {
    method: 'DELETE',
  });
};

export const listMessages = async (
  accessToken: string,
  spaceName: string,
  pageSize = 50
): Promise<ChatMessage[]> => {
  const params = new URLSearchParams({
    pageSize: String(pageSize),
    orderBy: 'createTime desc',
  });
  const data = await chatFetch<{ messages?: ChatMessage[] }>(
    `/${spaceName}/messages?${params.toString()}`,
    accessToken
  );
  // Reverse so chronological order flows top-to-bottom in chat stream
  return (data.messages || []).slice().reverse();
};

export const sendMessage = async (
  accessToken: string,
  spaceName: string,
  text: string,
  threadName?: string
): Promise<ChatMessage> => {
  const body: Record<string, any> = {
    text,
  };
  if (threadName) {
    body.thread = { name: threadName };
  }
  const query = threadName ? '?messageReplyOption=REPLY_MESSAGE_FALLBACK_TO_NEW_THREAD' : '';
  return chatFetch<ChatMessage>(`/${spaceName}/messages${query}`, accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
};

export const updateMessage = async (
  accessToken: string,
  messageName: string,
  text: string
): Promise<ChatMessage> => {
  return chatFetch<ChatMessage>(
    `/${messageName}?updateMask=text`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ text }),
    }
  );
};

export const deleteMessage = async (
  accessToken: string,
  messageName: string
): Promise<void> => {
  await chatFetch<void>(`/${messageName}`, accessToken, {
    method: 'DELETE',
  });
};

export const listMembers = async (
  accessToken: string,
  spaceName: string
): Promise<ChatMember[]> => {
  const data = await chatFetch<{ memberships?: ChatMember[] }>(
    `/${spaceName}/members?pageSize=100`,
    accessToken
  );
  return data.memberships || [];
};

export const addReaction = async (
  accessToken: string,
  messageName: string,
  unicodeEmoji: string
): Promise<ChatReaction> => {
  return chatFetch<ChatReaction>(`/${messageName}/reactions`, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      emoji: { unicode: unicodeEmoji },
    }),
  });
};
