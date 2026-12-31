import { useEffect, useState } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '../lib/firebase';
import { Bell, X } from 'lucide-react';

export default function PushNotificationManager() {
  const [token, setToken] = useState<string | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [foregroundNotice, setForegroundNotice] = useState<{ title?: string; body?: string } | null>(null);

  const vapidKey = (import.meta as any).env?.VITE_FIREBASE_VAPID_KEY as string | undefined;
  const hasRealVapidKey = Boolean(vapidKey && !vapidKey.includes('YOUR_PUBLIC_VAPID_KEY'));
  const isSupportedEnv =
    hasRealVapidKey && Boolean(messaging) && typeof window !== 'undefined' && 'Notification' in window;

  useEffect(() => {
    if (!messaging || !isSupportedEnv) return;

    try {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log('Message received in foreground: ', payload);
        setForegroundNotice({
          title: payload.notification?.title,
          body: payload.notification?.body,
        });
      });

      return () => {
        if (typeof unsubscribe === 'function') unsubscribe();
      };
    } catch (err) {
      console.debug('Foreground messaging listener unavailable:', err);
    }
  }, [isSupportedEnv]);

  const requestPermission = async () => {
    if (!messaging || !isSupportedEnv || !vapidKey) return;

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        const currentToken = await getToken(messaging, {
          vapidKey
        });
        if (currentToken) {
          setToken(currentToken);
          console.log('FCM Token:', currentToken);
          setShowPrompt(false);
        }
      }
    } catch (err) {
      console.error('An error occurred while retrieving token. ', err);
    }
  };

  useEffect(() => {
    if (!isSupportedEnv) return;

    let hasPrompted = false;
    try {
      hasPrompted = Boolean(localStorage.getItem('fcm_prompted'));
    } catch {
      return;
    }

    if (!hasPrompted) {
      const timer = setTimeout(() => setShowPrompt(true), 5000);
      return () => clearTimeout(timer);
    }
  }, [isSupportedEnv]);

  if (foregroundNotice) {
    return (
      <div className="fixed bottom-24 right-8 z-[60] bg-bauhaus-yellow border-4 border-black p-6 hard-shadow max-w-sm">
        <button
          onClick={() => setForegroundNotice(null)}
          className="absolute -top-3 -right-3 bg-bauhaus-red text-white p-1 border-2 border-black"
        >
          <X size={16} />
        </button>
        <p className="font-black uppercase text-xs tracking-widest mb-1">
          {foregroundNotice.title || 'Update'}
        </p>
        <p className="text-sm font-bold leading-tight">
          {foregroundNotice.body || ''}
        </p>
      </div>
    );
  }

  if (!isSupportedEnv || !showPrompt || token) return null;

  return (
    <div className="fixed bottom-24 right-8 z-[60] bg-bauhaus-yellow border-4 border-black p-6 hard-shadow max-w-sm animate-bounce-subtle">
      <button 
        onClick={() => {
          setShowPrompt(false);
          try {
            localStorage.setItem('fcm_prompted', 'true');
          } catch {
            // Storage blocked in restricted WebViews
          }
        }}
        className="absolute -top-3 -right-3 bg-bauhaus-red text-white p-1 border-2 border-black"
      >
        <X size={16} />
      </button>
      <div className="flex gap-4 items-center">
        <div className="bg-black text-white p-3 rotate-3">
          <Bell size={24} />
        </div>
        <div>
          <p className="font-black uppercase text-xs tracking-widest mb-1">Stay Synchronized</p>
          <p className="text-sm font-bold leading-tight mb-3">Enable BAUHAUS push notifications for lab updates?</p>
          <button 
            onClick={requestPermission}
            className="w-full bg-black text-white py-2 font-black uppercase text-xs tracking-widest hover:bg-bauhaus-blue transition-colors"
          >
            Enable Access
          </button>
        </div>
      </div>
    </div>
  );
}
