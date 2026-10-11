# Project Architecture - coDY Portfolio

This document outlines the technical architecture and organization of the coDY Portfolio application.

## Tech Stack

- **Framework:** React 18+
- **Build Tool:** Vite
- **Server:** Express (Node.js) via `tsx`
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Modern Bauhaus Aesthetic)
- **Animations:** Framer Motion (`motion/react`)
- **Backend Services:** Firebase (FireStore, Auth, Storage, Remote Config, Cloud Functions, Messaging)
- **Internationalization:** i18next (`react-i18next`)
- **Email:** Nodemailer (SMTP/Gmail)

## Project Structure

```text
/
├── firebase/               # Firebase Cloud Functions and setup
├── public/                 # Static assets and Service Workers
│   └── profile_cody.jpg    # Main profile picture
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Navbar.tsx      # Global navigation
│   │   ├── Footer.tsx      # Dynamic footer with social links
│   │   └── PushNotificationManager.tsx # Firebase Messaging UI
│   ├── pages/              # Main route views
│   │   ├── Home.tsx        # Bauhaus-style landing page
│   │   └── ...             # Other modular pages
│   ├── hooks/              # Custom React Hooks (Remote Config, etc.)
│   ├── lib/                # Shared libraries (Firebase init)
│   ├── constants.ts        # CENTRAL DATA STORE (SSoT)
│   ├── App.tsx             # Main routing, layout, and Global Maintenance mode
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles and Tailwind imports
├── server.ts               # Express Backend (API routes + Vite Middleware)
├── firestore.rules         # Security Rules for Firestore
├── metadata.json           # App metadata and permissions
└── package.json            # Dependencies and scripts (Full-stack)
```

## Architectural Design Patterns

### 1. Hybrid Full-Stack (Express + Vite)
The application uses an Express server to handle backend logic (like sending secure emails via Nodemailer) while serving the React frontend using Vite middleware in development or static serving in production.

### 2. Firebase Integration (The Brain)
- **Firestore:** Structured data storage for contacts and blog posts.
- **Auth:** Google Identity for administrative access.
- **Remote Config:** Dynamic control over UI (e.g., Maintenance Mode, Theme Accents).
- **Messaging (FCM):** Push notifications for real-time engagement.
- **App Check:** reCAPTCHA v3 protection for backend resources.
- **Cloud Functions:** Serverless logic for image processing and automated responses.

### 3. Bauhaus Aesthetic System
- **Grid-Based Layouts:** Strong use of borders and geometric alignment.
- **Strict Color Palette:** `bauhaus-red`, `bauhaus-yellow`, `bauhaus-blue`, and `bauhaus-black`.
- **High Contrast:** Heavy use of black borders and shadows.

### 4. Internationalization (i18n)
- **Bilingual Core:** Support for English (`en`) and Vietnamese (`vi`) using `i18next`.
- **Dynamic Translation:** Language switching without page reload, persisting user preference.
- **Centralized Locales:** Translations stored in `/public/locales/` (standard) or `src/locales/` (optimized).

### 6. Google Workspace Integrations (Drive API v3 & Docs API v1)
- **OAuth 2.0 Scopes:** Authorized Drive and Docs scopes (`https://www.googleapis.com/auth/documents`, `documents.readonly`, `drive`, `drive.file`, etc.) integrated through Firebase GoogleAuthProvider.
- **Client-Side Token Security:** In-memory token caching (`cachedAccessToken`) without local storage persistence, obeying least privilege and Google security guidelines.
- **Drive Service (`src/services/driveService.ts`):** Real-time file query, folder creation, multipart upload, star toggling, and markdown dossier generation.
- **Docs Service (`src/services/docsService.ts`):** Structural AST parsing, document creation, batchUpdate append operations, automated architectural dossier and curriculum vitae publication, and deletion.
- **Mandatory Confirmation Gate:** `DriveConfirmationModal.tsx` and `DocsConfirmationModal.tsx` enforce high-contrast explicit operator confirmation before any mutating or destructive actions.

## Data Flow
1. **Static Content:** Defined in `constants.ts` for speed and SEO.
2. **Dynamic Content:** Fetched from Firestore via Firebase SDK.
3. **Workspace Drive & Docs Vault:** Browser queries Google Workspace endpoints (`docs.googleapis.com/v1`, `drive.googleapis.com/v3`) using in-memory Bearer tokens.
4. **Backend Logic:** Frontend calls `/api/*` endpoints on the Express server.
5. **Real-time:** FCM push notifications and Firestore `onSnapshot` listeners.
