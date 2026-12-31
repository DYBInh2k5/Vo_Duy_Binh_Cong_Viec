import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const SESSION_KEY = 'cody_analytics_session_id';

let memorySessionId: string | null = null;

const getSessionId = (): string => {
  if (typeof window === 'undefined') return 'server';
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    if (!memorySessionId) {
      memorySessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);
    }
    return memorySessionId;
  }
};

export const useTracking = () => {
  const location = useLocation();

  useEffect(() => {
    const handlePageView = async () => {
      const pagePath = location.pathname.substring(0, 500);
      const pageTitle = (document.title || 'coDY Portfolio').substring(0, 500);
      const sessionId = getSessionId().substring(0, 200);
      const rawReferrer = typeof document !== 'undefined' ? document.referrer || 'none' : 'none';
      const referrer = rawReferrer.substring(0, 2500);

      // Generate a clean valid document ID
      const viewId = 'view_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);

      try {
        await setDoc(doc(db, 'page_views', viewId), {
          pagePath,
          pageTitle,
          timestamp: serverTimestamp(),
          sessionId,
          referrer,
        });
      } catch (error) {
        // Handle firestore constraint validation tracking errors silently on client to avoid blocking user flow
        console.error('[Telemetry] Page navigation log failed:', error);
      }
    };

    // Debounce slightly to ensure page title is updated by any component useSEO hook
    const timer = setTimeout(() => {
      handlePageView();
    }, 600);

    return () => clearTimeout(timer);
  }, [location.pathname]);
};
