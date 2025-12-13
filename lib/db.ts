import { Project, User, Session } from "../types";

// --- DATABASE SIMULATION (LocalStorage) ---
// In a real Next.js + Prisma app, this file would be the Prisma Client instance.
// Here we simulate the relational tables: User, Session, Project.

const USERS_KEY = 'nizion_users';
const SESSIONS_KEY = 'nizion_sessions';
const PROJECTS_KEY = 'nizion_projects';

// --- Helper Functions ---

const getTable = <T>(key: string): T[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setTable = <T>(key: string, data: T[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
};

// --- User Operations ---

export const dbUsers = {
  create: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User => {
    const users = getTable<User>(USERS_KEY);
    
    if (users.find(u => u.email === user.email)) {
      throw new Error("E-mail já está em uso.");
    }

    const newUser: User = {
      ...user,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    users.push(newUser);
    setTable(USERS_KEY, users);
    return newUser;
  },

  findByEmail: (email: string): User | undefined => {
    const users = getTable<User>(USERS_KEY);
    return users.find(u => u.email === email);
  },

  findById: (id: string): User | undefined => {
    const users = getTable<User>(USERS_KEY);
    return users.find(u => u.id === id);
  },

  update: (id: string, data: Partial<User>) => {
    const users = getTable<User>(USERS_KEY);
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index] = { 
        ...users[index], 
        ...data,
        updatedAt: new Date().toISOString()
      };
      setTable(USERS_KEY, users);
      return users[index];
    }
    return null;
  }
};

// --- Session Operations (Simulating Server-Side Sessions) ---

export const dbSessions = {
  create: (userId: string): Session => {
    const sessions = getTable<Session>(SESSIONS_KEY);
    
    // Clean up old sessions for this user (optional, single session per user policy)
    // const activeSessions = sessions.filter(s => s.userId !== userId);
    
    const token = crypto.randomUUID() + crypto.randomUUID(); // Mock JWT/SessionID
    
    const newSession: Session = {
      id: crypto.randomUUID(),
      userId,
      token,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
    };

    sessions.push(newSession);
    setTable(SESSIONS_KEY, sessions);
    return newSession;
  },

  findByToken: (token: string): Session | undefined => {
    const sessions = getTable<Session>(SESSIONS_KEY);
    const session = sessions.find(s => s.token === token);
    
    if (!session) return undefined;

    // Check expiration
    if (new Date(session.expiresAt) < new Date()) {
      dbSessions.delete(token);
      return undefined;
    }

    return session;
  },

  delete: (token: string) => {
    const sessions = getTable<Session>(SESSIONS_KEY);
    const updated = sessions.filter(s => s.token !== token);
    setTable(SESSIONS_KEY, updated);
  }
};

// --- Project Operations ---

export const dbProjects = {
  create: (project: Omit<Project, 'id'>): Project => {
    const projects = getTable<Project>(PROJECTS_KEY);
    const newProject: Project = {
      ...project,
      id: Date.now().toString(),
    };
    const updated = [newProject, ...projects];
    setTable(PROJECTS_KEY, updated);
    return newProject;
  },

  update: (project: Project): Project => {
    const projects = getTable<Project>(PROJECTS_KEY);
    const updated = projects.map(p => p.id === project.id ? project : p);
    setTable(PROJECTS_KEY, updated);
    return project;
  },

  getByUserId: (userId: string): Project[] => {
    const projects = getTable<Project>(PROJECTS_KEY);
    return projects.filter(p => p.userId === userId);
  },

  delete: (id: string) => {
    const projects = getTable<Project>(PROJECTS_KEY);
    const updated = projects.filter(p => p.id !== id);
    setTable(PROJECTS_KEY, updated);
  }
};

// --- Migration Helper ---
export const migrateLegacyProjects = (userId: string) => {
  if (typeof window === 'undefined') return;
  const legacy = localStorage.getItem("prompt_projects");
  if (legacy) {
    const oldProjects = JSON.parse(legacy);
    const currentProjects = getTable<Project>(PROJECTS_KEY);
    
    // Only migrate if user has 0 projects to avoid duplicates
    const userProjects = currentProjects.filter(p => p.userId === userId);
    
    if (userProjects.length === 0 && oldProjects.length > 0) {
        const migrated = oldProjects.map((p: any) => ({
            ...p,
            id: p.id || Date.now().toString() + Math.random(),
            userId: userId, 
            type: p.type || 'site'
        }));
        setTable(PROJECTS_KEY, [...currentProjects, ...migrated]);
    }
    // Optional: localStorage.removeItem("prompt_projects");
  }
};