
import React, { useState } from "react";
import {
  LayoutDashboard,
  PenTool,
  Settings,
  FolderOpen,
  FileText,
  MapPin,
  MessageSquare,
  GraduationCap
} from "lucide-react";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/Sidebar";
import { cn } from "../lib/utils";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { LogoImage } from "./Logo";
import UserProfile from "./UserProfile";
import Notifications from "./ui/Notifications";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const links = [
    {
      label: "Dashboard",
      href: "/",
      icon: <LayoutDashboard className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Criar Site",
      href: "/create-site",
      icon: <PenTool className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Meus Projetos",
      href: "/my-projects",
      icon: <FolderOpen className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Criar Contratos",
      href: "/create-contracts",
      icon: <FileText className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Encontrar Clientes",
      href: "/find-clients",
      icon: <MapPin className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Gerar Abordagem",
      href: "/generate-approach",
      icon: <MessageSquare className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Academy AI",
      href: "/academy",
      icon: <GraduationCap className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "Configurações",
      href: "/settings",
      icon: <Settings className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
  ];

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row bg-gray-100 dark:bg-background w-full flex-1 mx-auto border-neutral-200 dark:border-neutral-800 h-screen font-sans text-foreground",
        "min-h-screen overflow-x-hidden"
      )}
    >
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10 bg-neutral-100 dark:bg-black border-r dark:border-neutral-800">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            <div className="flex flex-col gap-4">
              {open ? <Logo /> : <LogoIcon />}
              
              {/* Notifications Area - At Top */}
              <div className={cn("px-1", !open && "flex justify-center")}>
                 <Notifications collapsed={!open} />
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
             <UserProfile />
             {open && (
               <motion.div 
                 initial={{ opacity: 0 }} 
                 animate={{ opacity: 1 }}
                 className="flex flex-col overflow-hidden"
               >
                 <span className="text-sm font-medium text-white whitespace-nowrap">Minha Conta</span>
                 <span className="text-xs text-neutral-500 whitespace-nowrap">Gerenciar perfil</span>
               </motion.div>
             )}
          </div>
        </SidebarBody>
      </Sidebar>
      <main className="flex flex-1 overflow-y-auto relative bg-gray-100 dark:bg-[#080808]"> 
        <div className="p-4 md:p-10 w-full max-w-7xl mx-auto pb-32">
            {children}
        </div>
      </main>
    </div>
  );
};

export const Logo = () => {
  return (
    <Link
      to="/"
      className="font-normal flex space-x-3 items-center text-sm text-black py-1 relative z-20"
    >
      <LogoImage className="h-8 w-auto flex-shrink-0" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-bold font-heading text-black dark:text-white whitespace-pre text-lg tracking-wide"
      >
        Nizion IA
      </motion.span>
    </Link>
  );
};

export const LogoIcon = () => {
  return (
    <Link
      to="/"
      className="font-normal flex space-x-2 items-center text-sm text-black py-1 relative z-20"
    >
      <LogoImage className="h-8 w-auto flex-shrink-0" />
    </Link>
  );
};

export default Layout;
