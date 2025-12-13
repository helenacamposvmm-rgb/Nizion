import React, { useState, useEffect } from "react";
import { MessageSquare, Wand2, Copy, Save, Check, RefreshCw, Instagram, Mail, Phone, MessageCircle, Trash2, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Label } from "../components/ui/Label";
import { GoogleGenAI } from "@google/genai";
import { Project } from "../types";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";
import { dbProjects } from "../lib/db";

interface ApproachResults {
  instagram: string;
  email: string;
  whatsapp: string;
  phone: string;
}

const GenerateApproach: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  
  // Form State
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [niche, setNiche] = useState("");
  const [tone, setTone] = useState("Neutro");
  const [objective, setObjective] = useState("Vender produto/serviço");
  const [cases, setCases] = useState("");
  
  // Output State
  const [results, setResults] = useState<ApproachResults | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Copy feedback state map
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  
  // Project State
  const [projectName, setProjectName] = useState("");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [savedApproaches, setSavedApproaches] = useState<Project[]>([]);

  useEffect(() => {
    if (user) {
        loadSavedApproaches();
    }
  }, [user]);

  useEffect(() => {
    if (location.state && (location.state as any).project) {
      const project = (location.state as any).project as Project;
      loadApproach(project);
    }
  }, [location.state]);

  const loadSavedApproaches = () => {
    if (!user) return;
    const allProjects = dbProjects.getByUserId(user.id);
    const approaches = allProjects.filter(p => p.type === 'approach');
    setSavedApproaches(approaches.sort((a, b) => parseInt(b.id) - parseInt(a.id)));
  };

  const loadApproach = (project: Project) => {
      setCompanyName(project.formData.companyName || "");
      setContactName(project.formData.contactName || "");
      setNiche(project.formData.niche || "");
      setTone(project.formData.tone || "Neutro");
      setObjective(project.formData.objective || "Vender produto/serviço");
      setCases(project.formData.cases || "");
      
      try {
        const parsed = JSON.parse(project.prompt);
        if (parsed.instagram || parsed.email) {
          setResults(parsed);
        } else {
           setResults({
             instagram: "",
             email: "",
             whatsapp: project.prompt,
             phone: ""
           });
        }
      } catch (e) {
         setResults({
             instagram: "",
             email: "",
             whatsapp: project.prompt,
             phone: ""
           });
      }

      setProjectName(project.name);
      setProjectId(project.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
      if (confirm("Tem certeza que deseja excluir esta abordagem?")) {
          dbProjects.delete(id);
          loadSavedApproaches();
      }
  };

  const generateMessages = async () => {
    if (!companyName.trim() || !niche.trim()) {
      alert("Por favor, preencha o nome da empresa e o nicho.");
      return;
    }
    setIsGenerating(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemInstruction = `
        Atue como um Copywriter Sênior especializado em vendas B2B e B2C.
        Sua tarefa é gerar 4 versões de abordagem baseadas nos dados fornecidos, uma para cada canal: Instagram, Email, WhatsApp e Telefone.

        Retorne APENAS um JSON válido com esta estrutura exata:
        {
          "instagram": "Texto curto e direto para DM...",
          "email": "Assunto: ... \\n\\nCorpo do email...",
          "whatsapp": "Texto conversacional e direto...",
          "phone": "Roteiro passo a passo e objeções..."
        }

        REGRAS PARA CADA CANAL:

        1. **Instagram (DM)**:
           - Curto, direto e levemente casual (respeitando o Tom).
           - Saudação com nome.
           - 1 frase de conexão com o nicho.
           - 1-2 frases de oferta/benefício.
           - CTA simples (ex: "podemos conversar?").
           - Sem assunto. Max 1 emoji.

        2. **E-mail**:
           - Deve começar com uma linha "Assunto: [Assunto Persuasivo]".
           - Saudação formal/neutra.
           - 2-3 parágrafos curtos: Quem é você, conexão com nicho, como pode ajudar (objetivo) e cases (se houver).
           - Assinatura simples.

        3. **WhatsApp**:
           - Tom conversado e profissional.
           - Frases curtas com quebras de linha.
           - Saudação + Quem é você + Benefício principal.
           - CTA direta (ex: "Topa uma conversa rápida?").

        4. **Roteiro de Ligação**:
           - NÃO gere texto corrido. Gere um ROTEIRO estruturado em tópicos (Markdown):
             - 1. Abertura
             - 2. Conexão/Contexto
             - 3. Diagnóstico Rápido
             - 4. Apresentação da Solução (incluir Cases aqui se houver)
             - 5. Fechamento
           - LOGO ABAIXO do roteiro, adicione uma seção: "**Possíveis objeções e respostas sugeridas**" com 3-5 objeções comuns e como contornar.

        DADOS VARIÁVEIS:
        - Nome Responsável: ${contactName || 'Responsável'}
        - Empresa: ${companyName}
        - Nicho: ${niche}
        - Tom: ${tone}
        - Objetivo: ${objective}
        - Cases: ${cases || 'Nenhum case específico fornecido (use argumentos gerais de autoridade)'}
      `;

      const promptContent = `Gere as 4 abordagens agora.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: promptContent }]
          }
        ],
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      if (response.text) {
        setResults(JSON.parse(response.text));
      }
    } catch (error) {
      console.error("Error generating messages:", error);
      alert("Erro ao gerar mensagens. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const saveProject = () => {
    if (!results) return;
    if (!user) {
        alert("Você precisa estar logado para salvar.");
        return;
    }
    
    // Auto-generate name if empty
    const finalName = projectName.trim() || `Abordagem Multi-canal - ${companyName}`;
    
    const newProjectData = {
      name: finalName,
      date: new Date().toLocaleDateString("pt-BR"),
      prompt: JSON.stringify(results),
      formData: {
        companyName,
        contactName,
        niche,
        tone,
        objective,
        cases,
        messageType: 'Multi-channel'
      },
      userId: user.id,
      type: 'approach' as const
    };

    if (projectId) {
        // Update existing
        dbProjects.update({ ...newProjectData, id: projectId });
    } else {
        // Create new
        const created = dbProjects.create(newProjectData);
        setProjectId(created.id);
    }

    setProjectName(finalName);
    loadSavedApproaches();
    alert("Abordagem salva com sucesso!");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 px-4 md:px-0">
      
      {/* 1. Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Copy de Abordagem
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Gere mensagens personalizadas para conquistar clientes em todos os canais.
        </p>
      </div>

      <div className="space-y-8">
        
        {/* Form Section */}
        <Card className="bg-[#111111] border-[#252525] shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg text-white">Configuração da Abordagem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">1. Nome da Empresa</Label>
                <Input 
                  id="companyName" 
                  placeholder="Ex.: Pizzaria Sabor & Forno" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="bg-[#0f0f0f] border-[#333]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactName">2. Nome do Responsável</Label>
                <Input 
                  id="contactName" 
                  placeholder="Ex.: João" 
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="bg-[#0f0f0f] border-[#333]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="niche">3. Nicho de Atuação</Label>
              <Input 
                id="niche" 
                placeholder="Ex.: pizzaria, clínica de estética, barbearia" 
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="bg-[#0f0f0f] border-[#333]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>4. Tom da Mensagem</Label>
                <div className="flex gap-2">
                  {['Formal', 'Neutro', 'Informal'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={cn(
                        "flex-1 py-2 text-sm rounded-md border transition-all duration-200",
                        tone === t 
                          ? "bg-white text-black border-white font-medium" 
                          : "bg-transparent text-muted-foreground border-[#333] hover:border-gray-500"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="objective">5. Objetivo da Mensagem</Label>
                <select
                  id="objective"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-[#333] bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
                >
                  <option value="Vender produto/serviço">Vender produto/serviço</option>
                  <option value="Agendar reunião">Agendar reunião</option>
                  <option value="Apresentar portfólio">Apresentar portfólio</option>
                  <option value="Reativar cliente">Reativar cliente</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cases">6. Cases ou Resultados (Opcional)</Label>
              <Textarea 
                id="cases" 
                placeholder="Ex.: Já ajudei empresas do mesmo nicho a aumentar em 35% os pedidos online." 
                value={cases}
                onChange={(e) => setCases(e.target.value)}
                className="bg-[#0f0f0f] border-[#333] min-h-[80px]"
              />
            </div>

            <Button 
              className="w-full h-12 text-base font-semibold shadow-xl mt-4" 
              size="lg"
              onClick={generateMessages}
              isLoading={isGenerating}
              disabled={!companyName.trim() || !niche.trim()}
            >
              {!isGenerating && <Wand2 className="mr-2 h-5 w-5" />}
              Gerar Mensagens de Abordagem
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        {results && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-6">
             <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">Resultados Gerados</h2>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={generateMessages}>
                        <RefreshCw size={14} className="mr-2"/> Regenerar
                    </Button>
                    <Button variant="secondary" size="sm" onClick={saveProject}>
                        <Save size={14} className="mr-2"/> Salvar Abordagem
                    </Button>
                </div>
             </div>

             <div className="grid grid-cols-1 gap-6">
                
                {/* 1. Instagram */}
                <Card className="bg-[#111111] border-[#252525] shadow-lg overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-[#833ab4]/10 to-[#fd1d1d]/10 border-b border-[#252525] py-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base text-white flex items-center gap-2">
                                <Instagram size={18} className="text-[#E1306C]" />
                                Mensagem para Instagram (DM)
                            </CardTitle>
                            <Button 
                                variant="secondary" 
                                size="sm" 
                                className="h-8 text-xs bg-[#111] border-[#333] hover:bg-[#222]"
                                onClick={() => copyToClipboard(results.instagram, 'insta')}
                            >
                                {copiedStates['insta'] ? <Check size={14} className="mr-1 text-emerald-500" /> : <Copy size={14} className="mr-1" />}
                                {copiedStates['insta'] ? "Copiado" : "Copiar mensagem"}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed font-sans">
                            {results.instagram}
                        </div>
                    </CardContent>
                </Card>

                {/* 2. Email */}
                <Card className="bg-[#111111] border-[#252525] shadow-lg overflow-hidden">
                    <CardHeader className="bg-blue-500/5 border-b border-[#252525] py-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base text-white flex items-center gap-2">
                                <Mail size={18} className="text-blue-400" />
                                Mensagem para E-mail
                            </CardTitle>
                            <Button 
                                variant="secondary" 
                                size="sm" 
                                className="h-8 text-xs bg-[#111] border-[#333] hover:bg-[#222]"
                                onClick={() => copyToClipboard(results.email, 'email')}
                            >
                                {copiedStates['email'] ? <Check size={14} className="mr-1 text-emerald-500" /> : <Copy size={14} className="mr-1" />}
                                {copiedStates['email'] ? "Copiado" : "Copiar mensagem"}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed font-sans">
                            {results.email}
                        </div>
                    </CardContent>
                </Card>

                {/* 3. WhatsApp */}
                <Card className="bg-[#111111] border-[#252525] shadow-lg overflow-hidden">
                    <CardHeader className="bg-emerald-500/5 border-b border-[#252525] py-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base text-white flex items-center gap-2">
                                <MessageCircle size={18} className="text-emerald-400" />
                                Mensagem para WhatsApp
                            </CardTitle>
                            <Button 
                                variant="secondary" 
                                size="sm" 
                                className="h-8 text-xs bg-[#111] border-[#333] hover:bg-[#222]"
                                onClick={() => copyToClipboard(results.whatsapp, 'whatsapp')}
                            >
                                {copiedStates['whatsapp'] ? <Check size={14} className="mr-1 text-emerald-500" /> : <Copy size={14} className="mr-1" />}
                                {copiedStates['whatsapp'] ? "Copiado" : "Copiar mensagem"}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed font-sans">
                            {results.whatsapp}
                        </div>
                    </CardContent>
                </Card>

                {/* 4. Phone Script */}
                <Card className="bg-[#111111] border-[#252525] shadow-lg overflow-hidden">
                    <CardHeader className="bg-orange-500/5 border-b border-[#252525] py-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base text-white flex items-center gap-2">
                                <Phone size={18} className="text-orange-400" />
                                Roteiro de Ligação
                            </CardTitle>
                            <Button 
                                variant="secondary" 
                                size="sm" 
                                className="h-8 text-xs bg-[#111] border-[#333] hover:bg-[#222]"
                                onClick={() => copyToClipboard(results.phone, 'phone')}
                            >
                                {copiedStates['phone'] ? <Check size={14} className="mr-1 text-emerald-500" /> : <Copy size={14} className="mr-1" />}
                                {copiedStates['phone'] ? "Copiado" : "Copiar roteiro"}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                             <div className="whitespace-pre-wrap font-sans">
                                {results.phone}
                             </div>
                        </div>
                    </CardContent>
                </Card>

             </div>
          </div>
        )}

        {/* Saved Approaches List */}
        <div className="space-y-4 pt-8">
            <h2 className="text-2xl font-bold text-white tracking-tight border-b border-[#252525] pb-2">
               Abordagens Salvas
            </h2>

            {savedApproaches.length === 0 ? (
               <div className="py-12 text-center border border-dashed border-[#252525] rounded-xl bg-[#0f0f0f]">
                  <MessageSquare className="h-12 w-12 text-neutral-700 mx-auto mb-3 opacity-50" />
                  <p className="text-neutral-500">Nenhuma abordagem salva ainda.</p>
               </div>
            ) : (
               <div className="rounded-xl border border-[#252525] overflow-hidden bg-[#111111]">
                  <div className="overflow-x-auto">
                     <table className="w-full text-sm text-left">
                        <thead className="bg-[#1A1A1A] text-neutral-400 font-medium uppercase text-xs tracking-wider">
                           <tr>
                              <th className="px-6 py-4">Empresa</th>
                              <th className="px-6 py-4">Nicho</th>
                              <th className="px-6 py-4">Data</th>
                              <th className="px-6 py-4 text-right">Ações</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-[#252525]">
                           {savedApproaches.map((approach) => (
                              <tr key={approach.id} className="hover:bg-[#161616] transition-colors group">
                                 <td className="px-6 py-4 font-medium text-white">{approach.formData.companyName}</td>
                                 <td className="px-6 py-4 text-neutral-300">{approach.formData.niche}</td>
                                 <td className="px-6 py-4 text-neutral-500">{approach.date}</td>
                                 <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                       <button 
                                          onClick={() => loadApproach(approach)}
                                          className="p-1.5 rounded-md text-neutral-500 hover:text-white hover:bg-[#222] transition-colors"
                                          title="Visualizar"
                                       >
                                          <Eye size={16} />
                                       </button>
                                       <button 
                                          onClick={() => handleDelete(approach.id)}
                                          className="p-1.5 rounded-md text-neutral-500 hover:text-red-400 hover:bg-red-950/20 transition-colors"
                                          title="Excluir"
                                       >
                                          <Trash2 size={16} />
                                       </button>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default GenerateApproach;