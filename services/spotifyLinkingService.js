import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../utils/firebase';

// Configure your deployed Cloud Functions base URL in env
const FUNCTIONS_BASE_URL = process.env.EXPO_PUBLIC_FUNCTIONS_BASE_URL;

export const exchangeCodeAndSetup = async ({ uid, code, redirectUri, codeVerifier }) => {
  if (!FUNCTIONS_BASE_URL) throw new Error('Missing EXPO_PUBLIC_FUNCTIONS_BASE_URL');
  const url = `${FUNCTIONS_BASE_URL}/exchangeAndSetup`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, code, redirectUri, codeVerifier })
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`exchangeAndSetup failed: ${resp.status} ${text}`);
  }
  return resp.json();
};

export const waitForHomeSnapshot = ({ uid, timeoutMs = 15000 }) => {
  return new Promise((resolve, reject) => {
    const userRef = doc(db, 'users', uid);
    const timeout = setTimeout(() => {
      unsub();
      reject(new Error('Timed out waiting for homeSnapshot'));
    }, timeoutMs);

    const unsub = onSnapshot(userRef, (snap) => {
      const data = snap.data();
      if (data?.homeSnapshot && data?.spotify) {
        clearTimeout(timeout);
        unsub();
        resolve(data);
      }
    }, (err) => {
      clearTimeout(timeout);
      unsub();
      reject(err);
    });
  });
};


