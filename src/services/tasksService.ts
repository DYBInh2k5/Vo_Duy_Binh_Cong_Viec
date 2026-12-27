export interface GoogleTaskList {
  kind?: string;
  id: string;
  etag?: string;
  title: string;
  updated?: string;
  selfLink?: string;
}

export interface GoogleTaskItem {
  kind?: string;
  id: string;
  etag?: string;
  title: string;
  updated?: string;
  selfLink?: string;
  parent?: string;
  position?: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string; // RFC 3339 timestamp
  completed?: string; // RFC 3339 timestamp
  deleted?: boolean;
  hidden?: boolean;
  links?: {
    type?: string;
    description?: string;
    link?: string;
  }[];
  webViewLink?: string;
}

export interface CreateTaskPayload {
  title: string;
  notes?: string;
  due?: string; // RFC 3339 e.g. "2026-11-15T00:00:00.000Z"
  status?: 'needsAction' | 'completed';
}

export interface UpdateTaskPayload {
  title?: string;
  notes?: string;
  due?: string | null;
  status?: 'needsAction' | 'completed';
  completed?: string | null;
}

const TASKS_API_BASE = 'https://tasks.googleapis.com/tasks/v1';

export class TasksApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'TasksApiError';
    this.status = status;
  }
}

async function tasksFetch<T>(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  if (!accessToken) {
    throw new TasksApiError('Missing OAuth access token. Please sign in with Google.', 401);
  }

  const res = await fetch(`${TASKS_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const message = errBody?.error?.message || `Google Tasks API error (HTTP ${res.status})`;
    throw new TasksApiError(message, res.status);
  }

  if (res.status === 204) {
    return {} as T;
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : {}) as T;
}

// --- TaskLists ---

export const listTaskLists = async (accessToken: string): Promise<GoogleTaskList[]> => {
  const data = await tasksFetch<{ items?: GoogleTaskList[] }>(
    '/users/@me/lists?maxResults=100',
    accessToken
  );
  return data.items || [];
};

export const createTaskList = async (
  accessToken: string,
  title: string
): Promise<GoogleTaskList> => {
  return tasksFetch<GoogleTaskList>('/users/@me/lists', accessToken, {
    method: 'POST',
    body: JSON.stringify({ title: title.trim() }),
  });
};

export const updateTaskList = async (
  accessToken: string,
  taskListId: string,
  title: string
): Promise<GoogleTaskList> => {
  return tasksFetch<GoogleTaskList>(
    `/users/@me/lists/${encodeURIComponent(taskListId)}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ title: title.trim() }),
    }
  );
};

export const deleteTaskList = async (
  accessToken: string,
  taskListId: string
): Promise<void> => {
  await tasksFetch<void>(
    `/users/@me/lists/${encodeURIComponent(taskListId)}`,
    accessToken,
    {
      method: 'DELETE',
    }
  );
};

// --- Tasks ---

export const listTasks = async (
  accessToken: string,
  taskListId: string,
  showCompleted = true
): Promise<GoogleTaskItem[]> => {
  const params = new URLSearchParams({
    maxResults: '100',
    showCompleted: String(showCompleted),
    showHidden: String(showCompleted),
  });
  const data = await tasksFetch<{ items?: GoogleTaskItem[] }>(
    `/lists/${encodeURIComponent(taskListId)}/tasks?${params.toString()}`,
    accessToken
  );
  return (data.items || []).filter(item => !item.deleted);
};

export const createTask = async (
  accessToken: string,
  taskListId: string,
  payload: CreateTaskPayload
): Promise<GoogleTaskItem> => {
  const body: Record<string, any> = {
    title: payload.title.trim(),
    status: payload.status || 'needsAction',
  };
  if (payload.notes && payload.notes.trim()) {
    body.notes = payload.notes.trim();
  }
  if (payload.due) {
    body.due = payload.due;
  }

  return tasksFetch<GoogleTaskItem>(
    `/lists/${encodeURIComponent(taskListId)}/tasks`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(body),
    }
  );
};

export const updateTask = async (
  accessToken: string,
  taskListId: string,
  taskId: string,
  payload: UpdateTaskPayload
): Promise<GoogleTaskItem> => {
  return tasksFetch<GoogleTaskItem>(
    `/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
};

export const deleteTask = async (
  accessToken: string,
  taskListId: string,
  taskId: string
): Promise<void> => {
  await tasksFetch<void>(
    `/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    accessToken,
    {
      method: 'DELETE',
    }
  );
};

export const clearCompletedTasks = async (
  accessToken: string,
  taskListId: string
): Promise<void> => {
  await tasksFetch<void>(
    `/lists/${encodeURIComponent(taskListId)}/clear`,
    accessToken,
    {
      method: 'POST',
    }
  );
};
