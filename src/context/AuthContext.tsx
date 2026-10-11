import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { 
  auth, 
  loginWithGoogle as firebaseLoginWithGoogle, 
  logout as firebaseLogout, 
  getAccessToken as getFirebaseAccessToken,
  db 
} from '../lib/firebase';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { playSound } from '../lib/audio';

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  bio?: string;
  starredProjects: string[];
  customNotes?: string;
  themePreference?: string;
  localePreference?: string;
  updatedAt?: any;
}

export interface ChatSessionData {
  id: string;
  userId: string;
  title: string;
  role: string;
  model: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    sources?: Array<{ title: string; url: string }>;
    timestamp?: string;
  }>;
  updatedAt?: any;
}

interface AuthContextType {
  user: User | null | undefined;
  userProfile: UserProfileData | null;
  loading: boolean;
  accessToken: string | null;
  isDriveConnected: boolean;
  isDocsConnected: boolean;
  getAccessToken: () => Promise<string | null>;
  loginWithGoogle: () => Promise<string | null>;
  logout: () => Promise<void>;
  toggleStarProject: (projectId: string) => Promise<boolean>;
  saveUserChat: (session: { id?: string; title: string; role: string; model: string; messages: any[] }) => Promise<string>;
  deleteUserChat: (chatId: string) => Promise<void>;
  fetchUserChats: () => Promise<ChatSessionData[]>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, authLoading] = useAuthState(auth);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync user profile from Firestore whenever authenticated user changes
  useEffect(() => {
    let isMounted = true;

    async function syncUserProfile() {
      if (!user) {
        if (isMounted) {
          setUserProfile(null);
          setAccessToken(null);
          setLoading(false);
        }
        return;
      }

      try {
        const userDocRef = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userDocRef);

        if (snapshot.exists()) {
          if (isMounted) {
            setUserProfile(snapshot.data() as UserProfileData);
          }
        } else {
          // Initialize user in Firestore
          const initialProfile: UserProfileData = {
            uid: user.uid,
            displayName: user.displayName || 'Architect User',
            email: user.email || '',
            photoURL: user.photoURL || '',
            bio: 'Bauhaus Digital Infrastructure Citizen',
            starredProjects: [],
            themePreference: 'bauhaus',
            localePreference: 'vi',
            updatedAt: new Date().toISOString()
          };
          await setDoc(userDocRef, initialProfile);
          if (isMounted) {
            setUserProfile(initialProfile);
          }
        }
      } catch (err) {
        console.warn('Error reading or syncing user document in Firestore:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (!authLoading) {
      syncUserProfile();
    }

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  const handleLogin = async (): Promise<string | null> => {
    try {
      playSound('click');
      const result = await firebaseLoginWithGoogle();
      const signedUser = result?.user;
      const token = result?.accessToken || null;
      if (token) {
        setAccessToken(token);
      }
      
      // Update last active in Firestore
      if (signedUser) {
        const userDocRef = doc(db, 'users', signedUser.uid);
        await setDoc(userDocRef, {
          uid: signedUser.uid,
          displayName: signedUser.displayName || 'Architect User',
          email: signedUser.email || '',
          photoURL: signedUser.photoURL || '',
          updatedAt: new Date().toISOString()
        }, { merge: true });
        playSound('success');
      }
      return token;
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      playSound('error');
      throw err;
    }
  };

  const handleLogout = async () => {
    try {
      playSound('switch');
      await firebaseLogout();
      setAccessToken(null);
      setUserProfile(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const retrieveAccessToken = async (): Promise<string | null> => {
    if (accessToken) return accessToken;
    const cached = await getFirebaseAccessToken();
    if (cached) {
      setAccessToken(cached);
      return cached;
    }
    return null;
  };

  const toggleStarProject = async (projectId: string): Promise<boolean> => {
    if (!user) {
      playSound('error');
      return false;
    }

    try {
      const currentStarred = userProfile?.starredProjects || [];
      const isAlreadyStarred = currentStarred.includes(projectId);
      const newStarred = isAlreadyStarred
        ? currentStarred.filter(id => id !== projectId)
        : [...currentStarred, projectId];

      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        starredProjects: newStarred,
        updatedAt: new Date().toISOString()
      });

      setUserProfile(prev => prev ? { ...prev, starredProjects: newStarred } : null);
      playSound(isAlreadyStarred ? 'switch' : 'success');
      return !isAlreadyStarred;
    } catch (err) {
      console.error('Failed to toggle starred project in Firestore:', err);
      return false;
    }
  };

  const saveUserChat = async (session: {
    id?: string;
    title: string;
    role: string;
    model: string;
    messages: any[];
  }): Promise<string> => {
    if (!user) {
      throw new Error('User not authenticated.');
    }

    const chatId = session.id || `chat_${Date.now()}`;
    const chatDocRef = doc(db, 'users', user.uid, 'chats', chatId);

    const payload: ChatSessionData = {
      id: chatId,
      userId: user.uid,
      title: session.title,
      role: session.role,
      model: session.model,
      messages: session.messages,
      updatedAt: new Date().toISOString()
    };

    await setDoc(chatDocRef, payload, { merge: true });
    playSound('success');
    return chatId;
  };

  const deleteUserChat = async (chatId: string) => {
    if (!user) return;
    const chatDocRef = doc(db, 'users', user.uid, 'chats', chatId);
    await deleteDoc(chatDocRef);
    playSound('switch');
  };

  const fetchUserChats = async (): Promise<ChatSessionData[]> => {
    if (!user) return [];
    try {
      const chatsRef = collection(db, 'users', user.uid, 'chats');
      const q = query(chatsRef, orderBy('updatedAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map(d => d.data() as ChatSessionData);
    } catch (err) {
      console.warn('Failed to fetch user chats:', err);
      return [];
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading: authLoading || loading,
        accessToken,
        isDriveConnected: !!accessToken,
        isDocsConnected: !!accessToken,
        getAccessToken: retrieveAccessToken,
        loginWithGoogle: handleLogin,
        logout: handleLogout,
        toggleStarProject,
        saveUserChat,
        deleteUserChat,
        fetchUserChats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
