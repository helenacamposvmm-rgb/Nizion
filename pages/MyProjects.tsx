import React, { useEffect, useState } from "react";
import { FolderOpen, Calendar, Edit2, Trash2, Plus, Search, FileText, PenTool, MapPin, MessageSquare, X, RefreshCw, CheckCircle2, Zap, Layout, Bug, AlignLeft, Settings2, Wand2, ArrowRight, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Project, ProjectType } from "../types";
import { useNavigate } from "react-router-dom";
import { GoogleGenAI } from "@google/genai";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";
import { dbProjects } from "../lib/db";

const UPDATE_OBJECTIVES = [
  { id: 'bug_fix', label: 'Corrigir bugs', subtext: 'Resolver problemas técnicos ou funcionais.', icon: Bug },
  { id: 'new_features', label: 'Implementar novas funcionalidades', subtext: 'Adicionar recursos ou capacidades.', icon: Zap },
  { id: 'design_opt', label: 'Otimizar o design', subtext: 'Melhorar aparência e experiência do usuário.', icon: Layout },
  { id: 'performance', label: 'Melhorar performance', subtext: 'Otimizar velocidade e eficiência.', icon: Settings2 },
  { id: 'content_fix', label: 'Corrigir textos/conteúdos', subtext: 'Ajustar copy, informações ou seções.', icon: AlignLeft },
  { id: 'other', label: 'Outras alterações', subtext: 'Objetivo personalizado.', icon: Edit2 },
];

const MyProjects: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modal State
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  const [selectedProjectForUpdate, setSelectedProjectForUpdate] = useState<Project | null>(null);
  const [selectedObjective, setSelectedObjective] = useState<string | null>(null);
  const [updateDetails, setUpdateDetails] = useState("");
  const [isGeneratingUpdate, setIsGeneratingUpdate] = useState(false);
  
  // New State for Generated Prompt
  const [generatedUpdatePrompt, setGeneratedUpdatePrompt] = useState("");
  const [hasCopiedPrompt, setHasCopiedPrompt] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
        // STRICTLY FILTER: Only show Sites (type 'site' or undefined for legacy)
        // Contracts, Lists and Approaches have their own dedicated pages
        const allProjects = dbProjects.getByUserId(user.id);
        const siteProjects = allProjects.filter(p => !p.type || p.type === 'site');
        setProjects(siteProjects);
    }
  }, [user]);

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este projeto?")) {
      dbProjects.delete(id);
      if (user) {
          const allProjects = dbProjects.getByUserId(user.id);
          const siteProjects = allProjects.filter(p => !p.type || p.type === 'site');
          setProjects(siteProjects);
      }
    }
  };

  const handleEdit = (project: Project) => {
    // Since we only show sites here, we always go to create-site
    navigate("/create-site", { state: { project } });
  };

  const handleUpdateClick = (project: Project) => {
    setSelectedProjectForUpdate(project);
    setSelectedObjective(null);
    setUpdateDetails("");
    setGeneratedUpdatePrompt("");
    setIsUpdateModalOpen(true);
  };

  // Step 1: Select Objective -> Open Details Modal
  const handleContinueToDetails = () => {
    if (selectedProjectForUpdate && selectedObjective) {
        setIsUpdateModalOpen(false);
        setIsDetailsModalOpen(true);
        setGeneratedUpdatePrompt("");
    }
  };

  // Step 2: Generate Update PROMPT with AI (New Logic)
  const handleGenerateUpdate = async () => {
    if (!selectedProjectForUpdate || !selectedObjective) return;
    
    setIsGeneratingUpdate(true);
    setGeneratedUpdatePrompt(""); // Clear previous result if any

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const objectiveObj = UPDATE_OBJECTIVES.find(o => o.id === selectedObjective);
        const objectiveLabel = objectiveObj ? objectiveObj.label : selectedObjective;

        const systemInstruction = `
            Atue como um Engenheiro de Prompts Sênior e Especialista em Desenvolvimento Web.
            Sua tarefa NÃO é atualizar o código agora, mas sim CRIAR UM PROMPT DE ATUALIZAÇÃO perfeito.
            
            O usuário deseja fazer alterações em um projeto existente. Você deve gerar um texto de comando (prompt) estruturado e profissional que descreve exatamente o que deve ser feito.
            Este prompt será usado posteriormente pelo usuário para instruir uma IA a executar as mudanças.

            Estrutura Obrigatória do Prompt de Saída:
            
            1. **Papel**: Comece definindo o papel (ex: "Você é um desenvolvedor web sênior...").
            2. **Contexto**: "Você está atualizando o projeto '${selectedProjectForUpdate.name}', que é uma landing page para o nicho '${selectedProjectForUpdate.formData.niche || "Geral"}', voltada para '${selectedProjectForUpdate.formData.audience || "público geral"}'. A versão atual é a v${selectedProjectForUpdate.version || 1.0}."
            3. **Objetivo Principal**: "O objetivo desta atualização é: **${objectiveLabel}**."
            4. **Lista de Tarefas**: "Considere os seguintes pontos especificados pelo usuário:" (Liste os pontos extraídos da descrição do usuário de forma organizada).
            5. **Instruções Técnicas**: Adicione instruções específicas baseadas no tipo de objetivo (ex: se for bug, peça revisão de código; se for design, peça foco em UX/UI).

            Use um tom técnico, claro e direto. O idioma deve ser Português.
        `;

        const promptContent = `
            DADOS PARA O PROMPT:
            Objetivo: ${objectiveLabel}
            Descrição do Usuário (Bugs/Funcionalidades/Ajustes): "${updateDetails}"
            
            Gere o texto do PROMPT DE ATUALIZAÇÃO agora.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: promptContent }] }],
            config: { systemInstruction, temperature: 0.7 }
        });

        if (response.text) {
            setGeneratedUpdatePrompt(response.text);
        }
    } catch (error) {
        console.error("Error generating update prompt:", error);
        alert("Erro ao gerar prompt. Tente novamente.");
    } finally {
        setIsGeneratingUpdate(false);
    }
  };

  const copyPromptToClipboard = () => {
    navigator.clipboard.writeText(generatedUpdatePrompt);
    setHasCopiedPrompt(true);
    setTimeout(() => setHasCopiedPrompt(false), 2000);
  };

  const getDynamicQuestion = () => {
    switch(selectedObjective) {
        case 'bug_fix': return "Quais bugs ou problemas você deseja corrigir?";
        case 'new_features': return "Quais funcionalidades você deseja adicionar?";
        case 'design_opt': return "Que melhorias de design ou experiência você deseja fazer?";
        case 'performance': return "Em que partes o projeto está lento ou ineficiente?";
        case 'content_fix': return "Que textos ou seções de conteúdo você deseja ajustar?";
        case 'other': 
        default: return "Descreva detalhadamente o que você deseja alterar neste projeto.";
    }
  };

  const filteredProjects = projects.filter(p => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    const matchesName = p.name.toLowerCase().includes(term);
    const matchesDescription = p.formData.description?.toLowerCase().includes(term);
    const matchesNiche = p.formData.niche?.toLowerCase().includes(term);
    
    return matchesName || matchesDescription || matchesNiche;
  });

  return (
    <div className="space-y-8 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-primary/10">
            <FolderOpen className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Meus Projetos</h1>
            <p className="text-muted-foreground">
              Gerencie seus sites e landing pages criados.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate("/create-site")}>
            <Plus className="mr-2 h-4 w-4" /> Novo Site
          </Button>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar site por nome..." 
            className="pl-9 pr-8" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {projects.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <FolderOpen className="h-12 w-12 mb-4 opacity-20" />
            <h3 className="text-lg font-semibold mb-2">Nenhum site salvo</h3>
            <p className="mb-4 max-w-sm">
              Você ainda não criou nenhum site. Use as ferramentas para criar sua primeira landing page.
            </p>
            <div className="flex gap-4">
              <Button onClick={() => navigate("/create-site")}>
                Criar Site
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : filteredProjects.length === 0 ? (
         <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <Search className="h-10 w-10 mb-3 opacity-20" />
            <p>Nenhum projeto encontrado para "{searchTerm}".</p>
            <Button variant="link" onClick={() => setSearchTerm("")} className="mt-2 text-white">
                Limpar busca
            </Button>
         </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <Card key={project.id} className="flex flex-col hover:border-white/20 transition-all duration-300 group shadow-sm hover:shadow-md overflow-hidden bg-card/50 backdrop-blur-sm">
              <CardHeader className="p-5 pb-0">
                <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <CardTitle className="text-base font-semibold leading-tight truncate group-hover:text-white transition-colors" title={project.name}>
                            {project.name}
                            </CardTitle>
                            {project.version && (
                                <span className="text-[10px] bg-white/10 text-white/70 px-1.5 py-0.5 rounded border border-white/5">
                                    v{project.version.toFixed(1)}
                                </span>
                            )}
                        </div>
                        <CardDescription className="flex items-center gap-1.5 text-xs mb-2">
                          <Calendar className="h-3 w-3 opacity-70" />
                          <span>{project.date}</span>
                        </CardDescription>
                    </div>
                    <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wide font-medium border transition-colors bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700">
                        <PenTool size={13} />
                        <span className="hidden sm:inline">Site</span>
                    </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-5 pt-2">
                <div className="rounded-lg bg-muted/40 p-4 text-xs font-mono text-muted-foreground line-clamp-4 h-24 overflow-hidden text-ellipsis border border-transparent group-hover:border-border/60 transition-colors leading-relaxed">
                  {project.prompt}
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-2 border-t p-4 bg-muted/20 mt-auto">
                <div className="flex w-full gap-2">
                    <Button 
                    variant="ghost" 
                    size="sm" 
                    className="flex-1 h-8 px-2 text-xs font-medium bg-neutral-200/50 dark:bg-black text-neutral-600 dark:text-neutral-400 hover:bg-red-500/10 dark:hover:bg-red-950/20 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    onClick={() => handleDelete(project.id)}
                    >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Excluir
                    </Button>
                    <Button 
                    size="sm" 
                    variant="outline"
                    className="flex-1 h-8 text-xs font-medium"
                    onClick={() => handleEdit(project)}
                    >
                    <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                    Editar
                    </Button>
                </div>
                <Button
                    size="sm"
                    className="w-full h-9 text-xs font-medium gap-2 shadow-sm"
                    onClick={() => handleUpdateClick(project)}
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Atualizar Site
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* 1st Modal: Update Objective */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-[#111111] border border-[#333] shadow-2xl rounded-2xl max-w-2xl w-full p-6 md:p-8 space-y-6 relative animate-in zoom-in-95 duration-300">
                <button 
                    onClick={() => setIsUpdateModalOpen(false)}
                    className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="text-center space-y-2">
                    <h2 className="text-2xl font-bold text-white">Objetivo da Atualização</h2>
                    <p className="text-sm font-medium text-neutral-400">Qual é o objetivo principal desta atualização?</p>
                    <p className="text-xs text-neutral-500">Selecione o motivo principal para atualizar este projeto.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
                    {UPDATE_OBJECTIVES.map((option) => {
                        const isSelected = selectedObjective === option.id;
                        return (
                            <button
                                key={option.id}
                                onClick={() => setSelectedObjective(option.id)}
                                className={cn(
                                    "relative p-4 rounded-xl border text-left transition-all duration-200 group flex items-start gap-3",
                                    isSelected 
                                        ? "bg-[#1A1A1A] border-white/40 shadow-[0_0_15px_rgba(255,255,255,0.05)]" 
                                        : "bg-[#0A0A0A] border-[#252525] hover:bg-[#111] hover:border-[#444]"
                                )}
                            >
                                <div className={cn(
                                    "p-2 rounded-lg transition-colors",
                                    isSelected ? "bg-white text-black" : "bg-neutral-900 text-neutral-500 group-hover:text-neutral-300"
                                )}>
                                    <option.icon size={18} />
                                </div>
                                <div>
                                    <h3 className={cn(
                                        "text-sm font-semibold mb-1 transition-colors",
                                        isSelected ? "text-white" : "text-neutral-300"
                                    )}>
                                        {option.label}
                                    </h3>
                                    <p className="text-xs text-neutral-500 leading-snug">
                                        {option.subtext}
                                    </p>
                                </div>
                                {isSelected && (
                                    <div className="absolute top-3 right-3 text-white">
                                        <CheckCircle2 size={16} className="text-emerald-500" />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#252525]">
                    <Button 
                        variant="secondary" 
                        onClick={() => setIsUpdateModalOpen(false)}
                        className="w-full sm:w-auto bg-black border-[#333]"
                    >
                        Cancelar
                    </Button>
                    <Button 
                        className="w-full sm:flex-1 h-11 text-base shadow-lg"
                        disabled={!selectedObjective}
                        onClick={handleContinueToDetails}
                    >
                        Continuar para formulário
                    </Button>
                </div>
            </div>
        </div>
      )}

      {/* 2nd Modal: Update Details & Generate */}
      {isDetailsModalOpen && selectedProjectForUpdate && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300 overflow-y-auto">
             <div className="bg-[#111111] border border-[#333] shadow-2xl rounded-2xl max-w-2xl w-full p-6 md:p-8 space-y-6 relative animate-in zoom-in-95 duration-300 my-auto">
                <button 
                    onClick={() => setIsDetailsModalOpen(false)}
                    className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="space-y-4">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold text-white">Gerar Prompt de Atualização</h2>
                        <div className="flex items-center gap-2 text-sm text-neutral-400">
                            <span>{selectedProjectForUpdate.name}</span>
                            <span className="w-1 h-1 rounded-full bg-neutral-600"></span>
                            <span className="text-white/60">v{selectedProjectForUpdate.version || 1.0}</span>
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-medium text-white shadow-inner">
                        <span className="text-neutral-500 uppercase tracking-wider text-[10px]">Objetivo:</span>
                        {UPDATE_OBJECTIVES.find(o => o.id === selectedObjective)?.label || selectedObjective}
                    </div>

                    <div className="space-y-2 pt-2">
                        <label className="text-sm font-semibold text-white">
                            {getDynamicQuestion()}
                        </label>
                        <Textarea 
                            value={updateDetails}
                            onChange={(e) => setUpdateDetails(e.target.value)}
                            className="bg-[#0f0f0f] border-[#333] h-32 text-base p-4 resize-none focus-visible:ring-1 focus-visible:ring-white/20"
                            placeholder="Seja o mais específico possível (ex: Corrigir o botão X, adicionar a seção Y...)"
                        />
                         <p className="text-xs text-neutral-500">
                            A IA irá transformar a sua descrição em um prompt completo de atualização.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#252525]">
                    <Button 
                        variant="secondary" 
                        onClick={() => setIsDetailsModalOpen(false)}
                        className="w-full sm:w-auto bg-black border-[#333]"
                    >
                        Cancelar
                    </Button>
                    <Button 
                        className="w-full sm:flex-1 h-11 text-base shadow-lg gap-2"
                        disabled={!updateDetails.trim() || isGeneratingUpdate}
                        isLoading={isGeneratingUpdate}
                        onClick={handleGenerateUpdate}
                    >
                        {!isGeneratingUpdate && <Wand2 size={18} />}
                        Gerar Prompt de Atualização
                    </Button>
                </div>

                {/* Result Section - Generated Prompt */}
                {generatedUpdatePrompt && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4 border-t border-[#333] mt-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                                <CheckCircle2 size={16} /> Prompt Gerado com Sucesso
                            </h3>
                            <Button 
                                size="sm" 
                                variant="outline" 
                                className="h-8 text-xs bg-[#111] border-[#333]"
                                onClick={copyPromptToClipboard}
                            >
                                {hasCopiedPrompt ? <Check size={14} className="mr-1 text-emerald-500" /> : <Copy size={14} className="mr-1" />}
                                {hasCopiedPrompt ? "Copiado!" : "Copiar Prompt"}
                            </Button>
                        </div>
                        
                        <div className="relative">
                            <Textarea 
                                readOnly
                                value={generatedUpdatePrompt}
                                className="bg-[#080808] border-[#333] text-sm font-mono text-neutral-300 h-64 resize-none leading-relaxed p-4"
                            />
                        </div>
                        <p className="text-xs text-neutral-500 text-center">
                            Copie este prompt e use na sua ferramenta de IA preferida para aplicar as alterações.
                        </p>
                    </div>
                )}
             </div>
          </div>
      )}
    </div>
  );
};

export default MyProjects;