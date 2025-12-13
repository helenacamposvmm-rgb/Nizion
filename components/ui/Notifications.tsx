import React from 'react';
import { Bell, Check, X } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverHeader,
  PopoverTitle,
} from './popover';
import { Button } from './Button';
import { useNotifications, getNotificationIcon } from '../../context/NotificationContext';
import { cn } from '../../lib/utils';

interface NotificationsProps {
  collapsed?: boolean;
}

const Notifications: React.FC<NotificationsProps> = ({ collapsed = false }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification } = useNotifications();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "relative flex items-center justify-center rounded-xl transition-all duration-200 group outline-none",
            collapsed 
                ? "w-10 h-10 hover:bg-white/10" 
                : "p-2 hover:bg-white/5 w-full justify-start gap-3"
          )}
        >
          <div className="relative">
            <Bell size={20} className={cn("text-neutral-400 group-hover:text-white transition-colors", unreadCount > 0 && "text-white")} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-[#111]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          
          {!collapsed && (
             <div className="flex flex-col items-start">
                 <span className="text-sm font-medium text-neutral-300 group-hover:text-white">Notificações</span>
                 {unreadCount > 0 && (
                     <span className="text-[10px] text-red-400">{unreadCount} não lidas</span>
                 )}
             </div>
          )}
        </button>
      </PopoverTrigger>
      
      <PopoverContent className="w-80 md:w-96 p-0 bg-[#111] border-[#333] shadow-2xl" align={collapsed ? "center" : "start"} sideOffset={10}>
        <PopoverHeader className="flex items-center justify-between border-b border-[#222] px-4 py-3">
          <PopoverTitle className="text-sm font-semibold text-white">Notificações</PopoverTitle>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="h-auto p-0 text-xs text-neutral-500 hover:text-emerald-400 hover:bg-transparent"
            >
              Marcar todas como lidas
            </Button>
          )}
        </PopoverHeader>
        
        <div className="max-h-[400px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-neutral-500">
              <Bell className="mb-2 h-8 w-8 opacity-20" />
              <p className="text-xs">Nenhuma notificação no momento.</p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-[#222]">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "flex gap-3 p-4 transition-colors hover:bg-white/5 relative group",
                    !notification.read ? "bg-white/[0.02]" : "opacity-80"
                  )}
                >
                  <div className="mt-1 flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between">
                      <p className={cn("text-sm font-medium leading-none", !notification.read ? "text-white" : "text-neutral-400")}>
                        {notification.title}
                      </p>
                      <span className="text-[10px] text-neutral-600 ml-2 whitespace-nowrap">
                        {notification.timestamp}
                      </span>
                    </div>
                    
                    <p className="text-xs text-neutral-500 leading-snug">
                      {notification.description}
                    </p>

                    {notification.actionLabel && (
                        <Button 
                            variant="secondary" 
                            size="sm" 
                            className="mt-2 h-7 text-xs bg-[#222] border-[#333] hover:bg-[#333] text-neutral-300"
                            onClick={(e) => {
                                e.stopPropagation();
                                notification.onAction?.();
                                markAsRead(notification.id);
                            }}
                        >
                            {notification.actionLabel}
                        </Button>
                    )}
                  </div>

                  {/* Actions (Hover) */}
                  <div className="absolute right-2 top-2 flex opacity-0 group-hover:opacity-100 transition-opacity">
                     {!notification.read && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); markAsRead(notification.id); }}
                            className="p-1 text-neutral-500 hover:text-white rounded"
                            title="Marcar como lida"
                        >
                            <Check size={14} />
                        </button>
                     )}
                     <button 
                        onClick={(e) => { e.stopPropagation(); removeNotification(notification.id); }}
                        className="p-1 text-neutral-500 hover:text-red-400 rounded"
                        title="Remover"
                    >
                        <X size={14} />
                    </button>
                  </div>
                  
                  {/* Unread Indicator Dot */}
                  {!notification.read && (
                    <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Notifications;
