import React, { createContext, useContext, useState } from 'react';
import { LucideIcon, Zap, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export type NotificationType = 'info' | 'success' | 'warning' | 'alert';

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: NotificationType;
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Mock Initial Data
const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'Projeto Criado',
    description: 'O projeto "Landing Page Advocacia" foi salvo com sucesso.',
    type: 'success',
    timestamp: 'Há 5 min',
    read: false,
  },
  {
    id: '2',
    title: 'Nova Funcionalidade',
    description: 'Agora você pode gerar contratos com cláusulas de multa.',
    type: 'info',
    timestamp: 'Há 2 horas',
    read: false,
    actionLabel: 'Ver novidade',
    onAction: () => console.log('Ação executada: Ver novidade'),
  },
  {
    id: '3',
    title: 'Limite de Tokens',
    description: 'Você atingiu 80% do seu limite de geração diária.',
    type: 'warning',
    timestamp: 'Há 1 dia',
    read: true,
    actionLabel: 'Upgrade',
    onAction: () => console.log('Ação executada: Upgrade'),
  },
];

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        removeNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Helper to get Icon based on type
export const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="text-emerald-500" size={18} />;
    case 'warning':
      return <AlertTriangle className="text-amber-500" size={18} />;
    case 'alert':
      return <Zap className="text-purple-500" size={18} />;
    case 'info':
    default:
      return <Info className="text-blue-500" size={18} />;
  }
};
