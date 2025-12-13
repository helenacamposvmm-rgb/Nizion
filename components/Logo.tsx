import React from 'react';
import { cn } from '../lib/utils';

interface LogoImageProps {
  className?: string;
}

export const LogoImage: React.FC<LogoImageProps> = ({ className }) => {
  return (
    <img 
      src="https://i.postimg.cc/brzD972n/image.png" 
      alt="Nizion IA Logo" 
      className={cn("object-contain", className)} 
    />
  );
};