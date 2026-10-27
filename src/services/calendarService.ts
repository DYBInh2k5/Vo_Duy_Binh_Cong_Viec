/**
 * Google Calendar API v3 Service for coDY Bauhaus Digital Infrastructure
 * Implemented following Google Workspace OAuth integration guidelines
 */

export interface GoogleCalendarListItem {
  id: string;
  summary: string;
  description?: string;
  primary?: boolean;
  timeZone?: string;
  backgroundColor?: string;
  foregroundColor?: string;
  selected?: boolean;
  accessRole?: string;
}

export interface CalendarDateTime {
  dateTime?: string; // ISO 8601 string, e.g. 2026-10-27T14:00:00+07:00
  date?: string;     // YYYY-MM-DD for all-day events
  timeZone?: string;
}

export interface CalendarAttendee {
  email: string;
  displayName?: string;
  responseStatus?: 'needsAction' | 'declined' | 'tentative' | 'accepted';
  optional?: boolean;
  self?: boolean;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: CalendarDateTime;
  end: CalendarDateTime;
  htmlLink?: string;
  status?: 'confirmed' | 'tentative' | 'cancelled';
  hangoutLink?: string; // Google Meet video call link
  attendees?: CalendarAttendee[];
  creator?: {
    email?: string;
    displayName?: string;
    self?: boolean;
  };
  organizer?: {
    email?: string;
    displayName?: string;
    self?: boolean;
  };
  colorId?: string;
  recurrence?: string[];
  created?: string;
  updated?: string;
}

export interface CreateEventInput {
  summary: string;
  description?: string;
  location?: string;
  startDateTime: string; // ISO string
  endDateTime: string;   // ISO string
  isAllDay?: boolean;
  startDate?: string;    // YYYY-MM-DD
  endDate?: string;      // YYYY-MM-DD
  attendees?: string[];  // Email addresses
  createMeetLink?: boolean;
  colorId?: string;
}

/**
 * List all calendars the user is subscribed to or owns
 */
export async function listCalendars(accessToken: string): Promise<GoogleCalendarListItem[]> {
  const url = 'https://www.googleapis.com/calendar/v3/users/me/calendarList';
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch calendars (${response.status})`);
  }

  const data = await response.json();
  return data.items || [];
}

export interface ListEventsOptions {
  calendarId?: string;
  timeMin?: string;
  timeMax?: string;
  maxResults?: number;
  q?: string;
  singleEvents?: boolean;
  orderBy?: 'startTime' | 'updated';
}

/**
 * List events from a specific calendar
 */
export async function listEvents(
  accessToken: string,
  options: ListEventsOptions = {}
): Promise<GoogleCalendarEvent[]> {
  const calendarId = encodeURIComponent(options.calendarId || 'primary');
  const url = new URL(`https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events`);

  url.searchParams.set('singleEvents', String(options.singleEvents !== false));
  url.searchParams.set('orderBy', options.orderBy || 'startTime');
  url.searchParams.set('maxResults', String(options.maxResults || 50));

  if (options.timeMin) {
    url.searchParams.set('timeMin', options.timeMin);
  }
  if (options.timeMax) {
    url.searchParams.set('timeMax', options.timeMax);
  }
  if (options.q?.trim()) {
    url.searchParams.set('q', options.q.trim());
  }

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch calendar events (${response.status})`);
  }

  const data = await response.json();
  return data.items || [];
}

/**
 * Get a single event by ID
 */
export async function getEvent(
  accessToken: string,
  calendarId: string = 'primary',
  eventId: string
): Promise<GoogleCalendarEvent> {
  const calId = encodeURIComponent(calendarId);
  const evId = encodeURIComponent(eventId);
  const url = `https://www.googleapis.com/calendar/v3/calendars/${calId}/events/${evId}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch event (${response.status})`);
  }

  return response.json();
}

/**
 * Create a new event on a calendar
 */
export async function createEvent(
  accessToken: string,
  calendarId: string = 'primary',
  input: CreateEventInput
): Promise<GoogleCalendarEvent> {
  const calId = encodeURIComponent(calendarId);
  const url = new URL(`https://www.googleapis.com/calendar/v3/calendars/${calId}/events`);
  
  if (input.createMeetLink) {
    url.searchParams.set('conferenceDataVersion', '1');
  }

  const requestBody: Record<string, any> = {
    summary: input.summary,
    description: input.description || '',
    location: input.location || '',
  };

  if (input.colorId) {
    requestBody.colorId = input.colorId;
  }

  if (input.isAllDay && input.startDate && input.endDate) {
    requestBody.start = { date: input.startDate };
    requestBody.end = { date: input.endDate };
  } else {
    requestBody.start = { dateTime: input.startDateTime };
    requestBody.end = { dateTime: input.endDateTime };
  }

  if (input.attendees && input.attendees.length > 0) {
    requestBody.attendees = input.attendees.map(email => ({ email: email.trim() }));
  }

  if (input.createMeetLink) {
    requestBody.conferenceData = {
      createRequest: {
        requestId: `meet-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' }
      }
    };
  }

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to create calendar event (${response.status})`);
  }

  return response.json();
}

/**
 * Update an existing event (requires prior user confirmation dialog)
 */
export async function updateEvent(
  accessToken: string,
  calendarId: string = 'primary',
  eventId: string,
  input: CreateEventInput
): Promise<GoogleCalendarEvent> {
  const calId = encodeURIComponent(calendarId);
  const evId = encodeURIComponent(eventId);
  const url = `https://www.googleapis.com/calendar/v3/calendars/${calId}/events/${evId}`;

  const requestBody: Record<string, any> = {
    summary: input.summary,
    description: input.description || '',
    location: input.location || '',
  };

  if (input.colorId) {
    requestBody.colorId = input.colorId;
  }

  if (input.isAllDay && input.startDate && input.endDate) {
    requestBody.start = { date: input.startDate };
    requestBody.end = { date: input.endDate };
  } else {
    requestBody.start = { dateTime: input.startDateTime };
    requestBody.end = { dateTime: input.endDateTime };
  }

  if (input.attendees) {
    requestBody.attendees = input.attendees.map(email => ({ email: email.trim() }));
  }

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to update calendar event (${response.status})`);
  }

  return response.json();
}

/**
 * Delete an event (Destructive operation - requires mandatory user confirmation dialog)
 */
export async function deleteEvent(
  accessToken: string,
  calendarId: string = 'primary',
  eventId: string
): Promise<boolean> {
  const calId = encodeURIComponent(calendarId);
  const evId = encodeURIComponent(eventId);
  const url = `https://www.googleapis.com/calendar/v3/calendars/${calId}/events/${evId}`;

  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok && response.status !== 204 && response.status !== 404) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to delete calendar event (${response.status})`);
  }

  return true;
}

/**
 * Natural language Quick Add event
 * e.g., "Meeting with client at 3pm tomorrow"
 */
export async function quickAddEvent(
  accessToken: string,
  calendarId: string = 'primary',
  text: string
): Promise<GoogleCalendarEvent> {
  const calId = encodeURIComponent(calendarId);
  const url = new URL(`https://www.googleapis.com/calendar/v3/calendars/${calId}/events/quickAdd`);
  url.searchParams.set('text', text);

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to quick-add event (${response.status})`);
  }

  return response.json();
}

/**
 * Generate iCalendar (.ics) content for downloading
 */
export function generateIcsContent(event: GoogleCalendarEvent): string {
  const formatDate = (isoStr?: string, isDateOnly?: boolean) => {
    if (!isoStr) return '';
    if (isDateOnly) {
      return isoStr.replace(/-/g, '');
    }
    const d = new Date(isoStr);
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const isAllDay = !event.start.dateTime && !!event.start.date;
  const dtStart = isAllDay 
    ? `DTSTART;VALUE=DATE:${formatDate(event.start.date, true)}`
    : `DTSTART:${formatDate(event.start.dateTime)}`;
  const dtEnd = isAllDay 
    ? `DTEND;VALUE=DATE:${formatDate(event.end.date, true)}`
    : `DTEND:${formatDate(event.end.dateTime)}`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//coDY Bauhaus Digital Infrastructure//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@cody.bauhaus`,
    `DTSTAMP:${formatDate(new Date().toISOString())}`,
    dtStart,
    dtEnd,
    `SUMMARY:${event.summary || 'Scheduled Protocol'}`,
    event.description ? `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}` : '',
    event.location ? `LOCATION:${event.location}` : '',
    event.hangoutLink ? `URL:${event.hangoutLink}` : '',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean).join('\r\n');
}
