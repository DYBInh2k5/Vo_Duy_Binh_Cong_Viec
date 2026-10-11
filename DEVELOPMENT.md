# Development Roadmap & Changelog

This document tracks the evolution of the coDY Portfolio project from its initial generation to its current state.

## 2026-10-08: Version 3.1.0 (Google Workspace Docs Studio Integration)
### Major Additions
- **Google Workspace Docs Integration:**
  - Configured Google Docs OAuth scopes (`documents`, `documents.readonly`) merged with existing Drive scopes.
  - Implemented `src/services/docsService.ts` supporting document retrieval, AST structural element extraction, creation, batchUpdate appending, and renaming.
  - Built `src/components/GoogleDocsStudio.tsx` with live text reader, word/character/paragraph telemetry, and automated publication templates.
  - Added automated generators for **Architectural Project Dossiers** and **Structural CV/Resume** directly to Google Docs.
  - Built `src/components/DocsConfirmationModal.tsx` enforcing mandatory operator confirmation on mutations and deletions.
  - Integrated chat session dispatch to Google Docs from `src/components/AIAssistant.tsx`.
  - Added `/docs` route, Navbar links, and Command Palette shortcuts.

## 2026-10-08: Version 3.0.0 (Google Workspace Drive Integration & Cloud Vault)
### Major Additions
- **Google Workspace Drive Integration:**
  - Configured OAuth 2.0 with all required Drive scopes (`drive`, `drive.file`, `drive.metadata`, etc.) for project `gen-lang-client-0881280765`.
  - Added in-memory token management in `src/lib/firebase.ts` and `src/context/AuthContext.tsx`.
  - Built `src/services/driveService.ts` supporting file querying, recursive folder browsing, multipart uploads, and quota telemetry.
  - Built `src/components/GoogleDriveExplorer.tsx` with dual Grid/List views, search filters, and file actions.
  - Implemented `src/components/DriveConfirmationModal.tsx` for strict user confirmation on destructive deletion operations.
  - Built dedicated `/drive` page (`src/pages/GoogleDrive.tsx`) and integrated Drive shortcuts into `Navbar`, `UserProfileModal`, and `AIAssistant` chat export.

## 2026-05-06: Version 2.1.0 (Internationalization & UI Refinement)
### Updates
- **Internationalization (i18n):** Integrated `react-i18next` for bilingual support (English/Vietnamese). Migrated hardcoded strings to translation files.
- **UI Refinement:**
    - Refactored Hero headers across all pages for better legibility and responsive scaling.
    - Removed legacy "INFRASTRUCTURE" background text overlay to reduce visual noise.
    - Optimized Bauhaus grid layouts and shadow effects.
- **Maintenance:** Updated all project documentation to reflect the current state of the application.

## 2026-05-04: Version 2.0.0 (Full-Stack & Firebase)
### Major Transitions
- **Full-Stack Architecture:** Migrated from SPA to a hybrid Express + Vite server. This enables secure backend operations like SMTP email handling via Nodemailer.
- **Backend Sync:** Integrated `server.ts` to handle `/api/contact` requests, ensuring reliable email transmission to `binhvo20055@gmail.com`.
- **Firebase God-Mode:** 
    - **App Check:** Implemented reCAPTCHA v3 protection to secure the Firebase SDK.
    - **Remote Config:** Added a global maintenance mode and dynamic theme control.
    - **Messaging:** Set up FCM for push notifications (Background + Foreground support).
    - **Cloud Functions:** Drafted serverless triggers for contact processing and image optimization.
- **Security:** Hardened `firestore.rules` to prevent unauthorized access while allowing public contact form submissions.

## 2026-05-03: Version 1.3.0
### Updates
- **Deployment Prep:** Added `vercel.json` to handle SPA routing (rewrites to `index.html`).
- **Documentation:** Initial documentation suite (Architecture, Database, Roadmap).

## 2026-05-03: Version 1.1.0
### Updates
- **Project Expansion:** Added three new specialized projects:
    - AI Video Generation Studio
    - Neural Network Monitor
    - Cyber-Physical Security Interface.
- **Assets:** Successfully integrated the user-provided profile picture (`/profile_cody.jpg`) and moved it to the standard `public/` directory for production serving.
- **Identity:** Updated `PERSONAL_INFO` constant with correct LinkedIn links and Vietnamese social media handles.

## 2026-05-03: Version 1.0.0
### Initial Release
- **Core Architecture:** Implemented React + Vite + Tailwind foundation.
- **Design:** Established the Bauhaus Aesthetic (Red/Blue/Yellow/Black).
- **Navigation:** Multi-page layout (Home, About, Projects, Experience, Capabilities, Playground, Contact).
- **Animations:** Integrated Framer Motion for smooth Bauhaus box entrances.

## Future Plans
- [ ] Integration with a Headless CMS (Contentful/Sanity).
- [ ] Multilingual support (Vietnamese/English toggle).
- [ ] Dark mode toggle (Bauhaus Dark variant).
