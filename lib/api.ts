import { dbUsers, dbSessions, migrateLegacyProjects } from './db';
import { User } from '../types';

// --- MOCK API CLIENT ---
// In a real application, these functions would be `fetch('/api/auth/...')` calls.
// Here we simulate the network request and the server-side logic (Bcrypt, DB lookups, Cookies).

// Helper to simulate network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to simulate setting a cookie (document.cookie is available in browser)
const setSessionCookie = (token: string) => {
  // In production, this would be an HttpOnly cookie set by the server response header
  document.cookie = `nizion_auth_token=${token}; path=/; max-age=604800; SameSite=Strict`;
};

const clearSessionCookie = () => {
  document.cookie = "nizion_auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
};

const getSessionToken = () => {
  const match = document.cookie.match(new RegExp('(^| )nizion_auth_token=([^;]+)'));
  if (match) return match[2];
  return null;
};

export const api = {
  auth: {
    login: async (email: string, password: string): Promise<User> => {
      await delay(800); // Simulate network

      const user = dbUsers.findByEmail(email);
      
      // Simulate Bcrypt compare
      // In this demo, we store base64 encoded passwords. In prod, use real hashing.
      const hashedPassword = btoa(password);
      
      if (!user || user.passwordHash !== hashedPassword) {
        throw new Error("E-mail ou senha inválidos.");
      }

      // Create Session
      const session = dbSessions.create(user.id);
      setSessionCookie(session.token);

      // Run migrations if needed (legacy support)
      migrateLegacyProjects(user.id);

      return user;
    },

    register: async (name: string, email: string, password: string): Promise<User> => {
      await delay(800);

      // Validation
      if (password.length < 8) {
        throw new Error("A senha deve ter no mínimo 8 caracteres.");
      }

      // Check existence
      const existing = dbUsers.findByEmail(email);
      if (existing) {
        throw new Error("Este e-mail já está em uso.");
      }

      // Create User
      const hashedPassword = btoa(password); // Mock hash
      const newUser = dbUsers.create({
        name,
        email,
        passwordHash: hashedPassword,
        role: 'user'
      });

      return newUser;
    },

    logout: async (): Promise<void> => {
      await delay(400);
      const token = getSessionToken();
      if (token) {
        dbSessions.delete(token);
      }
      clearSessionCookie();
    },

    // Route: GET /api/auth/me
    me: async (): Promise<User | null> => {
      await delay(300); // Fast check
      const token = getSessionToken();
      if (!token) return null;

      const session = dbSessions.findByToken(token);
      if (!session) {
        clearSessionCookie();
        return null;
      }

      const user = dbUsers.findById(session.userId);
      if (!user) {
        clearSessionCookie();
        return null;
      }

      return user;
    }
  }
};