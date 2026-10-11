/**
 * Google Sheets API Client Service for coDY Bauhaus Digital Infrastructure
 * Implemented following Google Workspace OAuth integration and API guidelines
 */

export interface GoogleSheetFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  createdTime?: string;
  webViewLink?: string;
  iconLink?: string;
  thumbnailLink?: string;
  starred?: boolean;
  owners?: Array<{
    displayName?: string;
    emailAddress?: string;
    photoLink?: string;
  }>;
}

export interface SheetTabProperty {
  sheetId: number;
  title: string;
  index: number;
  sheetType?: string;
  gridProperties?: {
    rowCount?: number;
    columnCount?: number;
    frozenRowCount?: number;
    frozenColumnCount?: number;
  };
}

export interface GoogleSpreadsheetMetadata {
  spreadsheetId: string;
  properties: {
    title: string;
    locale?: string;
    autoRecalc?: string;
    timeZone?: string;
  };
  sheets: Array<{
    properties: SheetTabProperty;
  }>;
  spreadsheetUrl?: string;
}

export interface SheetValueRange {
  range: string;
  majorDimension?: string;
  values?: (string | number | boolean | null)[][];
}

/**
 * List spreadsheet files from Google Drive
 */
export async function listGoogleSheets(
  accessToken: string,
  searchQuery: string = ''
): Promise<GoogleSheetFileItem[]> {
  let q = "mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false";
  if (searchQuery.trim()) {
    const escaped = searchQuery.replace(/'/g, "\\'");
    q += ` and name contains '${escaped}'`;
  }

  const url = new URL('https://www.googleapis.com/drive/v3/files');
  url.searchParams.set('q', q);
  url.searchParams.set(
    'fields',
    'files(id, name, mimeType, modifiedTime, createdTime, webViewLink, iconLink, thumbnailLink, owners, starred)'
  );
  url.searchParams.set('orderBy', 'modifiedTime desc');
  url.searchParams.set('pageSize', '30');

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to list spreadsheets (${response.status})`);
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Fetch detailed spreadsheet metadata (properties, sheets/tabs names)
 */
export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<GoogleSpreadsheetMetadata> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?includeGridData=false`;
  
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to retrieve spreadsheet metadata (${response.status})`);
  }

  return response.json();
}

/**
 * Fetch cell values for a given sheet and range
 */
export async function getSheetValues(
  accessToken: string,
  spreadsheetId: string,
  range: string
): Promise<SheetValueRange> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueRenderOption=FORMATTED_VALUE`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to retrieve spreadsheet values (${response.status})`);
  }

  return response.json();
}

/**
 * Create a new Google Spreadsheet
 */
export async function createSpreadsheet(
  accessToken: string,
  title: string,
  sheetTitle: string = 'Sheet1',
  initialData?: (string | number)[][]
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const payload: any = {
    properties: {
      title,
    },
    sheets: [
      {
        properties: {
          title: sheetTitle,
        },
      },
    ],
  };

  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to create spreadsheet (${response.status})`);
  }

  const result = await response.json();
  const spreadsheetId = result.spreadsheetId;

  // If initial rows provided, append them
  if (initialData && initialData.length > 0) {
    await updateSheetValues(accessToken, spreadsheetId, `${sheetTitle}!A1`, initialData);
  }

  return {
    spreadsheetId,
    spreadsheetUrl: result.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}

/**
 * Append row values to a spreadsheet
 */
export async function appendSheetValues(
  accessToken: string,
  spreadsheetId: string,
  range: string,
  values: (string | number | boolean)[][]
): Promise<any> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      range,
      majorDimension: 'ROWS',
      values,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to append values to spreadsheet (${response.status})`);
  }

  return response.json();
}

/**
 * Update cell values for a given range
 */
export async function updateSheetValues(
  accessToken: string,
  spreadsheetId: string,
  range: string,
  values: (string | number | boolean)[][]
): Promise<any> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      range,
      majorDimension: 'ROWS',
      values,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to update values in spreadsheet (${response.status})`);
  }

  return response.json();
}

/**
 * Rename spreadsheet
 */
export async function renameSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  newTitle: string
): Promise<void> {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${spreadsheetId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name: newTitle }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to rename spreadsheet (${response.status})`);
  }
}

/**
 * Move spreadsheet to trash / delete
 */
export async function deleteSpreadsheet(
  accessToken: string,
  spreadsheetId: string
): Promise<void> {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${spreadsheetId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ trashed: true }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Failed to move spreadsheet to trash (${response.status})`);
  }
}

/**
 * Export portfolio projects to a Google Sheet
 */
export async function exportProjectsToSpreadsheet(
  accessToken: string,
  projects: any[],
  customTitle?: string
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const title = customTitle || `coDY Projects Matrix // ${new Date().toISOString().split('T')[0]}`;
  
  const headers = [
    'PROJECT_ID',
    'TITLE',
    'TAGLINE',
    'CATEGORY',
    'TECH_STACK',
    'COLOR_ACCENT',
    'REPOSITORY_URL',
    'DESCRIPTION'
  ];

  const rows = projects.map(p => [
    p.id || '',
    p.title || '',
    p.tagline || '',
    p.category || '',
    Array.isArray(p.tech) ? p.tech.join(', ') : (p.tech || ''),
    p.color || '',
    p.link || '',
    p.description || ''
  ]);

  const initialData = [headers, ...rows];
  return createSpreadsheet(accessToken, title, 'Projects Matrix', initialData);
}

/**
 * Export skills matrix to a Google Sheet
 */
export async function exportSkillsToSpreadsheet(
  accessToken: string,
  skillsData: any,
  customTitle?: string
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const title = customTitle || `coDY Technical Competency Ledger // ${new Date().toISOString().split('T')[0]}`;
  
  const headers = [
    'CATEGORY',
    'SKILL_NODE',
    'LEVEL',
    'STATUS',
    'BAUHAUS_AXIOM'
  ];

  const rows: (string | number)[][] = [];

  if (Array.isArray(skillsData)) {
    skillsData.forEach(s => {
      rows.push([
        s.category || 'GENERAL',
        s.name || s.title || String(s),
        s.level ? `${s.level}%` : '90%',
        'ACTIVE PROTOCOL',
        'FORM FOLLOWS FUNCTION'
      ]);
    });
  } else if (typeof skillsData === 'object' && skillsData !== null) {
    Object.entries(skillsData).forEach(([category, items]) => {
      if (Array.isArray(items)) {
        items.forEach(item => {
          rows.push([
            category.toUpperCase(),
            String(item),
            '95%',
            'OPTIMIZED',
            'LESS IS MORE'
          ]);
        });
      }
    });
  }

  const initialData = [headers, ...rows];
  return createSpreadsheet(accessToken, title, 'Skills Matrix', initialData);
}
