import React from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // Simulated bcrypt hash
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt?: string;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface ProjectFormData {
  description?: string; // Generic or for Site
  companyName?: string; // Added field for Site
  // Legacy Site fields
  niche?: string;
  audience?: string;
  
  // Contract specific
  contractType?: string;
  clauses?: string;
  terms?: string; // Deadlines/Payment
  confidentiality?: string;
  includeConfidentiality?: string;
  includeFines?: string;
  value?: string;
  duration?: string;
  deliverables?: string;
  additionalClauses?: string;

  // Find Clients specific
  location?: string;
  channels?: string;
  criteria?: string;

  // Approach specific (Updated)
  contactName?: string;
  messageType?: string; // Made generic to support 'All Channels' or specific types
  cases?: string;
  
  // Legacy Approach fields (kept for backward compatibility)
  target?: string;
  tone?: string;
  objective?: string;
  details?: string;
  
  // Generic fallback
  [key: string]: string | undefined;
}

// Alias for backward compatibility if needed, though we'll use ProjectFormData
export type SitePromptData = ProjectFormData;

export type ProjectType = 'site' | 'contract' | 'client_list' | 'approach';

export interface Project {
  id: string;
  userId: string; // Foreign Key to User
  name: string;
  date: string;
  prompt: string; // The generated content (JSON string for multi-channel approach)
  formData: ProjectFormData;
  type?: ProjectType;
  // For client lists, we might want to store the structured data specifically if needed, 
  // but 'prompt' can store the JSON string for now.
  structuredData?: any; 
  
  // Versioning and Update Logic
  version?: number;
  updateObjective?: string;
}

export interface Contact {
  name: string;
  role: string;
  company: string;
  email: string;
  instagram: string;
}

export interface Client {
  businessName: string;
  niche: string;
  location: string;
  contactName: string;
  email: string;
  instagram: string;
  // New fields for the updated UI
  description?: string;
  rating?: number;
  reviews?: number;
  status?: "Aberto agora" | "Fechado agora" | "Não informado";
  address?: string;
  website?: string;
  phone?: string;
  mapLink?: string;
  approachIdea?: string;
}

export type Theme = 'dark' | 'light';

export interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
}