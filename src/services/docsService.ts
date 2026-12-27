/**
 * Google Docs API Client Service for coDY Bauhaus Digital Infrastructure
 * Implemented following Google Workspace OAuth integration and API guidelines
 */

export interface GoogleDocItem {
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

export interface GoogleDocStructuralElement {
  startIndex?: number;
  endIndex?: number;
  paragraph?: {
    elements?: Array<{
      startIndex?: number;
      endIndex?: number;
      textRun?: {
        content?: string;
        textStyle?: {
          bold?: boolean;
          italic?: boolean;
          underline?: boolean;
          strikethrough?: boolean;
          fontSize?: { magnitude: number; unit: string };
          foregroundColor?: { color?: { rgbColor?: { red?: number; green?: number; blue?: number } } };
          link?: { url: string };
        };
      };
    }>;
    paragraphStyle?: {
      namedStyleType?: string;
      alignment?: string;
    };
  };
  table?: {
    rows?: number;
    columns?: number;
    tableRows?: Array<{
      tableCells?: Array<{
        content?: GoogleDocStructuralElement[];
      }>;
    }>;
  };
  sectionBreak?: any;
}

export interface GoogleDocDetail {
  documentId: string;
  title: string;
  revisionId?: string;
  body?: {
    content?: GoogleDocStructuralElement[];
  };
  namedStyles?: any;
}

/**
 * List all Google Docs from user's Drive repository
 */
export async function listGoogleDocs(
  accessToken: string,
  options: {
    searchQuery?: string;
    pageSize?: number;
    pageToken?: string;
  } = {}
): Promise<{ docs: GoogleDocItem[]; nextPageToken?: string }> {
  if (!accessToken) throw new Error('Missing Google Docs access token');

  const { searchQuery, pageSize = 30, pageToken } = options;
  const queries: string[] = [
    "mimeType = 'application/vnd.google-apps.document'",
    'trashed = false'
  ];

  if (searchQuery && searchQuery.trim()) {
    const escaped = searchQuery.replace(/'/g, "\\'");
    queries.push(`name contains '${escaped}'`);
  }

  const q = queries.join(' and ');
  const url = new URL('https://www.googleapis.com/drive/v3/files');
  url.searchParams.set('q', q);
  url.searchParams.set(
    'fields',
    'nextPageToken, files(id, name, mimeType, modifiedTime, createdTime, webViewLink, iconLink, thumbnailLink, starred, owners(displayName, emailAddress, photoLink))'
  );
  url.searchParams.set('orderBy', 'modifiedTime desc');
  url.searchParams.set('pageSize', pageSize.toString());
  if (pageToken) url.searchParams.set('pageToken', pageToken);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Docs listing failed: ${res.status} - ${errText}`);
  }

  const data = await res.json();
  return {
    docs: data.files || [],
    nextPageToken: data.nextPageToken
  };
}

/**
 * Retrieve document content structure from Google Docs API v1
 */
export async function getGoogleDoc(
  accessToken: string,
  documentId: string
): Promise<GoogleDocDetail> {
  if (!accessToken) throw new Error('Missing Google Docs access token');
  if (!documentId) throw new Error('Document ID is required');

  const res = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to fetch document: ${res.status} - ${errText}`);
  }

  return await res.json();
}

/**
 * Extract plain text and structural summary from Google Docs JSON AST
 */
export function extractDocContentText(doc: GoogleDocDetail): {
  plainText: string;
  wordCount: number;
  characterCount: number;
  paragraphCount: number;
  headings: Array<{ level: string; text: string }>;
} {
  const content = doc.body?.content || [];
  let plainText = '';
  let paragraphCount = 0;
  const headings: Array<{ level: string; text: string }> = [];

  for (const element of content) {
    if (element.paragraph) {
      paragraphCount++;
      const styleType = element.paragraph.paragraphStyle?.namedStyleType || 'NORMAL_TEXT';
      let paraText = '';

      for (const el of element.paragraph.elements || []) {
        if (el.textRun?.content) {
          paraText += el.textRun.content;
        }
      }

      plainText += paraText;

      if (styleType.startsWith('HEADING') && paraText.trim()) {
        headings.push({ level: styleType, text: paraText.trim() });
      }
    }
  }

  const words = plainText.trim().split(/\s+/).filter(Boolean);
  return {
    plainText,
    wordCount: words.length,
    characterCount: plainText.length,
    paragraphCount,
    headings
  };
}

/**
 * Create a new Google Document
 */
export async function createGoogleDoc(
  accessToken: string,
  title: string,
  initialContent?: string
): Promise<GoogleDocDetail> {
  if (!accessToken) throw new Error('Missing Google Docs access token');

  const cleanTitle = title.trim() || 'Untitled Bauhaus Document';

  const res = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ title: cleanTitle })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to create Google Doc: ${res.status} - ${errText}`);
  }

  const createdDoc: GoogleDocDetail = await res.json();

  if (initialContent && initialContent.trim() && createdDoc.documentId) {
    try {
      await batchUpdateGoogleDoc(accessToken, createdDoc.documentId, [
        {
          insertText: {
            location: { index: 1 },
            text: initialContent
          }
        }
      ]);
    } catch (updateErr) {
      console.warn('Initial content insertion warning:', updateErr);
    }
  }

  return createdDoc;
}

/**
 * Execute batch updates on a Google Document
 */
export async function batchUpdateGoogleDoc(
  accessToken: string,
  documentId: string,
  requests: any[]
): Promise<any> {
  if (!accessToken) throw new Error('Missing Google Docs access token');
  if (!documentId) throw new Error('Document ID is required');
  if (!requests || requests.length === 0) return null;

  const res = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ requests })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to batch update document: ${res.status} - ${errText}`);
  }

  return await res.json();
}

/**
 * Append text to an existing Google Document
 */
export async function appendTextToGoogleDoc(
  accessToken: string,
  documentId: string,
  text: string
): Promise<any> {
  if (!accessToken) throw new Error('Missing Google Docs access token');
  if (!text) return null;

  // Use endOfSegmentLocation to append at the end of the document body
  return await batchUpdateGoogleDoc(accessToken, documentId, [
    {
      insertText: {
        endOfSegmentLocation: {
          segmentId: ''
        },
        text: `\n${text}`
      }
    }
  ]);
}

/**
 * Rename Google Document (via Drive API metadata)
 */
export async function renameGoogleDoc(
  accessToken: string,
  documentId: string,
  newTitle: string
): Promise<any> {
  if (!accessToken) throw new Error('Missing Google Docs access token');
  if (!newTitle.trim()) throw new Error('Title cannot be empty');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${documentId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name: newTitle.trim() })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to rename document: ${res.status} - ${errText}`);
  }

  return await res.json();
}

/**
 * Delete a Google Document (Moves to trash or removes via Drive API)
 */
export async function deleteGoogleDoc(
  accessToken: string,
  documentId: string
): Promise<boolean> {
  if (!accessToken) throw new Error('Missing Google Docs access token');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${documentId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to delete document: ${res.status} - ${errText}`);
  }

  return true;
}

/**
 * Export a Project Dossier directly to a new Google Doc
 */
export async function exportProjectToGoogleDoc(
  accessToken: string,
  project: {
    title: string;
    tagline: string;
    description: string;
    category: string;
    tech: string[];
    link?: string;
  }
): Promise<GoogleDocDetail> {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const title = `ARCHITECTURAL DOSSIER // ${project.title.toUpperCase()}`;

  const dossierContent = `
================================================================================
BAUHAUS PROTOCOL // ARCHITECTURAL PROJECT DOSSIER
NODE: ${project.title.toUpperCase()}
TIMESTAMP: ${timestamp} UTC
AUTHOR: Võ Duy Bình (coDY)
================================================================================

1. PROJECT TAXONOMY & CLASSIFICATION
--------------------------------------------------------------------------------
Name: ${project.title}
Category: ${project.category}
Tagline: ${project.tagline}
Repository / Gateway: ${project.link || 'https://github.com/DYBInh2k5'}

2. ARCHITECTURAL SYNOPSIS
--------------------------------------------------------------------------------
${project.description}

3. TECHNICAL STACK MATRIX
--------------------------------------------------------------------------------
${project.tech.map((t) => `• [SYSTEM COMPONENT] ${t}`).join('\n')}

4. BAUHAUS DESIGN EXECUTION
--------------------------------------------------------------------------------
• Structure: Rigid Grid Integrity & Functional Reductionism
• Color Spectrum: Bauhaus Primary Nodes (Red #FF0000, Blue #0000FF, Yellow #FFFF00)
• Typography: High-Weight Structural Sans-Serif Foundation
• State Philosophy: Form follows Function

5. INFRASTRUCTURE & DISPATCH
--------------------------------------------------------------------------------
Generated autonomously from coDY Bauhaus Neural Ecosystem.
Verified via Google Workspace Docs API v1.
================================================================================
`;

  return await createGoogleDoc(accessToken, title, dossierContent);
}

/**
 * Export coDY Structural Resume / CV to a Google Doc
 */
export async function exportResumeToGoogleDoc(
  accessToken: string,
  personalInfo: any,
  skills: any,
  experience: any[]
): Promise<GoogleDocDetail> {
  const timestamp = new Date().toISOString().substring(0, 10);
  const title = `CV // VÕ DUY BÌNH (coDY) - IT PM/BA/PO & SOFTWARE ENGINEER [${timestamp}]`;

  const resumeText = `
================================================================================
VÕ DUY BÌNH (coDY)
IT PM / BA / PO | Full-Stack & Flutter Developer | AI & Automation Builder
${personalInfo.location}
Email: ${personalInfo.email} | Phone: ${personalInfo.phone}
Portfolio: ${personalInfo.socials.portfolio} | CV Hub: ${personalInfo.socials.cvHub}
GitHub: ${personalInfo.socials.github} | LinkedIn: ${personalInfo.socials.linkedin}
================================================================================

I. PROFILE SUMMARY
--------------------------------------------------------------------------------
Final-year Software Engineering student at Hoa Sen University (GPA ${personalInfo.gpa},
expected graduation ${personalInfo.expectedGraduation}) combining IT PM/BA/PO delivery,
full-stack & Flutter development, and n8n/RAG AI workflow automation.

II. EDUCATION
--------------------------------------------------------------------------------
• ${personalInfo.education}
• Expected Graduation: ${personalInfo.expectedGraduation} | GPA: ${personalInfo.gpa}
• Languages: ${personalInfo.languages.join(' | ')}
• Certifications: ${(personalInfo.certifications || ['MOS (Microsoft Office Specialist)']).join(' | ')}

III. SKILLS & TECH STACK
--------------------------------------------------------------------------------
• PM / BA / PO: ${(skills.pm_ba || []).join(', ')}
• Web / Mobile / Backend / DB: ${(skills.tech || []).join(', ')}
• AI & Automation: ${(skills.ai || []).join(', ')}
• QA / Data & Office: ${(skills.qa_data || []).join(', ')}

IV. PROFESSIONAL EXPERIENCE & CHRONOLOGY
--------------------------------------------------------------------------------
${experience
  .map(
    (exp) => `
[${exp.period}] - ${exp.role}
Organization: ${exp.company}
Overview: ${exp.description}
`
  )
  .join('\n')}

V. TECH ECOSYSTEM & KEY COMPETENCIES
--------------------------------------------------------------------------------
• ${(personalInfo.techEcosystem || ['Microsoft (M365, Azure)', 'Google Workspace', 'Apple / iOS']).join(' | ')}
• MOS (Microsoft Office Specialist) | IELTS 6.0

================================================================================
Generated via coDY Portfolio System // Google Docs Studio Protocol
`;

  return await createGoogleDoc(accessToken, title, resumeText);
}

/**
 * Export Gemini AI Chat Transcript to a Google Doc
 */
export async function exportChatToGoogleDoc(
  accessToken: string,
  sessionTitle: string,
  messages: Array<{ role: string; content: string; timestamp?: string }>
): Promise<GoogleDocDetail> {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const title = `AI TRANSCRIPT // ${sessionTitle.toUpperCase()} [${new Date().toISOString().substring(0, 10)}]`;

  const transcriptText = `
================================================================================
GEMINI AI CONVERSATION TRANSCRIPT
SESSION: ${sessionTitle}
RECORDED: ${timestamp} UTC
PROTOCOL: Google Docs Workspace Dispatch
================================================================================

${messages
  .map(
    (m, i) => `
[#${i + 1}] SENDER: ${m.role === 'user' ? 'USER OPERATOR' : 'GEMINI NEURAL AGENT'}
${m.timestamp ? `TIME: ${m.timestamp}\n` : ''}CONTENT:
${m.content}
--------------------------------------------------------------------------------
`
  )
  .join('\n')}

================================================================================
End of Transmission Transcript
`;

  return await createGoogleDoc(accessToken, title, transcriptText);
}
