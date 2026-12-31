import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  deleteAuthAccount,
  signInWithGoogle,
  signOutUser,
  updateUserDisplayName,
} from '../lib/auth';
import { auth, testConnection } from '../lib/firebase';
import {
  deleteAllUserFirestoreData,
  ensureUserProfile,
  fetchUserProfileFresh,
  subscribeUserProfile,
  updateUserProfileFields,
  type UserPreferences,
  type UserProfileDoc,
} from '../lib/firestoreSync';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileDoc | null;
  authReady: boolean;
  isVerified: boolean;
  isPaid: boolean;
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<boolean>;
  saveProfileUpdates: (updates: {
    displayName?: string;
    preferences?: Partial<UserPreferences>;
  }) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!nextUser) {
        setUser(null);
        setProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        const ensured = await ensureUserProfile(nextUser);
        setProfile(ensured);
        setUser(nextUser);
      } catch (err) {
        console.error('Could not load user profile:', err);
        setProfile((prev) =>
          prev && prev.uid === nextUser.uid
            ? prev
            : {
                uid: nextUser.uid,
                displayName: nextUser.displayName || nextUser.email?.split('@')[0] || 'Player',
                email: nextUser.email || '',
                photoURL: nextUser.photoURL ?? undefined,
                provider: 'google.com',
                plan: 'free',
                preferences: {
                  soundEnabled: false,
                  reducedMotion: false,
                  fontSize: 'standard',
                  density: 'comfortable',
                },
              }
        );
        setUser(nextUser);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Live subscription so flipping `plan` to "paid" in Firebase Console unlocks immediately
  useEffect(() => {
    const uid = user?.uid;
    if (!uid) return;
    return subscribeUserProfile(uid, (liveProfile) => {
      setProfile(liveProfile);
    });
  }, [user?.uid]);

  const loginWithGoogle = useCallback(async () => {
    const nextUser = await signInWithGoogle();
    const ensured = await ensureUserProfile(nextUser);
    setProfile(ensured);
    setUser(nextUser);
    return nextUser;
  }, []);

  const refreshProfile = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    const fresh = await fetchUserProfileFresh(auth.currentUser.uid);
    if (fresh) {
      setProfile(fresh);
      return fresh.plan === 'paid';
    }
    return false;
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setUser(null);
    setProfile(null);
  }, []);

  const saveProfileUpdates = useCallback(
    async (updates: { displayName?: string; preferences?: Partial<UserPreferences> }) => {
      if (!auth.currentUser || !profile) return;
      if (updates.displayName !== undefined) {
        await updateUserDisplayName(auth.currentUser, updates.displayName);
      }
      const next = await updateUserProfileFields(auth.currentUser.uid, updates, profile);
      setProfile(next);
    },
    [profile]
  );

  const deleteAccount = useCallback(async () => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    await deleteAllUserFirestoreData(uid);
    await deleteAuthAccount(auth.currentUser);
    setUser(null);
    setProfile(null);
  }, []);

  const isVerified = useMemo(() => Boolean(user), [user]);
  const isPaid = useMemo(
    () => Boolean(user && profile && profile.uid === user.uid && profile.plan === 'paid'),
    [user, profile]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      isVerified,
      isPaid,
      loginWithGoogle,
      logout,
      refreshProfile,
      saveProfileUpdates,
      deleteAccount,
    }),
    [
      user,
      profile,
      authReady,
      isVerified,
      isPaid,
      loginWithGoogle,
      logout,
      refreshProfile,
      saveProfileUpdates,
      deleteAccount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
