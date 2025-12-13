
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  PenTool, 
  MapPin, 
  FolderOpen, 
  FileText, 
  MessageSquare, 
  GraduationCap,
  Sparkles,
  Zap,
  LayoutTemplate
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { ShimmerButton } from "../components/ui/shimmer-button";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [greeting, setGreeting] = useState("Bem-vindo de volta");

  useEffect(() => {
    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Bom dia");
    else if (hour < 18) setGreeting("Boa tarde");
    else setGreeting("Boa noite");
  }, []);

  const firstName = user?.name?.split(' ')[0] || "Usuário";

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Call to Action */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 w-fit">
             <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-xs font-medium text-white/80 tracking-wide uppercase">Nizion IA 2.0</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-heading tracking-tight text-white leading-tight">
            Vamos transformar suas ideias em <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-300 to-gray-500 animate-shiny-text">sites que vendem</span>
          </h1>
          
          <p className="text-lg text-neutral-400 max-w-xl leading-relaxed">
            Use a Nizion IA para criar sites, contratos e abordagens de clientes com inteligência artificial de ponta.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Link to="/create-site">
              <ShimmerButton
                className="shadow-2xl w-full sm:w-auto text-base h-12 px-8 text-[#111111]"
                background="linear-gradient(135deg, #f7f7f7, #cfcfcf)"
                shimmerColor="#ffffff"
                shimmerSize="0.1em"
                borderRadius="999px"
              >
                <span className="flex items-center gap-2 font-semibold text-[#111111]">
                  Criar novo site agora <Sparkles className="ml-1 h-4 w-4" />
                </span>
              </ShimmerButton>
            </Link>
            <Link to="/my-projects">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto text-base h-12 px-8">
                Ver meus projetos
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Column: Welcome Card */}
        <div className="lg:col-span-5">
          <Card className="bg-[#111111] border-[#252525] shadow-2xl relative overflow-hidden group h-full flex flex-col justify-center">
            {/* Ambient Background Effect */}
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-60 h-60 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-700"></div>
            
            <CardHeader className="pb-4 relative z-10">
              <CardTitle className="text-3xl text-white font-bold font-heading tracking-tight">
                {greeting}, {firstName} 👋
              </CardTitle>
              <CardDescription className="text-neutral-400 text-base mt-2">
                O que vamos construir hoje? Selecione uma ação rápida abaixo.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
              <Link to="/create-site" className="block group/item">
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all duration-300 ease-out cursor-pointer shadow-lg group-hover/item:shadow-xl group-hover/item:scale-[1.02] group-hover/item:bg-[#1a1a1a]">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-neutral-800 to-neutral-950 border border-white/10 flex items-center justify-center text-white group-hover/item:scale-110 group-hover/item:border-white/30 transition-all duration-300">
                      <LayoutTemplate size={20} />
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-100 block text-lg group-hover/item:text-white transition-colors">Criar novo site</span>
                      <span className="text-xs text-neutral-500 group-hover/item:text-neutral-400 transition-colors">Gerar Landing Page com IA</span>
                    </div>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-transparent border border-white/10 flex items-center justify-center text-neutral-500 group-hover/item:bg-white group-hover/item:text-black group-hover/item:border-transparent transition-all duration-300 group-hover/item:translate-x-1">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </Link>
              
              <Link to="/academy" className="block group/item">
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all duration-300 ease-out cursor-pointer shadow-lg group-hover/item:shadow-xl group-hover/item:scale-[1.02] group-hover/item:bg-[#1a1a1a]">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-neutral-800 to-neutral-950 border border-white/10 flex items-center justify-center text-white group-hover/item:scale-110 group-hover/item:border-white/30 transition-all duration-300">
                      <GraduationCap size={20} />
                    </div>
                    <div>
                      <span className="font-semibold text-neutral-100 block text-lg group-hover/item:text-white transition-colors">Acessar Academy AI</span>
                      <span className="text-xs text-neutral-500 group-hover/item:text-neutral-400 transition-colors">Aprender e evoluir</span>
                    </div>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-transparent border border-white/10 flex items-center justify-center text-neutral-500 group-hover/item:bg-white group-hover/item:text-black group-hover/item:border-transparent transition-all duration-300 group-hover/item:translate-x-1">
                    <ArrowRight size={16} />
                  </div>
                </div>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Grid Section 1: Main Actions */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Zap size={18} className="text-white" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">Principais Ações</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/create-site" className="group">
            <Card className="h-full bg-[#111111] border-[#252525] hover:border-neutral-600 hover:bg-[#141414] transition-all duration-500 ease-out relative overflow-hidden group hover:shadow-[0_10px_40px_-10px_rgba(255,255,255,0.05)] hover:-translate-y-1">
              <CardHeader>
                <div className="mb-4 w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black text-white transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                  <PenTool size={24} />
                </div>
                <CardTitle className="text-xl text-white group-hover:translate-x-1 transition-transform font-heading">Criar Site</CardTitle>
                <CardDescription className="text-neutral-400 text-base leading-relaxed group-hover:text-neutral-300 transition-colors">
                  Gere uma landing page completa com IA, com todas as seções prontas para editar.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/find-clients" className="group">
            <Card className="h-full bg-[#111111] border-[#252525] hover:border-neutral-600 hover:bg-[#141414] transition-all duration-500 ease-out relative overflow-hidden group hover:shadow-[0_10px_40px_-10px_rgba(255,255,255,0.05)] hover:-translate-y-1">
              <CardHeader>
                <div className="mb-4 w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black text-white transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                  <MapPin size={24} />
                </div>
                <CardTitle className="text-xl text-white group-hover:translate-x-1 transition-transform font-heading">Encontrar Clientes</CardTitle>
                <CardDescription className="text-neutral-400 text-base leading-relaxed group-hover:text-neutral-300 transition-colors">
                  Descubra nichos e oportunidades de negócios para oferecer seus sites.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </div>

      {/* Grid Section 2: Access Also */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <FolderOpen size={18} className="text-white" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">Acesse também</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/my-projects" className="group">
            <Card className="h-full bg-[#111111] border-[#252525] hover:border-neutral-600 hover:bg-[#141414] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="p-5 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg bg-black border border-white/10 flex items-center justify-center text-white group-hover:border-white/30 group-hover:bg-[#1a1a1a] transition-all duration-300">
                  <FolderOpen size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 group-hover:text-neutral-200 transition-colors">Meus Projetos</h3>
                  <p className="text-xs text-neutral-500 leading-snug group-hover:text-neutral-400 transition-colors">Veja e gerencie todos os sites que você já criou.</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/create-contracts" className="group">
            <Card className="h-full bg-[#111111] border-[#252525] hover:border-neutral-600 hover:bg-[#141414] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="p-5 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg bg-black border border-white/10 flex items-center justify-center text-white group-hover:border-white/30 group-hover:bg-[#1a1a1a] transition-all duration-300">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 group-hover:text-neutral-200 transition-colors">Criar Contratos</h3>
                  <p className="text-xs text-neutral-500 leading-snug group-hover:text-neutral-400 transition-colors">Gere contratos profissionais de prestação de serviços.</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/generate-approach" className="group">
            <Card className="h-full bg-[#111111] border-[#252525] hover:border-neutral-600 hover:bg-[#141414] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="p-5 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg bg-black border border-white/10 flex items-center justify-center text-white group-hover:border-white/30 group-hover:bg-[#1a1a1a] transition-all duration-300">
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 group-hover:text-neutral-200 transition-colors">Gerar Abordagem</h3>
                  <p className="text-xs text-neutral-500 leading-snug group-hover:text-neutral-400 transition-colors">Crie mensagens de e-mail ou WhatsApp para abordar clientes.</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/academy" className="group">
            <Card className="h-full bg-[#111111] border-[#252525] hover:border-neutral-600 hover:bg-[#141414] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CardContent className="p-5 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-lg bg-black border border-white/10 flex items-center justify-center text-white group-hover:border-white/30 group-hover:bg-[#1a1a1a] transition-all duration-300">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 group-hover:text-neutral-200 transition-colors">Academy AI</h3>
                  <p className="text-xs text-neutral-500 leading-snug group-hover:text-neutral-400 transition-colors">Aprenda a vender sites e usar IA para crescer.</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
