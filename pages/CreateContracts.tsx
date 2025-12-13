import React, { useState, useEffect } from "react";
import { FileText, Wand2, Save, Printer, Trash2, Check, Copy, ChevronDown, Download, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Label } from "../components/ui/Label";
import { GoogleGenAI } from "@google/genai";
import { Project } from "../types";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";
import { dbProjects } from "../lib/db";

const CONTRACT_TYPES = [
  "Criação de Site One Page",
  "Criação de Landing Page",
  "Site Institucional",
  "Loja Virtual",
  "Manutenção Mensal",
  "Pacote de Landing Pages",
  "Outro"
];

const DURATIONS = [
  "Projeto pontual",
  "3 meses",
  "6 meses",
  "12 meses",
  "Prazo personalizado"
];

const CreateContracts: React.FC = () => {
  const { user } = useAuth();
  
  // --- Form State ---
  const [companyName, setCompanyName] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [contractType, setContractType] = useState("");
  const [value, setValue] = useState("");
  const [duration, setDuration] = useState("");
  const [customDuration, setCustomDuration] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [additionalClauses, setAdditionalClauses] = useState("");
  
  // Options State
  const [includeConfidentiality, setIncludeConfidentiality] = useState(false);
  const [includeFines, setIncludeFines] = useState(false);

  // Output & Processing State
  const [generatedContract, setGeneratedContract] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedContracts, setSavedContracts] = useState<Project[]>([]);
  const [hasCopied, setHasCopied] = useState(false);

  // Load saved contracts on mount
  useEffect(() => {
    if (user) loadSavedContracts();
  }, [user]);

  const loadSavedContracts = () => {
    if (!user) return;
    const allProjects = dbProjects.getByUserId(user.id);
    const contracts = allProjects.filter(p => p.type === 'contract');
    // Sort by newest first
    setSavedContracts(contracts.sort((a, b) => parseInt(b.id) - parseInt(a.id)));
  };

  const generateContract = async () => {
    if (!companyName.trim() || !contractType.trim()) {
      alert("Por favor, preencha o Nome da Empresa e o Tipo de Contrato.");
      return;
    }
    setIsGenerating(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemInstruction = `
        Atue como um Advogado Especialista em Contratos Comerciais e Digitais no Brasil.
        Redija um contrato profissional, completo e juridicamente válido com base nas informações fornecidas.
        
        O contrato deve conter:
        1. Identificação das Partes (CONTRATANTE: ${companyName}, CNPJ: ${cnpj || 'A definir'} e CONTRATADO: Profissional/Empresa de Desenvolvimento Web).
        2. Objeto do Contrato (${contractType} + ${deliverables}).
        3. Obrigações do Contratado e do Contratante.
        4. Preço e Forma de Pagamento (Valor: ${value}).
        5. Prazo/Duração (${duration === 'Prazo personalizado' ? customDuration : duration}).
        ${includeConfidentiality ? '6. Cláusula de Confidencialidade e Não-Divulgação (NDA).' : ''}
        ${includeFines ? '7. Cláusulas de Multas por atraso/descumprimento e Rescisão Antecipada.' : ''}
        ${additionalClauses ? `8. Cláusulas Adicionais: ${additionalClauses}` : ''}
        9. Foro de Eleição.

        Estruture com títulos claros e cláusulas numeradas. Deixe espaços como [________________] para datas ou assinaturas.
      `;

      const promptContent = `
        Gere o contrato completo agora para a empresa ${companyName}.
      `;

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
          temperature: 0.5,
        }
      });

      if (response.text) {
        const finalText = response.text;
        setGeneratedContract(finalText);
        saveContractToHistory(finalText);
      }
    } catch (error) {
      console.error("Error generating contract:", error);
      alert("Erro ao gerar contrato. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const saveContractToHistory = (text: string) => {
    if (!user) return;

    const newProjectData = {
      name: `${companyName} - ${contractType}`,
      date: new Date().toLocaleDateString("pt-BR"),
      prompt: text,
      formData: {
        companyName,
        cnpj,
        contractType,
        value,
        duration: duration === 'Prazo personalizado' ? customDuration : duration,
        deliverables,
        additionalClauses,
        includeConfidentiality: String(includeConfidentiality),
        includeFines: String(includeFines)
      },
      type: 'contract' as const,
      userId: user.id
    };

    dbProjects.create(newProjectData);
    loadSavedContracts();
  };

  const exportPDF = (content: string) => {
    const printWindow = window.open('', '', 'height=800,width=800');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Contrato - Nizion IA</title>');
      printWindow.document.write(`
        <style>
          body { font-family: 'Times New Roman', serif; padding: 40px; line-height: 1.6; color: #000; }
          h1, h2, h3 { color: #000; font-family: Arial, sans-serif; }
          pre { white-space: pre-wrap; font-family: 'Times New Roman', serif; }
          .footer { margin-top: 50px; font-size: 12px; text-align: center; color: #666; border-top: 1px solid #ccc; padding-top: 10px; }
        </style>
      `);
      printWindow.document.write('</head><body>');
      printWindow.document.write('<div style="white-space: pre-wrap;">' + content + '</div>');
      printWindow.document.write('<div class="footer">Gerado via Nizion IA</div>');
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContract);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este contrato?")) {
      dbProjects.delete(id);
      loadSavedContracts();
    }
  };

  const loadContractForViewing = (project: Project) => {
    setGeneratedContract(project.prompt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 px-4 md:px-0 animate-in fade-in duration-500">
      
      {/* 1. Header */}
      <Card className="bg-[#111111] border-[#252525] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[100px] pointer-events-none -mr-20 -mt-20"></div>
        <CardContent className="p-8 space-y-2 relative z-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Gerar Contratos
          </h1>
          <p className="text-lg text-[#B3B3B3] max-w-2xl">
            Crie contratos profissionais personalizados para seus serviços digitais em segundos.
          </p>
        </CardContent>
      </Card>

      {/* 2. Form Section */}
      <Card className="bg-[#111111] border-[#252525]">
        <CardHeader>
           <CardTitle className="text-xl text-white">Detalhes do Projeto</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company Name */}
            <div className="space-y-2">
              <Label htmlFor="companyName" className="text-white">Nome da Empresa <span className="text-red-500">*</span></Label>
              <Input 
                id="companyName" 
                placeholder="Ex: Tech Solutions LTDA" 
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="bg-[#0f0f0f] border-[#333]"
              />
            </div>

            {/* CNPJ */}
            <div className="space-y-2">
              <Label htmlFor="cnpj" className="text-white">CNPJ</Label>
              <Input 
                id="cnpj" 
                placeholder="00.000.000/0000-00" 
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                className="bg-[#0f0f0f] border-[#333]"
              />
            </div>

            {/* Contract Type */}
            <div className="space-y-2">
              <Label htmlFor="contractType" className="text-white">Tipo de Contrato <span className="text-red-500">*</span></Label>
              <div className="relative">
                <select
                  id="contractType"
                  value={contractType}
                  onChange={(e) => setContractType(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-[#333] bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all appearance-none"
                >
                  <option value="" disabled>Selecione o tipo</option>
                  {CONTRACT_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* Value */}
            <div className="space-y-2">
              <Label htmlFor="value" className="text-white">Valor (R$)</Label>
              <Input 
                id="value" 
                placeholder="R$ 0,00" 
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="bg-[#0f0f0f] border-[#333]"
              />
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label htmlFor="duration" className="text-white">Duração</Label>
              <div className="relative">
                <select
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-[#333] bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all appearance-none"
                >
                  <option value="" disabled>Selecione</option>
                  {DURATIONS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
              {duration === 'Prazo personalizado' && (
                <Input 
                  placeholder="Digite o prazo (ex: 45 dias)" 
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  className="mt-2 bg-[#0f0f0f] border-[#333]"
                />
              )}
            </div>
          </div>

          {/* Deliverables */}
          <div className="space-y-2">
             <Label htmlFor="deliverables" className="text-white">Entregáveis Específicos</Label>
             <Textarea 
               id="deliverables" 
               placeholder="Ex: 3 landing pages, 1 sistema de agendamento, integração com WhatsApp..." 
               value={deliverables}
               onChange={(e) => setDeliverables(e.target.value)}
               className="bg-[#0f0f0f] border-[#333] min-h-[80px]"
             />
          </div>

          {/* Additional Clauses */}
          <div className="space-y-2">
             <Label htmlFor="additionalClauses" className="text-white">Cláusulas Adicionais</Label>
             <Textarea 
               id="additionalClauses" 
               placeholder="Pode deixar vazio se não tiver nada extra." 
               value={additionalClauses}
               onChange={(e) => setAdditionalClauses(e.target.value)}
               className="bg-[#0f0f0f] border-[#333] min-h-[80px] placeholder:text-neutral-600"
             />
          </div>

          {/* Checkboxes */}
          <div className="space-y-3 pt-2">
            <label className="flex items-center gap-3 cursor-pointer group">
               <div className={`w-5 h-5 rounded border border-[#444] flex items-center justify-center transition-colors ${includeConfidentiality ? 'bg-white border-white' : 'bg-[#0f0f0f] group-hover:border-[#666]'}`}>
                  {includeConfidentiality && <Check size={14} className="text-black" />}
               </div>
               <input 
                 type="checkbox" 
                 className="hidden" 
                 checked={includeConfidentiality}
                 onChange={() => setIncludeConfidentiality(!includeConfidentiality)}
               />
               <span className="text-sm text-neutral-300 select-none">Incluir cláusula de confidencialidade</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer group">
               <div className={`w-5 h-5 rounded border border-[#444] flex items-center justify-center transition-colors ${includeFines ? 'bg-white border-white' : 'bg-[#0f0f0f] group-hover:border-[#666]'}`}>
                  {includeFines && <Check size={14} className="text-black" />}
               </div>
               <input 
                 type="checkbox" 
                 className="hidden" 
                 checked={includeFines}
                 onChange={() => setIncludeFines(!includeFines)}
               />
               <span className="text-sm text-neutral-300 select-none">Incluir cláusulas de multas e rescisão</span>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-[#252525] mt-6">
             <Button 
               variant="secondary" 
               className="w-full sm:w-auto bg-[#1A1A1A] border-[#333] text-white hover:bg-[#222]" 
               onClick={() => generatedContract && exportPDF(generatedContract)}
               disabled={!generatedContract}
             >
               <Download size={16} className="mr-2" />
               Baixar PDF
             </Button>
             
             <Button 
               className="w-full sm:w-auto shadow-xl h-10 px-8" 
               onClick={generateContract}
               isLoading={isGenerating}
             >
               {!isGenerating && <Wand2 size={16} className="mr-2" />}
               Gerar Contrato
             </Button>
          </div>

        </CardContent>
      </Card>

      {/* 4. Generated Contract Preview */}
      {generatedContract && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           <Card className="bg-[#111111] border-[#252525] shadow-lg">
             <CardHeader className="flex flex-row items-center justify-between border-b border-[#252525] pb-4">
               <div>
                  <CardTitle className="text-xl text-white">Contrato Gerado</CardTitle>
                  <CardDescription>Revise o documento abaixo antes de exportar.</CardDescription>
               </div>
               <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-xs"
                  onClick={copyToClipboard}
               >
                  {hasCopied ? <Check size={14} className="mr-1 text-emerald-500" /> : <Copy size={14} className="mr-1" />}
                  {hasCopied ? "Copiado" : "Copiar Texto"}
               </Button>
             </CardHeader>
             <CardContent className="p-0">
               <div className="h-[500px] overflow-y-auto p-6 md:p-8 bg-white text-black font-serif text-sm md:text-base leading-relaxed whitespace-pre-wrap selection:bg-blue-100">
                 {generatedContract}
               </div>
             </CardContent>
           </Card>
        </div>
      )}

      {/* 5. Saved Contracts Section */}
      <div className="space-y-4 pt-8">
         <h2 className="text-2xl font-bold text-white tracking-tight border-b border-[#252525] pb-2">
            Contratos Salvos
         </h2>

         {savedContracts.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-[#252525] rounded-xl bg-[#0f0f0f]">
               <FileText className="h-12 w-12 text-neutral-700 mx-auto mb-3 opacity-50" />
               <p className="text-neutral-500">Nenhum contrato salvo ainda. Gere seu primeiro contrato acima.</p>
            </div>
         ) : (
            <div className="rounded-xl border border-[#252525] overflow-hidden bg-[#111111]">
               <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                     <thead className="bg-[#1A1A1A] text-neutral-400 font-medium uppercase text-xs tracking-wider">
                        <tr>
                           <th className="px-6 py-4">Empresa</th>
                           <th className="px-6 py-4">Tipo</th>
                           <th className="px-6 py-4">Valor</th>
                           <th className="px-6 py-4">Data</th>
                           <th className="px-6 py-4 text-right">Ações</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-[#252525]">
                        {savedContracts.map((contract) => (
                           <tr key={contract.id} className="hover:bg-[#161616] transition-colors group">
                              <td className="px-6 py-4 font-medium text-white">{contract.formData.companyName}</td>
                              <td className="px-6 py-4 text-neutral-300">{contract.formData.contractType}</td>
                              <td className="px-6 py-4 text-neutral-300">{contract.formData.value || '-'}</td>
                              <td className="px-6 py-4 text-neutral-500">{contract.date}</td>
                              <td className="px-6 py-4 text-right">
                                 <div className="flex justify-end gap-2">
                                    <button 
                                       onClick={() => loadContractForViewing(contract)}
                                       className="p-1.5 rounded-md text-neutral-500 hover:text-white hover:bg-[#222] transition-colors"
                                       title="Ver Contrato"
                                    >
                                       <Eye size={16} />
                                    </button>
                                    <button 
                                       onClick={() => exportPDF(contract.prompt)}
                                       className="p-1.5 rounded-md text-neutral-500 hover:text-white hover:bg-[#222] transition-colors"
                                       title="Baixar PDF"
                                    >
                                       <Printer size={16} />
                                    </button>
                                    <button 
                                       onClick={() => handleDelete(contract.id)}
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
  );
};

export default CreateContracts;