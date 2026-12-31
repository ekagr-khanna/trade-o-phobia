import {
  deleteUser,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

export function mapAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in window closed before finishing.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google Sign-In popup. Allow popups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled. You can try again anytime.';
    case 'auth/network-request-failed':
      return 'Network connection interrupted. Check your connection and try again.';
    case 'auth/requires-recent-login':
      return 'For security, please sign out and sign back in with Google before deleting your account.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Authentication settings.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    default:
      return error instanceof Error && error.message
        ? error.message.replace(/^Firebase:\s*/i, '').replace(/\(auth\/[^)]+\)\.?$/i, '').trim()
        : 'Unable to complete Google Sign-In. Please try again.';
  }
}

export function getPrimaryProvider(user: User): 'google.com' | 'password' {
  const hasGoogle = user.providerData.some((p) => p.providerId === 'google.com');
  return hasGoogle ? 'google.com' : 'google.com';
}

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function updateUserDisplayName(user: User, displayName: string): Promise<void> {
  const clean = displayName.trim().slice(0, 80);
  if (!clean) throw new Error('Display name cannot be empty.');
  await updateProfile(user, { displayName: clean });
}

export async function deleteAuthAccount(user: User): Promise<void> {
  await deleteUser(user);
}
