// ============================================================================
// UNIVERSAL BAND MALL — SUPABASE CLIENT & BACKEND ADAPTER
// Powered 100% by @supabase/supabase-js (Database, Auth, Storage, Realtime)
// ============================================================================
import { createClient, SupabaseClient, User as SupabaseAuthUser, Session } from '@supabase/supabase-js';

export const SUPPORT_EMAIL = 'Tetelophokwane90@gmail.com';
export const SUPPORT_PHONE = '0763046653';

const env = (import.meta as any)?.env || {};
export const SUPABASE_URL: string =
  env.VITE_SUPABASE_URL || 'https://oezdxdrzlthjjsxpcrrc.supabase.co';
export const SUPABASE_ANON_KEY: string =
  env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_0p8eIcrOruT6G9hyOH0_uw_BzLuMm6w';

export const supabaseConfig = {
  url: SUPABASE_URL,
  anonKey: SUPABASE_ANON_KEY,
  apiKey: SUPABASE_ANON_KEY,
  projectId: (() => {
    try {
      return new URL(SUPABASE_URL).hostname.split('.')[0] || 'oezdxdrzlthjjsxpcrrc';
    } catch {
      return 'oezdxdrzlthjjsxpcrrc';
    }
  })(),
  firestoreDatabaseId: 'public',
  authDomain: (() => {
    try {
      return new URL(SUPABASE_URL).hostname;
    } catch {
      return 'oezdxdrzlthjjsxpcrrc.supabase.co';
    }
  })(),
  oAuthClientId:
    env.VITE_GOOGLE_OAUTH_CLIENT_ID ||
    '186057622178-i320v89cavabi40htj1m5kutknbcf2j9.apps.googleusercontent.com',
};

// Backwards-compatible alias for UI components displaying authDomain / oAuthClientId
export const firebaseConfig = supabaseConfig;

const INITIAL_URL_OAUTH = (() => {
  if (typeof window === 'undefined') {
    return { hasCallbackParams: false, oauthError: '' };
  }
  try {
    const search = window.location.search || '';
    const hashRaw = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash || '';
    const searchParams = new URLSearchParams(search);
    const hashParams = new URLSearchParams(hashRaw);
    const typeParam = searchParams.get('type') || hashParams.get('type');
    const isRecovery =
      typeParam === 'recovery' || window.location.pathname.startsWith('/reset-password');
    const hasCodeOrToken =
      !isRecovery &&
      (searchParams.has('code') || hashParams.has('access_token'));
    const errDesc =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error') ||
      '';
    return {
      hasCallbackParams: hasCodeOrToken,
      oauthError: errDesc,
    };
  } catch {
    return { hasCallbackParams: false, oauthError: '' };
  }
})();

export function isSupabaseOAuthCallbackPending(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      INITIAL_URL_OAUTH.hasCallbackParams ||
      sessionStorage.getItem('ub_supabase_oauth_pending') === 'google'
    );
  } catch {
    return INITIAL_URL_OAUTH.hasCallbackParams;
  }
}

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

let inMemoryAdminSessionToken: string | null = null;
export function setAdminSessionToken(token: string | null) {
  inMemoryAdminSessionToken = token;
}
export function getAdminSessionToken(): string | null {
  return inMemoryAdminSessionToken;
}

const PUBLIC_WEB_APP_URL =
  env.VITE_PUBLIC_APP_URL ||
  'https://ais-pre-qg6ueutevpurrokkvgbhp2-930625502633.europe-west2.run.app';

export function getPublicWebAppUrl(path = ''): string {
  const normalizedPath = path && !path.startsWith('/') ? `/${path}` : path;
  if (typeof window !== 'undefined') {
    try {
      const origin = window.location.origin;
      if (
        origin &&
        !origin.startsWith('http://localhost') &&
        !origin.startsWith('https://localhost') &&
        !origin.startsWith('capacitor:') &&
        !origin.startsWith('file:')
      ) {
        return `${origin}${normalizedPath}`;
      }
    } catch {}
  }
  return `${PUBLIC_WEB_APP_URL}${normalizedPath}`;
}

export function getActionCodeSettings(): { url: string; handleCodeInApp: boolean } | undefined {
  if (typeof window === 'undefined') return undefined;
  const origin = window.location.origin;
  if (!origin || origin.includes('localhost') || origin.includes('capacitor:') || origin.includes('file:')) {
    return undefined;
  }
  return {
    url: origin,
    handleCodeInApp: false,
  };
}

// ============================================================================
// AUTH ADAPTER (Backed by supabase.auth)
// ============================================================================

export interface AppAuthUser {
  uid: string;
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  refreshToken: string;
  providerData: { providerId: string; email: string | null }[];
  isAnonymous: boolean;
  tenantId: string | null;
}

export type User = AppAuthUser;

function mapSupabaseUser(u: SupabaseAuthUser | null | undefined, session?: Session | null): AppAuthUser | null {
  if (!u) return null;
  const meta = (u.user_metadata || {}) as Record<string, any>;
  const provider = String((u.app_metadata as any)?.provider || 'email');
  return {
    uid: u.id,
    id: u.id,
    email: u.email ?? null,
    displayName: meta.full_name || meta.name || null,
    photoURL: meta.avatar_url || meta.picture || null,
    emailVerified: Boolean(u.email_confirmed_at || u.confirmed_at || meta.email_verified),
    refreshToken: session?.refresh_token || '',
    providerData: [{ providerId: provider === 'google' ? 'google.com' : 'password', email: u.email ?? null }],
    isAnonymous: false,
    tenantId: null,
  };
}

function makeAuthError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

function mapSupabaseAuthError(error: any): Error & { code: string } {
  const msg = String(error?.message || error || 'Authentication error');
  const lower = msg.toLowerCase();
  if (
    lower.includes('provider is not enabled') ||
    lower.includes('unsupported provider')
  ) {
    return makeAuthError(
      'auth/provider-disabled',
      'Google Sign-In is turned OFF in Supabase. Enable Google under Supabase Dashboard → Authentication → Sign In / Providers → Google.'
    );
  }
  if (lower.includes('unacceptable audience') || lower.includes('audience')) {
    return makeAuthError(
      'auth/invalid-audience',
      'Google Client ID is not authorized in Supabase. Add 186057622178-i320v89cavabi40htj1m5kutknbcf2j9.apps.googleusercontent.com under Authorized Client IDs in Supabase → Authentication → Providers → Google.'
    );
  }
  if (lower.includes('nonce')) {
    return makeAuthError(
      'auth/nonce-mismatch',
      'Native Google sign-in requires "Skip nonce checks" turned ON in Supabase → Authentication → Providers → Google.'
    );
  }
  if (lower.includes('redirect') && (lower.includes('not allowed') || lower.includes('invalid'))) {
    return makeAuthError(
      'auth/invalid-continue-uri',
      'This app URL is not listed in Supabase → Authentication → URL Configuration → Redirect URLs.'
    );
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return makeAuthError('auth/invalid-credential', 'Invalid email or password.');
  }
  if (lower.includes('already registered') || lower.includes('already exists')) {
    return makeAuthError('auth/email-already-in-use', msg);
  }
  if (lower.includes('email not confirmed')) {
    return makeAuthError('auth/email-not-verified', 'Please verify your email address before signing in.');
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return makeAuthError('auth/too-many-requests', msg);
  }
  if (lower.includes('invalid email')) {
    return makeAuthError('auth/invalid-email', msg);
  }
  if (lower.includes('weak password') || lower.includes('at least')) {
    return makeAuthError('auth/weak-password', msg);
  }
  return makeAuthError(String(error?.code || 'auth/error'), msg);
}

class SupabaseAuthWrapper {
  currentUser: AppAuthUser | null = null;
  private listeners = new Set<(user: AppAuthUser | null) => void>();

  constructor() {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        this.currentUser = mapSupabaseUser(data?.session?.user, data?.session);
        this.emit();
      })
      .catch(() => {});

    supabase.auth.onAuthStateChange((_event, session) => {
      this.currentUser = mapSupabaseUser(session?.user, session);
      this.emit();
    });
  }

  private emit() {
    this.listeners.forEach((cb) => {
      try {
        cb(this.currentUser);
      } catch {}
    });
  }

  subscribe(cb: (user: AppAuthUser | null) => void): () => void {
    this.listeners.add(cb);
    supabase.auth
      .getSession()
      .then(({ data }) => {
        this.currentUser = mapSupabaseUser(data?.session?.user, data?.session);
        cb(this.currentUser);
      })
      .catch(() => cb(this.currentUser));
    return () => {
      this.listeners.delete(cb);
    };
  }
}

export const auth = new SupabaseAuthWrapper();

export function onAuthStateChanged(
  authInstance: SupabaseAuthWrapper,
  callback: (user: AppAuthUser | null) => void
): () => void {
  return authInstance.subscribe(callback);
}

export async function signInWithEmailAndPassword(
  _authInstance: SupabaseAuthWrapper,
  email: string,
  password: string
): Promise<{ user: AppAuthUser }> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error || !data.user) {
    throw mapSupabaseAuthError(error);
  }
  const mapped = mapSupabaseUser(data.user, data.session)!;
  auth.currentUser = mapped;
  return { user: mapped };
}

export async function createUserWithEmailAndPassword(
  authInstance: SupabaseAuthWrapper | SupabaseClient,
  email: string,
  password: string
): Promise<{ user: AppAuthUser }> {
  const client = authInstance instanceof SupabaseAuthWrapper ? supabase : authInstance;
  const { data, error } = await client.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  });
  if (error || !data.user) {
    throw mapSupabaseAuthError(error);
  }
  const mapped = mapSupabaseUser(data.user, data.session)!;
  if (authInstance instanceof SupabaseAuthWrapper) {
    auth.currentUser = mapped;
  }
  return { user: mapped };
}

export async function signOut(authInstance?: SupabaseAuthWrapper | SupabaseClient | null): Promise<void> {
  const client = !authInstance || authInstance instanceof SupabaseAuthWrapper ? supabase : authInstance;
  await client.auth.signOut().catch(() => {});
  if (!authInstance || authInstance instanceof SupabaseAuthWrapper) {
    auth.currentUser = null;
  }
}

export async function updateProfile(
  user: AppAuthUser,
  profile: { displayName?: string; photoURL?: string }
): Promise<void> {
  const payload: Record<string, any> = {};
  if (profile.displayName !== undefined) payload.full_name = profile.displayName;
  if (profile.photoURL !== undefined) payload.avatar_url = profile.photoURL;
  await supabase.auth.updateUser({ data: payload });
  if (auth.currentUser && auth.currentUser.uid === user.uid) {
    auth.currentUser = {
      ...auth.currentUser,
      ...(profile.displayName !== undefined ? { displayName: profile.displayName } : {}),
      ...(profile.photoURL !== undefined ? { photoURL: profile.photoURL } : {}),
    };
  }
}

export async function updatePassword(_user: AppAuthUser, newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw mapSupabaseAuthError(error);
}

export async function sendEmailVerification(
  user: AppAuthUser,
  actionSettings?: { url?: string }
): Promise<void> {
  if (!user.email) return;
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: user.email,
    options: {
      emailRedirectTo: actionSettings?.url || (typeof window !== 'undefined' ? window.location.origin : undefined),
    },
  });
  if (error) throw mapSupabaseAuthError(error);
}

export async function sendPasswordResetEmail(
  _authInstance: SupabaseAuthWrapper,
  email: string,
  actionSettings?: { url?: string }
): Promise<void> {
  const redirectTo = actionSettings?.url || getPublicWebAppUrl('/reset-password');
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo,
  });
  if (error) throw mapSupabaseAuthError(error);
}

export async function confirmPasswordReset(
  _authInstance: SupabaseAuthWrapper,
  _code: string,
  newPassword: string
): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw mapSupabaseAuthError(error);
}

export async function sendSignInLinkToEmail(
  _authInstance: SupabaseAuthWrapper,
  email: string,
  actionSettings?: { url?: string; handleCodeInApp?: boolean; [key: string]: any }
): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: {
      emailRedirectTo: actionSettings?.url || (typeof window !== 'undefined' ? window.location.origin : undefined),
    },
  });
  if (error) throw mapSupabaseAuthError(error);
}

export async function reload(user: AppAuthUser): Promise<void> {
  const { data } = await supabase.auth.getUser();
  if (data?.user) {
    const mapped = mapSupabaseUser(data.user);
    if (mapped) {
      user.emailVerified = mapped.emailVerified;
      user.displayName = mapped.displayName;
      auth.currentUser = mapped;
    }
  }
}

export async function deleteUser(_user: AppAuthUser): Promise<void> {
  // Supabase client cannot self-delete auth.users without service_role; sign out locally & clear session
  await signOut(auth);
}

export class GoogleAuthProvider {
  private customParams: Record<string, string> = {};
  setCustomParameters(params: Record<string, string>) {
    this.customParams = { ...this.customParams, ...params };
  }
  getCustomParameters() {
    return this.customParams;
  }
  static credential(idToken?: string, accessToken?: string) {
    return { idToken, accessToken, providerId: 'google.com' };
  }
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function getCleanOAuthRedirectUrl(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const origin = window.location.origin;
    if (!origin || origin.startsWith('capacitor:') || origin.startsWith('file:')) {
      return 'https://universalbandmall.co.za';
    }
    return origin;
  } catch {
    return undefined;
  }
}

function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export async function signInWithCredential(
  _authInstance: SupabaseAuthWrapper,
  credential: { idToken?: string; accessToken?: string }
): Promise<{ user: AppAuthUser }> {
  if (!credential.idToken) {
    throw makeAuthError('auth/invalid-credential', 'Missing Google ID token.');
  }
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: credential.idToken,
  });
  if (error || !data.user) {
    throw mapSupabaseAuthError(error || 'Could not sign in with Google ID token.');
  }
  const mapped = mapSupabaseUser(data.user, data.session)!;
  auth.currentUser = mapped;
  return { user: mapped };
}

export async function signInWithPopup(
  _authInstance: SupabaseAuthWrapper,
  _provider?: GoogleAuthProvider
): Promise<{ user: AppAuthUser }> {
  const redirectTo = getCleanOAuthRedirectUrl();

  if (isEmbeddedIframe()) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: { prompt: 'select_account' },
        skipBrowserRedirect: true,
      },
    });
    if (error) throw mapSupabaseAuthError(error);
    throw makeAuthError(
      'auth/operation-not-supported',
      'Google blocks account login inside embedded preview windows. Open the app in a full browser tab (Shared App URL) or use the Android APK to tap your Google account.'
    );
  }

  try {
    sessionStorage.setItem('ub_supabase_oauth_pending', 'google');
  } catch {}

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) {
    try {
      sessionStorage.removeItem('ub_supabase_oauth_pending');
    } catch {}
    throw mapSupabaseAuthError(error);
  }
  throw makeAuthError('auth/redirect-initiated', 'Redirecting to Google Sign-In...');
}

export async function signInWithRedirect(
  _authInstance: SupabaseAuthWrapper,
  _provider?: GoogleAuthProvider
): Promise<void> {
  try {
    sessionStorage.setItem('ub_supabase_oauth_pending', 'google');
  } catch {}
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: getCleanOAuthRedirectUrl(),
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) {
    try {
      sessionStorage.removeItem('ub_supabase_oauth_pending');
    } catch {}
    throw mapSupabaseAuthError(error);
  }
}

export async function getRedirectResult(
  _authInstance: SupabaseAuthWrapper
): Promise<{ user: AppAuthUser } | null> {
  try {
    const pendingFlag =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('ub_supabase_oauth_pending') === 'google'
        : false;

    if (INITIAL_URL_OAUTH.oauthError) {
      try {
        sessionStorage.removeItem('ub_supabase_oauth_pending');
      } catch {}
      throw mapSupabaseAuthError(INITIAL_URL_OAUTH.oauthError);
    }

    if (!INITIAL_URL_OAUTH.hasCallbackParams && !pendingFlag) {
      return null;
    }

    let { data } = await supabase.auth.getSession();

    if (!data?.session?.user && INITIAL_URL_OAUTH.hasCallbackParams) {
      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        const timer = setTimeout(() => {
          sub?.subscription?.unsubscribe();
          finish();
        }, 2500);
        const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
          if (session?.user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
            clearTimeout(timer);
            sub?.subscription?.unsubscribe();
            finish();
          }
        });
      });
      const retry = await supabase.auth.getSession();
      data = retry.data;
    }

    try {
      sessionStorage.removeItem('ub_supabase_oauth_pending');
    } catch {}

    const u = data?.session?.user;
    if (!u) return null;

    const provider = String((u.app_metadata as any)?.provider || '');
    const hasGoogleIdentity =
      provider === 'google' ||
      (Array.isArray(u.identities) && u.identities.some((id) => id.provider === 'google'));

    if (hasGoogleIdentity) {
      const mapped = mapSupabaseUser(u, data.session);
      if (mapped) {
        auth.currentUser = mapped;
        return { user: mapped };
      }
    }
    return null;
  } catch (err) {
    try {
      sessionStorage.removeItem('ub_supabase_oauth_pending');
    } catch {}
    throw err;
  }
}

export function createSecondaryAuthClient(): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

// ============================================================================
// STORAGE ADAPTER (Backed by supabase.storage)
// ============================================================================

const DEFAULT_STORAGE_BUCKET = 'public-assets';

export const storage = supabase.storage;

export interface StorageRef {
  fullPath: string;
  bucket: string;
}

export function ref(_storageInstance: any, path: string): StorageRef {
  return {
    bucket: DEFAULT_STORAGE_BUCKET,
    fullPath: path.replace(/^\/+/, ''),
  };
}

export async function uploadBytes(
  storageRef: StorageRef,
  data: Blob | Uint8Array | ArrayBuffer,
  metadata?: { contentType?: string; customMetadata?: Record<string, string>; [key: string]: any }
): Promise<{ ref: StorageRef }> {
  const { error } = await supabase.storage
    .from(storageRef.bucket)
    .upload(storageRef.fullPath, data as any, {
      upsert: true,
      contentType: metadata?.contentType || 'application/octet-stream',
    });
  if (error) {
    throw error;
  }
  return { ref: storageRef };
}

export async function getDownloadURL(storageRef: StorageRef): Promise<string> {
  const { data } = supabase.storage
    .from(storageRef.bucket)
    .getPublicUrl(storageRef.fullPath);
  return data.publicUrl;
}

// ============================================================================
// DATABASE ADAPTER (Backed by supabase.from + supabase.channel Realtime)
// ============================================================================

export const db = supabase;

export interface CollectionRef {
  kind: 'collection';
  name: string;
}

export interface DocumentRef {
  kind: 'doc';
  collectionName: string;
  id: string;
}

export interface QueryConstraint {
  kind: 'where' | 'orderBy' | 'limit';
  field?: string;
  op?: string;
  value?: any;
  direction?: 'asc' | 'desc';
  count?: number;
}

export interface QueryRef {
  kind: 'query';
  name: string;
  constraints: QueryConstraint[];
}

interface SentinelValue {
  __supabaseSentinel: 'serverTimestamp' | 'increment' | 'arrayUnion';
  value?: any;
}

export function serverTimestamp(): any {
  return { __supabaseSentinel: 'serverTimestamp' } as SentinelValue;
}

export function increment(n: number): any {
  return { __supabaseSentinel: 'increment', value: n } as SentinelValue;
}

export function arrayUnion(...elements: any[]): any {
  return { __supabaseSentinel: 'arrayUnion', value: elements } as SentinelValue;
}

function generateDocId(prefix = 'doc'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function collection(_db: any, ...pathSegments: string[]): CollectionRef {
  const joined = pathSegments.filter(Boolean).join('/');
  return { kind: 'collection', name: joined };
}

export function doc(target: any, ...pathSegments: string[]): DocumentRef {
  if (target && target.kind === 'collection') {
    const id = pathSegments[0] || generateDocId();
    return { kind: 'doc', collectionName: target.name, id };
  }
  const clean = pathSegments.filter(Boolean);
  if (clean.length >= 2) {
    const id = clean[clean.length - 1];
    const collectionName = clean.slice(0, -1).join('/');
    return { kind: 'doc', collectionName, id };
  }
  return {
    kind: 'doc',
    collectionName: clean[0] || 'documents',
    id: clean[1] || generateDocId(),
  };
}

export function where(field: string, op: string, value: any): QueryConstraint {
  return { kind: 'where', field, op, value };
}

export function orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): QueryConstraint {
  return { kind: 'orderBy', field, direction };
}

export function limit(count: number): QueryConstraint {
  return { kind: 'limit', count };
}

export function query(target: CollectionRef | QueryRef, ...constraints: QueryConstraint[]): QueryRef {
  const existing = target.kind === 'query' ? target.constraints : [];
  return {
    kind: 'query',
    name: target.name,
    constraints: [...existing, ...constraints],
  };
}

// Track per-table storage layout ('jsonb' uses { id, data, updated_at }, 'flat' uses direct columns)
const tableLayoutCache = new Map<string, 'jsonb' | 'flat'>();

function normalizeRow(row: any): Record<string, any> | null {
  if (!row || typeof row !== 'object') return null;
  if (row.data && typeof row.data === 'object' && !Array.isArray(row.data)) {
    return { ...row.data, id: row.id ?? row.data.id };
  }
  return { ...row };
}

function stripUndefinedDeep(obj: any): any {
  if (obj === undefined) return undefined;
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj.__supabaseSentinel) return obj;
  if (obj instanceof Date) return obj.toISOString();
  if (Array.isArray(obj)) {
    return obj.map(stripUndefinedDeep).filter((v) => v !== undefined);
  }
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = stripUndefinedDeep(v);
    }
  }
  return out;
}

function resolveSentinels(incoming: Record<string, any>, existing: Record<string, any> | null): Record<string, any> {
  const nowIso = new Date().toISOString();
  const resolved: Record<string, any> = {};
  for (const [key, val] of Object.entries(incoming)) {
    if (val && typeof val === 'object' && val.__supabaseSentinel) {
      if (val.__supabaseSentinel === 'serverTimestamp') {
        resolved[key] = nowIso;
      } else if (val.__supabaseSentinel === 'increment') {
        const cur = Number(existing?.[key] ?? 0);
        resolved[key] = cur + Number(val.value || 0);
      } else if (val.__supabaseSentinel === 'arrayUnion') {
        const curArr = Array.isArray(existing?.[key]) ? [...existing![key]] : [];
        const additions = Array.isArray(val.value) ? val.value : [];
        for (const item of additions) {
          const exists = curArr.some((x) =>
            typeof x === 'object' ? JSON.stringify(x) === JSON.stringify(item) : x === item
          );
          if (!exists) curArr.push(item);
        }
        resolved[key] = curArr;
      }
    } else {
      resolved[key] = val;
    }
  }
  return resolved;
}

async function fetchRawSingle(table: string, id: string): Promise<Record<string, any> | null> {
  const { data, error } = await supabase.from(table).select('*').eq('id', id).maybeSingle();
  if (error) {
    if (isDatabaseLimitError(error)) markDatabaseLimitExceeded();
    throw error;
  }
  return normalizeRow(data);
}

async function upsertRow(table: string, id: string, docData: Record<string, any>): Promise<void> {
  const cleaned = stripUndefinedDeep({ ...docData, id });
  const preferred = tableLayoutCache.get(table) || 'jsonb';

  if (preferred === 'jsonb') {
    const { error } = await supabase
      .from(table)
      .upsert({ id, data: cleaned, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (!error) {
      tableLayoutCache.set(table, 'jsonb');
      return;
    }
    const errMsg = String(error?.message || '').toLowerCase();
    if (error?.code === 'PGRST204' || errMsg.includes("'data' column") || errMsg.includes('column "data"')) {
      tableLayoutCache.set(table, 'flat');
      const flatRes = await supabase.from(table).upsert(cleaned, { onConflict: 'id' });
      if (flatRes.error) {
        if (isDatabaseLimitError(flatRes.error)) markDatabaseLimitExceeded();
        throw flatRes.error;
      }
      return;
    }
    if (isDatabaseLimitError(error)) markDatabaseLimitExceeded();
    throw error;
  } else {
    const { error } = await supabase.from(table).upsert(cleaned, { onConflict: 'id' });
    if (error) {
      if (isDatabaseLimitError(error)) markDatabaseLimitExceeded();
      throw error;
    }
  }
}

export interface DocSnapshot {
  id: string;
  exists: () => boolean;
  data: () => any;
  ref: DocumentRef;
}

export interface QueryDocSnapshot {
  id: string;
  exists: () => boolean;
  data: () => any;
  ref: DocumentRef;
}

export interface QuerySnapshot {
  empty: boolean;
  size: number;
  docs: QueryDocSnapshot[];
  forEach: (cb: (docSnap: QueryDocSnapshot) => void) => void;
}

function matchesConstraint(docObj: Record<string, any>, c: QueryConstraint): boolean {
  if (c.kind !== 'where' || !c.field) return true;
  const val = docObj[c.field];
  switch (c.op) {
    case '==':
      return val === c.value;
    case '!=':
      return val !== c.value;
    case '>':
      return val > c.value;
    case '>=':
      return val >= c.value;
    case '<':
      return val < c.value;
    case '<=':
      return val <= c.value;
    case 'in':
      return Array.isArray(c.value) && c.value.includes(val);
    case 'array-contains':
      return Array.isArray(val) && val.includes(c.value);
    default:
      return true;
  }
}

function applyQueryConstraints(rows: Record<string, any>[], constraints: QueryConstraint[]): Record<string, any>[] {
  let result = rows.filter((r) => constraints.every((c) => matchesConstraint(r, c)));
  for (const c of constraints) {
    if (c.kind === 'orderBy' && c.field) {
      const f = c.field;
      const mult = c.direction === 'desc' ? -1 : 1;
      result = [...result].sort((a, b) => {
        const av = a[f] ?? '';
        const bv = b[f] ?? '';
        if (av < bv) return -1 * mult;
        if (av > bv) return 1 * mult;
        return 0;
      });
    }
  }
  for (const c of constraints) {
    if (c.kind === 'limit' && typeof c.count === 'number') {
      result = result.slice(0, c.count);
    }
  }
  return result;
}

export async function getDoc(docRef: DocumentRef): Promise<DocSnapshot> {
  const row = await fetchRawSingle(docRef.collectionName, docRef.id);
  return {
    id: docRef.id,
    exists: () => Boolean(row),
    data: () => (row ? { ...row } : undefined),
    ref: docRef,
  };
}

export async function getDocFromServer(docRef: DocumentRef): Promise<DocSnapshot> {
  return getDoc(docRef);
}

export async function getDocs(target: CollectionRef | QueryRef): Promise<QuerySnapshot> {
  const table = target.name;
  const constraints = target.kind === 'query' ? target.constraints : [];
  const { data, error } = await supabase.from(table).select('*');
  if (error) {
    if (isDatabaseLimitError(error)) markDatabaseLimitExceeded();
    throw error;
  }
  const normalized = (data || [])
    .map(normalizeRow)
    .filter((r): r is Record<string, any> => Boolean(r));
  const filtered = applyQueryConstraints(normalized, constraints);

  const docs: QueryDocSnapshot[] = filtered.map((row) => {
    const id = String(row.id || '');
    return {
      id,
      exists: () => true,
      data: () => ({ ...row }),
      ref: { kind: 'doc', collectionName: table, id },
    };
  });

  return {
    empty: docs.length === 0,
    size: docs.length,
    docs,
    forEach: (cb) => docs.forEach(cb),
  };
}

export async function setDoc(
  docRef: DocumentRef,
  data: Record<string, any>,
  options?: { merge?: boolean }
): Promise<void> {
  let existing: Record<string, any> | null = null;
  if (options?.merge || Object.values(data || {}).some((v: any) => v?.__supabaseSentinel)) {
    try {
      existing = await fetchRawSingle(docRef.collectionName, docRef.id);
    } catch {}
  }
  const resolved = resolveSentinels(stripUndefinedDeep(data) || {}, existing);
  const finalDoc = options?.merge && existing ? { ...existing, ...resolved } : resolved;
  await upsertRow(docRef.collectionName, docRef.id, finalDoc);
}

export async function updateDoc(docRef: DocumentRef, updates: Record<string, any>): Promise<void> {
  const existing = await fetchRawSingle(docRef.collectionName, docRef.id).catch(() => null);
  const resolved = resolveSentinels(stripUndefinedDeep(updates) || {}, existing);
  const merged = { ...(existing || {}), ...resolved, id: docRef.id };
  await upsertRow(docRef.collectionName, docRef.id, merged);
}

export async function addDoc(colRef: CollectionRef, data: Record<string, any>): Promise<DocumentRef> {
  const newRef = doc(colRef);
  await setDoc(newRef, { ...data, id: newRef.id });
  return newRef;
}

export async function deleteDoc(docRef: DocumentRef): Promise<void> {
  const { error } = await supabase
    .from(docRef.collectionName)
    .delete()
    .eq('id', docRef.id);
  if (error) {
    if (isDatabaseLimitError(error)) markDatabaseLimitExceeded();
    throw error;
  }
}

export function onSnapshot(
  target: DocumentRef,
  onNext: (snapshot: DocSnapshot) => void,
  onError?: (err: any) => void
): () => void;
export function onSnapshot(
  target: CollectionRef | QueryRef,
  onNext: (snapshot: QuerySnapshot) => void,
  onError?: (err: any) => void
): () => void;
export function onSnapshot(
  target: DocumentRef | CollectionRef | QueryRef,
  onNext: (snapshot: any) => void,
  onError?: (err: any) => void
): () => void;
export function onSnapshot(
  target: DocumentRef | CollectionRef | QueryRef,
  onNext: (snapshot: any) => void,
  onError?: (err: any) => void
): () => void {
  let active = true;
  const tableName = target.kind === 'doc' ? target.collectionName : target.name;

  const fetchLatest = async () => {
    if (!active) return;
    try {
      if (target.kind === 'doc') {
        const snap = await getDoc(target);
        if (active) onNext(snap);
      } else {
        const snap = await getDocs(target);
        if (active) onNext(snap);
      }
    } catch (err) {
      if (active && onError) onError(err);
    }
  };

  void fetchLatest();

  const channelId = `rt_${tableName}_${target.kind === 'doc' ? target.id : 'all'}_${Math.random().toString(36).slice(2, 8)}`;
  const channel = supabase
    .channel(channelId)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: tableName,
        ...(target.kind === 'doc' ? { filter: `id=eq.${target.id}` } : {}),
      },
      () => {
        void fetchLatest();
      }
    )
    .subscribe();

  return () => {
    active = false;
    supabase.removeChannel(channel).catch(() => {});
  };
}

export async function runTransaction<T>(
  _db: any,
  updateFunction: (tx: {
    get: (docRef: DocumentRef) => Promise<DocSnapshot>;
    set: (docRef: DocumentRef, data: Record<string, any>, options?: { merge?: boolean }) => void;
    update: (docRef: DocumentRef, updates: Record<string, any>) => void;
    delete: (docRef: DocumentRef) => void;
  }) => Promise<T>
): Promise<T> {
  const pendingOps: Array<() => Promise<void>> = [];
  const tx = {
    get: (docRef: DocumentRef) => getDoc(docRef),
    set: (docRef: DocumentRef, data: Record<string, any>, options?: { merge?: boolean }) => {
      pendingOps.push(() => setDoc(docRef, data, options));
    },
    update: (docRef: DocumentRef, updates: Record<string, any>) => {
      pendingOps.push(() => updateDoc(docRef, updates));
    },
    delete: (docRef: DocumentRef) => {
      pendingOps.push(() => deleteDoc(docRef));
    },
  };
  const result = await updateFunction(tx);
  for (const op of pendingOps) {
    await op();
  }
  return result;
}

// ============================================================================
// ERROR HANDLING & CONNECTION HELPERS
// ============================================================================

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface SupabaseErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let quotaExceededActive = false;
const quotaListeners = new Set<(exceeded: boolean) => void>();

export function isDatabaseLimitError(error: unknown): boolean {
  if (!error) return false;
  const code = String((error as any)?.code || '').toLowerCase();
  const msg = String((error as any)?.message || error || '').toLowerCase();
  return (
    code === 'resource-exhausted' ||
    code === '429' ||
    msg.includes('resource-exhausted') ||
    msg.includes('quota limit exceeded') ||
    msg.includes('quota exceeded') ||
    msg.includes('rate limit')
  );
}

export const isFirestoreQuotaError = isDatabaseLimitError;

export function isDatabaseLimitExceeded(): boolean {
  return quotaExceededActive;
}

export const isFirestoreQuotaExceeded = isDatabaseLimitExceeded;

export function markDatabaseLimitExceeded(): void {
  if (!quotaExceededActive) {
    quotaExceededActive = true;
    quotaListeners.forEach((cb) => {
      try {
        cb(true);
      } catch {}
    });
  }
}

export const markFirestoreQuotaExceeded = markDatabaseLimitExceeded;

export function subscribeDatabaseLimitExceeded(listener: (exceeded: boolean) => void): () => void {
  quotaListeners.add(listener);
  return () => {
    quotaListeners.delete(listener);
  };
}

export const subscribeFirestoreQuotaExceeded = subscribeDatabaseLimitExceeded;

export function handleSupabaseError(error: unknown, operationType: OperationType, path: string | null) {
  if (isDatabaseLimitError(error)) {
    markDatabaseLimitExceeded();
  }
  const errInfo: SupabaseErrorInfo = {
    error: error instanceof Error ? error.message : String((error as any)?.message || error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData || [],
    },
    operationType,
    path,
  };
  console.warn('Supabase Error Handled: ', JSON.stringify(errInfo));
}

export const handleFirestoreError = handleSupabaseError;

let connectionTestedThisSession = false;

export async function testConnection() {
  if (connectionTestedThisSession || quotaExceededActive) return;
  connectionTestedThisSession = true;
  try {
    await supabase.auth.getSession();
    console.log('Supabase connection verified:', SUPABASE_URL);
  } catch (error) {
    if (isDatabaseLimitError(error)) {
      markDatabaseLimitExceeded();
    }
  }
}
