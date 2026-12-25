import type { User } from '../types';

const USERS_KEY = 'tamuvella_users_v1';
const SESSION_KEY = 'tamuvella_session_v1';

async function hashPassword(password: string): Promise<string> {
  const salted = `tamuvella::bakehouse::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(salted);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0;
  for (let i = 0; i < salted.length; i++) {
    hash = (hash << 5) - hash + salted.charCodeAt(i);
    hash |= 0;
  }
  return `fallback-${Math.abs(hash)}`;
}

function readUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as User[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function ensureDemoAccount(): Promise<void> {
  const users = readUsers();
  const exists = users.some((u) => u.email.toLowerCase() === 'amara@tamuvella.com');
  if (!exists) {
    const passwordHash = await hashPassword('tamuvella123');
    const demoUser: User = {
      id: 'usr-demo-amara',
      name: 'Amara Okafor',
      email: 'amara@tamuvella.com',
      phone: '+1 (555) 234-8910',
      address: '418 Maple Terrace, Apt 3B',
      city: 'Westlands',
      passwordHash,
      crumbPoints: 145,
      createdAt: '2026-10-12T08:15:00.000Z',
      favoriteIds: ['heart-butter-croissant', 'cardamom-brioche-roll'],
    };
    writeUsers([demoUser, ...users]);
  }
}

export function getCurrentUser(): User | null {
  try {
    const userId = localStorage.getItem(SESSION_KEY);
    if (!userId) return null;
    const users = readUsers();
    return users.find((u) => u.id === userId) ?? null;
  } catch {
    return null;
  }
}

export async function signIn(
  email: string,
  password: string
): Promise<{ user?: User; error?: string }> {
  await ensureDemoAccount();
  const normalized = email.trim().toLowerCase();
  const users = readUsers();
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) {
    return { error: 'No Tamuvella account found with that email address.' };
  }
  const hashed = await hashPassword(password);
  if (found.passwordHash !== hashed) {
    return { error: 'Password does not match. Check your password and try again.' };
  }
  localStorage.setItem(SESSION_KEY, found.id);
  return { user: found };
}

export async function signUp(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
  city?: string;
}): Promise<{ user?: User; error?: string }> {
  await ensureDemoAccount();
  const normalized = payload.email.trim().toLowerCase();
  if (!payload.name.trim()) {
    return { error: 'Enter your name so we can label your pastry box.' };
  }
  if (!normalized.includes('@')) {
    return { error: 'Enter a valid email address for order receipts.' };
  }
  if (payload.password.length < 6) {
    return { error: 'Choose a password with at least 6 characters.' };
  }

  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    return { error: 'An account already exists for that email. Sign in instead.' };
  }

  const passwordHash = await hashPassword(payload.password);
  const newUser: User = {
    id: `usr-${Date.now()}`,
    name: payload.name.trim(),
    email: normalized,
    phone: payload.phone?.trim() ?? '',
    address: payload.address?.trim() ?? '',
    city: payload.city?.trim() ?? '',
    passwordHash,
    crumbPoints: 50,
    createdAt: new Date().toISOString(),
    favoriteIds: [],
  };

  writeUsers([newUser, ...users]);
  localStorage.setItem(SESSION_KEY, newUser.id);
  return { user: newUser };
}

export function signOut(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function updateUserProfile(
  userId: string,
  updates: Partial<Pick<User, 'name' | 'phone' | 'address' | 'city'>>
): User | null {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const updated: User = { ...users[idx], ...updates };
  users[idx] = updated;
  writeUsers(users);
  return updated;
}

export function toggleUserFavorite(userId: string, productId: string): User | null {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const exists = users[idx].favoriteIds.includes(productId);
  const favoriteIds = exists
    ? users[idx].favoriteIds.filter((id) => id !== productId)
    : [...users[idx].favoriteIds, productId];
  const updated: User = { ...users[idx], favoriteIds };
  users[idx] = updated;
  writeUsers(users);
  return updated;
}

export function addUserPoints(userId: string, points: number): User | null {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const updated: User = {
    ...users[idx],
    crumbPoints: users[idx].crumbPoints + points,
  };
  users[idx] = updated;
  writeUsers(users);
  return updated;
}
