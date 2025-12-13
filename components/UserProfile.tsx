
'use client';
import React from 'react';
import {
	Popover,
	PopoverBody,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
	PopoverFooter,
} from './ui/popover';
import { Button } from './ui/Button';
import { User as UserIcon, Settings, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function UserProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  const handleSettings = () => {
    navigate('/settings');
  };

  const initials = user?.name 
    ? user.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() 
    : 'U';

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" className="h-10 w-10 rounded-full p-0 border border-white/10 hover:border-white/30 transition-all">
          <Avatar className="h-8 w-8">
            <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXZhdGFyfGVufDB8fDB8fHww&auto=format&fit=crop&w=128&q=60" />
            <AvatarFallback className="bg-neutral-800 text-white text-xs">{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 bg-[#111] border-[#333] text-white">
        <PopoverHeader className="border-[#333]">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 border border-white/10">
              <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXZhdGFyfGVufDB8fDB8fHww&auto=format&fit=crop&w=128&q=60" />
              <AvatarFallback className="bg-neutral-800 text-neutral-400">{initials}</AvatarFallback>
            </Avatar>
            <div className="overflow-hidden">
              <PopoverTitle className="text-sm font-semibold truncate text-white">{user?.name || 'Usuário'}</PopoverTitle>
              <PopoverDescription className="text-xs truncate text-neutral-500">{user?.email}</PopoverDescription>
            </div>
          </div>
        </PopoverHeader>
        <PopoverBody className="space-y-1 px-2 py-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start h-9 px-2 text-neutral-300 hover:text-white hover:bg-white/5" 
            size="sm"
            onClick={handleSettings}
          >
            <UserIcon className="mr-2 h-4 w-4" />
            Ver Perfil
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start h-9 px-2 text-neutral-300 hover:text-white hover:bg-white/5" 
            size="sm"
            onClick={handleSettings}
          >
            <Settings className="mr-2 h-4 w-4" />
            Configurações
          </Button>
        </PopoverBody>
        <PopoverFooter className="border-[#333]">
          <Button 
            variant="outline" 
            className="w-full bg-transparent border-[#333] text-red-400 hover:bg-red-950/20 hover:text-red-300 hover:border-red-900/50" 
            size="sm"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-3 w-3" />
            Sair
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
