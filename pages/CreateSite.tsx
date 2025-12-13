
import React, { useState, useEffect } from "react";
import { Copy, Check, Sparkles, Wand2, Save, ExternalLink, LayoutTemplate, PenLine, ChevronRight, ShoppingBag, Globe, MonitorPlay, Star, Pizza, Scissors, Dumbbell, Stethoscope, Scale, Briefcase, ShoppingCart, Video, Zap, Building2, CheckCircle2, RefreshCw, Utensils, Camera, Calculator, Brain, Laptop, Users, Apple, ArrowLeft, Palette, Type, MessageSquare, Layout } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Textarea } from "../components/ui/Textarea";
import { Label } from "../components/ui/Label";
import { Project } from "../types";
import { useLocation, useNavigate } from "react-router-dom";
import { GoogleGenAI } from "@google/genai";
import { AnimatedShinyText } from "../components/ui/animated-shiny-text";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";
import { dbProjects } from "../lib/db";

// --- Types & Constants ---

type Category = 'Todos' | 'Negócios Locais' | 'Saúde & Estética' | 'Profissionais Liberais' | 'E-commerce' | 'Infoprodutos' | 'Serviços B2B';

interface Template {
  id: string;
  title: string;
  category: Category;
  icon: React.ElementType;
  description: string;
  features: string[];
  isPopular?: boolean;
  prompt: string;
  targetAudience: string; // New field
}

const CATEGORIES: Category[] = [
  'Todos',
  'Negócios Locais',
  'Saúde & Estética',
  'Profissionais Liberais',
  'E-commerce',
  'Infoprodutos',
  'Serviços B2B'
];

const VISUAL_STYLES = ["Minimalista", "Futurista", "Dark Mode", "Neon", "Clássico"];
const TONES = ["Formal", "Neutro", "Informal"];
const LANGUAGES = ["Português (BR)", "Inglês (US)", "Espanhol"];

const TEMPLATES: Template[] = [
  // 1. NEGÓCIOS LOCAIS
  {
    id: 'hamburgueria',
    title: 'Hamburgueria Delivery',
    category: 'Negócios Locais',
    icon: Utensils,
    isPopular: true,
    description: 'Landing focada em pedidos online, cardápio e promoções de hambúrgueres artesanais.',
    features: ['Hero com oferta principal', 'Cardápio interativo', 'Depoimentos', 'Como pedir passo a passo', 'FAQ de entrega'],
    targetAudience: 'Hamburguerias, lanchonetes e food trucks que querem aumentar pedidos online.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Hamburgueria Delivery.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples, apetitoso e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'barbearia',
    title: 'Barbearia Masculina',
    category: 'Negócios Locais',
    icon: Scissors,
    description: 'Landing para barbearias que querem lotar a agenda com agendamentos online.',
    features: ['Destaque para estilos', 'Galeria/portfólio', 'Botão de agendamento', 'Depoimentos', 'Sobre a barbearia'],
    targetAudience: 'Barbeiros e salões masculinos focados em agendamento.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Barbearia Masculina.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'academia',
    title: 'Academia / Studio Fitness',
    category: 'Negócios Locais',
    icon: Dumbbell,
    description: 'Página para academias, box de CrossFit ou studios de treino funcional.',
    features: ['Benefícios do método', 'Planos e valores', 'Horários de aulas', 'Fotos do espaço', 'CTA para teste grátis'],
    targetAudience: 'Academias, studios de yoga, crossfit e personal trainers.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Academia / Studio Fitness.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'imobiliaria',
    title: 'Imobiliária / Corretor',
    category: 'Negócios Locais',
    icon: Building2,
    description: 'Landing para imobiliárias ou corretores que querem captar leads de compra/locação.',
    features: ['Destaque da região', 'Tipos de imóveis', 'Formulário de contato', 'Depoimentos', 'Processo de atendimento'],
    targetAudience: 'Corretores de imóveis e imobiliárias locais.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Imobiliária / Corretor.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },

  // 2. SAÚDE & ESTÉTICA
  {
    id: 'estetica',
    title: 'Clínica de Estética',
    category: 'Saúde & Estética',
    icon: Sparkles,
    isPopular: true,
    description: 'Focada em captação de leads para procedimentos estéticos (rosto/corpo).',
    features: ['Hero com transformação', 'Lista de procedimentos', 'Antes e depois', 'Depoimentos', 'CTA avaliação gratuita'],
    targetAudience: 'Clínicas de estética, dermatologistas e biomédicos.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Clínica de Estética.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'dentista',
    title: 'Consultório Odontológico',
    category: 'Saúde & Estética',
    icon: Stethoscope,
    description: 'Para dentistas que querem atrair pacientes para tratamentos específicos.',
    features: ['Tratamentos principais', 'Diferenciais da clínica', 'Equipe / currículo', 'Perguntas frequentes', 'Agendamento online'],
    targetAudience: 'Dentistas, ortodontistas e clínicas odontológicas.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Consultório Odontológico.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'nutricionista',
    title: 'Nutricionista',
    category: 'Saúde & Estética',
    icon: Apple,
    description: 'Para nutricionistas que vendem consultas, acompanhamento e planos alimentares.',
    features: ['Quem é o profissional', 'Problemas resolvidos', 'Como funciona', 'Provas sociais', 'CTA agendar consulta'],
    targetAudience: 'Nutricionistas e coaches de emagrecimento.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Nutricionista.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'psicologo',
    title: 'Psicólogo',
    category: 'Saúde & Estética',
    icon: Brain,
    description: 'Página para psicólogos que querem captação de pacientes para terapia.',
    features: ['Linhas de atuação', 'Como funcionam sessões', 'Benefícios', 'Sobre o profissional', 'CTA agendar'],
    targetAudience: 'Psicólogos e terapeutas.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Psicólogo.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },

  // 3. PROFISSIONAIS LIBERAIS & SERVIÇOS
  {
    id: 'advogado',
    title: 'Advogado Trabalhista',
    category: 'Profissionais Liberais',
    icon: Scale,
    description: 'Estruturada para captar leads de pessoas com dúvidas sobre direitos trabalhistas.',
    features: ['Situações atendidas', 'Explicação de direitos', 'Como funciona', 'FAQ dúvidas comuns', 'Contato qualificado'],
    targetAudience: 'Advogados trabalhistas e escritórios de advocacia.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Advogado Trabalhista.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'contador',
    title: 'Contador / Escritório',
    category: 'Profissionais Liberais',
    icon: Calculator,
    description: 'Página para captar empresas interessadas em contabilidade recorrente.',
    features: ['Serviços principais', 'Nichos atendidos', 'Benefícios da troca', 'Depoimentos', 'CTA diagnóstico'],
    targetAudience: 'Contadores e empresas de consultoria financeira.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Contador / Escritório Contábil.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'fotografo',
    title: 'Fotógrafo Profissional',
    category: 'Profissionais Liberais',
    icon: Camera,
    description: 'Para fotógrafos de eventos, ensaios ou casamentos.',
    features: ['Tipos de ensaio', 'Portfólio/galeria', 'Pacotes e diferenciais', 'Testemunhos', 'CTA orçamento'],
    targetAudience: 'Fotógrafos freelancers e estúdios.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Fotógrafo Profissional.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },

  // 4. INFOPRODUTOS & DIGITAL
  {
    id: 'curso-online',
    title: 'Curso Online',
    category: 'Infoprodutos',
    icon: MonitorPlay,
    description: 'Página de vendas para um curso online (qualquer tema).',
    features: ['Promessa e benefícios', 'Conteúdo do curso', 'Para quem é', 'Bônus e garantias', 'Botões de compra'],
    targetAudience: 'Produtores de conteúdo, professores e especialistas.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Curso Online.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'mentoria',
    title: 'Mentoria 1:1',
    category: 'Infoprodutos',
    icon: Users,
    isPopular: true,
    description: 'Para mentores que vendem acompanhamento individual ou em grupo.',
    features: ['Problemas resolvidos', 'Estrutura do programa', 'Quem é o mentor', 'Depoimentos', 'CTA aplicação'],
    targetAudience: 'Mentores, consultores e coaches.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Mentoria 1:1.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'agencia',
    title: 'Agência de Marketing',
    category: 'Serviços B2B',
    icon: Zap,
    description: 'Captação de empresas interessadas em tráfego pago, social media, SEO etc.',
    features: ['Serviços oferecidos', 'Nichos com resultados', 'Estudos de caso', 'Processo de trabalho', 'Formulário'],
    targetAudience: 'Agências digitais e freelancers de marketing.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Agência de Marketing Digital.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  },
  {
    id: 'saas',
    title: 'Software/SaaS',
    category: 'Serviços B2B',
    icon: Laptop,
    description: 'Template genérico para qualquer SaaS (gestão, CRM, financeiro etc.).',
    features: ['Problema resolvido', 'Principais features', 'Visual das telas', 'Planos e preços', 'FAQ'],
    targetAudience: 'Startups, desenvolvedores e empresas de tecnologia.',
    prompt: `Você é um copywriter profissional especialista em criação de landing pages que convertem para Software/SaaS.
Gere toda a copy de uma landing page completa para {{nome_empresa}}, localizada em {{cidade}}, com o objetivo principal de {{objetivo_site}}.
Use tom de voz {{tom_voz}}, simples e persuasivo, focando nos benefícios mais importantes para esse tipo de negócio.
Entregue o resultado estruturado em seções apropriadas para esse nicho (hero, benefícios, serviços/produtos, provas sociais, sobre, FAQ, chamada final etc.).`
  }
];

const CreateSite: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Mode & Navigation State
  const [mode, setMode] = useState<'templates' | 'scratch'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>('Todos');

  // Input State
  const [description, setDescription] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [city, setCity] = useState("");
  const [siteObjective, setSiteObjective] = useState("");
  
  // Advanced Customization State
  const [projectName, setProjectName] = useState("");
  const [visualStyle, setVisualStyle] = useState("Minimalista");
  const [primaryColor, setPrimaryColor] = useState("#000000");
  const [secondaryColor, setSecondaryColor] = useState("#D2D200");
  const [tone, setTone] = useState("Neutro");
  const [language, setLanguage] = useState("Português (BR)");
  
  // Output State
  const [generatedPrompt, setGeneratedPrompt] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  
  // Update/Version State
  const [updateObjective, setUpdateObjective] = useState<string | null>(null);
  const [projectVersion, setProjectVersion] = useState<number>(1.0);

  // Load project if passed via state (Edit mode)
  useEffect(() => {
    if (location.state) {
        const state = location.state as any;
        if (state.project) {
            const project = state.project as Project;
            setDescription(project.formData.description || project.formData.niche || "");
            setCompanyName(project.formData.companyName || "");
            setGeneratedPrompt(project.prompt);
            setProjectName(project.name);
            setProjectId(project.id);
            setProjectVersion(project.version || 1.0);
            
            // Try to extract extra fields if stored in formData (future proofing)
            if (project.formData.city) setCity(project.formData.city);
            if (project.formData.siteObjective) setSiteObjective(project.formData.siteObjective);
            if (project.formData.tone) setTone(project.formData.tone);
            if (project.formData.visualStyle) setVisualStyle(project.formData.visualStyle);
            if (project.formData.language) setLanguage(project.formData.language);

            // Check for update objective
            if (state.updateObjective) {
                setUpdateObjective(state.updateObjective);
            }

            setMode('scratch'); // Switch to scratch mode on edit
        }
    }
  }, [location.state]);

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    // Pre-fill some defaults based on template
    setTone("Neutro"); // Default
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTemplates = () => {
    setSelectedTemplate(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredTemplates = activeCategory === 'Todos' 
    ? TEMPLATES 
    : TEMPLATES.filter(t => t.category === activeCategory);

  const generatePrompt = async () => {
    if (!companyName.trim()) {
        alert("Por favor, preencha o Nome da Empresa.");
        return;
    }
    
    // If in scratch mode and no description, warn user
    if (mode === 'scratch' && !description.trim()) {
        alert("Por favor, preencha a descrição do projeto.");
        return;
    }

    setIsGenerating(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const objectiveContext = updateObjective 
        ? `ATENÇÃO: Este é um pedido de ATUALIZAÇÃO DE PROJETO com o objetivo principal: "${updateObjective}".
           Foque as modificações especificamente para atender a esse objetivo, mantendo o restante da estrutura coerente.`
        : "";

      const baseInstruction = `
        Atue como um Engenheiro de Prompts Sênior e Especialista em Criação de Conteúdo para Web.
        Sua tarefa é receber uma solicitação do usuário e transformá-la em um PROMPT MESTRE altamente detalhado e estruturado.
        O prompt gerado será usado posteriormente em LLMs para criar sites, landing pages ou campanhas.
        
        IMPORTANTE: O prompt de saída DEVE incluir explicitamente a linha: "Considerando a empresa: ${companyName}".
        
        ${objectiveContext}

        O prompt de saída deve conter:
        1. **Role**: Defina o papel da IA (ex: Copywriter Sênior, Designer UX).
        2. **Objetivo Claro**: O que deve ser feito.
        3. **Contexto e Detalhes**: Expanda a ideia do usuário. Se ele foi breve, infira um público-alvo e tom de voz adequados ao nicho.
        4. **Estrutura Recomendada**: Liste as seções ideais para o tipo de página solicitada.
        5. **Instruções de Estilo**: Sugestões de design e copy, incluindo as cores e estilo visual definidos.
        6. **Idioma**: O conteúdo deve ser gerado em ${language}.

        A resposta deve ser APENAS o prompt gerado.
      `;

      let userRequest = "";

      if (selectedTemplate) {
          // Template-based generation
          userRequest = `
            Template Base: ${selectedTemplate.title}
            Categoria: ${selectedTemplate.category}
            Empresa: ${companyName}
            Projeto: ${projectName || "Sem nome"}
            Descrição do Usuário: ${description}
            
            Personalizações Visuais:
            - Estilo: ${visualStyle}
            - Cor Primária: ${primaryColor}
            - Cor Secundária: ${secondaryColor}
            
            Personalizações de Texto:
            - Tom de Voz: ${tone}
            - Idioma: ${language}
            ${city ? `- Cidade/Local: ${city}` : ""}
            
            Prompt Base do Template (para referência de estrutura):
            "${selectedTemplate.prompt}"
          `;
      } else {
          // Scratch mode generation
          let finalDescription = description;
          if (city) finalDescription = finalDescription.replace(/{{cidade}}/g, city);
          if (siteObjective) finalDescription = finalDescription.replace(/{{objetivo_site}}/g, siteObjective);
          if (tone) finalDescription = finalDescription.replace(/{{tom_voz}}/g, tone);
          finalDescription = finalDescription.replace(/{{nome_empresa}}/g, companyName);

          // Append extra context if fields are filled but not in prompt text (fallback)
          if (city && !description.includes('{{cidade}}')) finalDescription += `\nLocalização: ${city}`;
          if (siteObjective && !description.includes('{{objetivo_site}}')) finalDescription += `\nObjetivo do Site: ${siteObjective}`;
          if (tone && !description.includes('{{tom_voz}}')) finalDescription += `\nTom de Voz: ${tone}`;

          userRequest = `Empresa: ${companyName}\nO que eu preciso: ${finalDescription}\n${updateObjective ? `Objetivo da atualização: ${updateObjective}` : ''}`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: userRequest }]
          }
        ],
        config: {
          systemInstruction: baseInstruction,
          temperature: 0.75,
        }
      });

      if (response.text) {
        setGeneratedPrompt(response.text);
      } else {
         throw new Error("No response text");
      }

    } catch (error) {
      console.error("Error generating prompt:", error);
      alert("Erro ao gerar prompt. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  };

  const saveProject = () => {
    const finalProjectName = projectName.trim() || companyName.trim() || "Novo Projeto";
    
    if (!user) {
        alert("Você precisa estar logado para salvar.");
        return;
    }
    
    // Increment version if updating
    const newVersion = updateObjective ? parseFloat((projectVersion + 0.1).toFixed(1)) : projectVersion;

    const newProjectData = {
      name: finalProjectName,
      date: new Date().toLocaleDateString("pt-BR"),
      prompt: generatedPrompt,
      formData: {
        description: description,
        companyName: companyName,
        city: city,
        siteObjective: siteObjective,
        tone: tone,
        visualStyle,
        language,
        primaryColor,
        secondaryColor
      },
      userId: user.id,
      type: 'site' as const, // Explicit type for filtering in MyProjects
      version: newVersion,
      updateObjective: updateObjective || undefined
    };

    if (projectId) {
        // Update existing
        dbProjects.update({
            ...newProjectData,
            id: projectId
        });
    } else {
        // Create new
        const created = dbProjects.create(newProjectData);
        setProjectId(created.id);
    }
    
    setProjectVersion(newVersion);
    setIsSaved(true);
    
    // Navigate after a short delay
    setTimeout(() => {
        setIsSaved(false);
        navigate("/my-projects");
    }, 1000);
  };

  // --- RENDER LOGIC ---

  // 1. Result View (Generated Prompt)
  if (generatedPrompt) {
    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-12 w-full px-4 md:px-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" onClick={() => setGeneratedPrompt("")}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
                </Button>
                <h2 className="text-2xl font-bold text-white">Resultado Gerado</h2>
            </div>
            
            <Card className="bg-muted/10 border-white/10">
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-2 border-b border-white/5">
                <div className="space-y-1">
                    <CardTitle className="text-xl text-white">Prompt Mestre</CardTitle>
                    <CardDescription>Aqui está seu prompt detalhado pronto para uso.</CardDescription>
                </div>
                <Button 
                    size="sm" 
                    variant={hasCopied ? "default" : "outline"} 
                    onClick={copyToClipboard}
                >
                    {hasCopied ? <Check size={16} className="mr-2" /> : <Copy size={16} className="mr-2" />}
                    {hasCopied ? "Copiado!" : "Copiar"}
                </Button>
                </CardHeader>
                <CardContent className="pt-6">
                <pre className="w-full rounded-lg bg-[#080808] p-4 md:p-6 text-xs md:text-sm text-gray-300 whitespace-pre-wrap overflow-y-auto border border-[#222] shadow-inner max-h-[500px] font-mono leading-relaxed">
                    {generatedPrompt}
                </pre>
                </CardContent>
            </Card>

            <div className="flex flex-col md:flex-row gap-4 p-6 bg-[#111] rounded-2xl border border-[#252525] shadow-lg items-end">
                <div className="w-full space-y-2">
                    <Label htmlFor="projectName">Nome do Projeto</Label>
                    <Input 
                    id="projectName"
                    placeholder="Dê um nome para salvar..."
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="w-full bg-[#080808] border-[#333]"
                    />
                </div>
                
                <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3 shrink-0 items-center">
                    <Button 
                        variant={isSaved ? "default" : "secondary"}
                        className={cn(
                            "w-full sm:w-auto px-6 gap-2 border-[#333] text-white hover:bg-[#222] transition-all duration-300",
                            isSaved ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-500" : "bg-[#1A1A1A]"
                        )}
                        onClick={saveProject}
                        disabled={isSaved}
                    >
                        {isSaved ? <CheckCircle2 size={16} className="animate-in zoom-in spin-in-90 duration-300" /> : <Save size={16} />}
                        <span>
                            {isSaved 
                                ? "Salvo!" 
                                : updateObjective 
                                    ? `Salvar v${(projectVersion + 0.1).toFixed(1)}` 
                                    : "Salvar Projeto"
                            }
                        </span>
                    </Button>

                    <a
                    href="https://lovable.dev/?via=uinsight&gad_source=1&gad_campaignid=23167670371&gbraid=0AAAAAqtaHh_crJ-t7KmEuUlSLHUYrgnxh&gclid=Cj0KCQiA6NTJBhDEARIsAB7QHD2Ne1Mu-AJo0OUFZ5BFfCGWqnTS2LF9egT-15NFnTL89vHfmr19tLAaAhqDEALw_wcB"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                        "group rounded-full border border-black/5 bg-neutral-100 text-base text-white transition-all ease-in hover:cursor-pointer hover:bg-neutral-200 dark:border-white/5 dark:bg-neutral-900 dark:hover:bg-neutral-800",
                        "h-10 px-4 flex items-center justify-center w-full sm:w-auto"
                    )}
                    >
                    <AnimatedShinyText className="inline-flex items-center justify-center transition ease-out hover:text-neutral-600 hover:duration-300 hover:dark:text-neutral-400">
                        <span className="font-medium whitespace-nowrap">✨ Criar Site</span>
                        <ExternalLink className="ml-2 size-4 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
                    </AnimatedShinyText>
                    </a>
                </div>
            </div>
        </div>
    );
  }

  // 2. Detail View (Template Selected)
  if (selectedTemplate) {
      return (
        <div className="max-w-6xl mx-auto space-y-6 pb-12 w-full px-4 md:px-0 animate-in fade-in slide-in-from-right-8 duration-500">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={handleBackToTemplates} className="text-muted-foreground hover:text-white">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para Templates
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left Column: Template Info */}
                <div className="lg:col-span-5 space-y-6">
                    <Card className="bg-[#111111] border-[#252525] sticky top-8">
                        <CardHeader className="space-y-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                <LayoutTemplate size={14} />
                                Template Selecionado
                            </div>
                            
                            <div className="space-y-4">
                                <div className="w-16 h-16 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center text-white">
                                    <selectedTemplate.icon size={32} />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold text-white font-heading">{selectedTemplate.title}</h2>
                                    <span className="inline-block mt-2 px-2.5 py-0.5 rounded-md bg-white/5 border border-white/5 text-xs text-neutral-400">
                                        {selectedTemplate.category}
                                    </span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold text-white uppercase tracking-wide">Descrição</h3>
                                <p className="text-sm text-neutral-400 leading-relaxed">
                                    {selectedTemplate.description}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold text-white uppercase tracking-wide">Seções do Site</h3>
                                <ul className="space-y-2">
                                    {selectedTemplate.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-neutral-400">
                                            <CheckCircle2 size={16} className="mt-0.5 text-emerald-500/70 shrink-0" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold text-white uppercase tracking-wide">Público-Alvo</h3>
                                <p className="text-sm text-neutral-400 leading-relaxed">
                                    {selectedTemplate.targetAudience}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-white/5">
                                <p className="text-xs text-neutral-600 italic">
                                    Este template foi otimizado para gerar páginas de alta conversão especificamente para este nicho.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Customization */}
                <div className="lg:col-span-7 space-y-6">
                    <Card className="bg-[#111111] border-[#252525]">
                        <CardHeader>
                            <CardTitle className="text-xl text-white flex items-center gap-2">
                                <Wand2 size={20} className="text-purple-400" />
                                Personalizações
                            </CardTitle>
                            <CardDescription>
                                Preencha os detalhes para a IA criar seu site exclusivo.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="projectName" className="text-white">Nome do Projeto</Label>
                                    <Input 
                                        id="projectName"
                                        placeholder="Ex: Hamburgueria Teste"
                                        value={projectName}
                                        onChange={(e) => setProjectName(e.target.value)}
                                        className="bg-[#0f0f0f] border-[#333]"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="companyName" className="text-white">Nome da Empresa <span className="text-red-500">*</span></Label>
                                    <Input 
                                        id="companyName"
                                        placeholder="Ex: Hamburgueria Sabor & Fogo"
                                        value={companyName}
                                        onChange={(e) => setCompanyName(e.target.value)}
                                        className="bg-[#0f0f0f] border-[#333]"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description" className="text-white">Descreva seu projeto (Opcional)</Label>
                                <Textarea 
                                    id="description"
                                    placeholder="Descreva em suas palavras o que você quer no seu site. Ex: 'Quero uma landing page focada em delivery via WhatsApp e combos promocionais.'"
                                    className="bg-[#0f0f0f] border-[#333] h-24 text-sm"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-white flex items-center gap-2">
                                    <Layout size={14} /> Estilo Visual
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {VISUAL_STYLES.map(style => (
                                        <button
                                            key={style}
                                            onClick={() => setVisualStyle(style)}
                                            className={cn(
                                                "px-4 py-2 rounded-full text-xs font-medium border transition-all duration-200",
                                                visualStyle === style
                                                    ? "bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                                                    : "bg-[#0f0f0f] text-neutral-400 border-[#333] hover:border-neutral-500 hover:text-white"
                                            )}
                                        >
                                            {style}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-white flex items-center gap-2">
                                        <Palette size={14} /> Cor Primária
                                    </Label>
                                    <div className="flex items-center gap-2">
                                        <div className="relative w-full">
                                            <input 
                                                type="color" 
                                                value={primaryColor}
                                                onChange={(e) => setPrimaryColor(e.target.value)}
                                                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                                            />
                                            <div className="w-full h-10 rounded-md border border-[#333] flex items-center px-3 bg-[#0f0f0f]">
                                                <div className="w-6 h-6 rounded-full border border-white/10 mr-2" style={{ backgroundColor: primaryColor }} />
                                                <span className="text-xs text-neutral-400 uppercase">{primaryColor}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-white flex items-center gap-2">
                                        <Palette size={14} /> Cor Secundária
                                    </Label>
                                    <div className="flex items-center gap-2">
                                        <div className="relative w-full">
                                            <input 
                                                type="color" 
                                                value={secondaryColor}
                                                onChange={(e) => setSecondaryColor(e.target.value)}
                                                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                                            />
                                            <div className="w-full h-10 rounded-md border border-[#333] flex items-center px-3 bg-[#0f0f0f]">
                                                <div className="w-6 h-6 rounded-full border border-white/10 mr-2" style={{ backgroundColor: secondaryColor }} />
                                                <span className="text-xs text-neutral-400 uppercase">{secondaryColor}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-white flex items-center gap-2">
                                        <MessageSquare size={14} /> Tom de Voz
                                    </Label>
                                    <select
                                        value={tone}
                                        onChange={(e) => setTone(e.target.value)}
                                        className="flex h-10 w-full rounded-md border border-[#333] bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
                                    >
                                        {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-white flex items-center gap-2">
                                        <Globe size={14} /> Idioma
                                    </Label>
                                    <select
                                        value={language}
                                        onChange={(e) => setLanguage(e.target.value)}
                                        className="flex h-10 w-full rounded-md border border-[#333] bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
                                    >
                                        {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="pt-6">
                                <Button 
                                    className="w-full h-14 text-lg shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] transition-all" 
                                    size="lg"
                                    onClick={generatePrompt}
                                    isLoading={isGenerating}
                                    disabled={!companyName.trim()}
                                >
                                    {!isGenerating && <Sparkles className="mr-2 h-5 w-5" />}
                                    Gerar site com IA
                                </Button>
                                <p className="text-center text-xs text-neutral-500 mt-3">
                                    Seu prompt personalizado será criado com base neste template e nas informações acima.
                                </p>
                            </div>

                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
      );
  }

  // 3. Main Dashboard (Templates & Scratch Switcher)
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 w-full px-4 md:px-0">
      
      {/* 1. Header Area */}
      {mode === 'templates' ? (
        <div className="text-center space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
          <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
            Templates Prontos
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Escolha um template de nicho e personalize sua landing page em poucos cliques.
          </p>
        </div>
      ) : (
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold font-heading tracking-tight bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">
            Editor de Prompt
          </h1>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Refine os detalhes do seu site para a IA gerar o conteúdo perfeito.
          </p>
        </div>
      )}

      {/* 2. Navigation / Mode Switcher */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex p-1 bg-muted/30 rounded-full border border-white/5">
           <button 
             onClick={() => setMode('templates')}
             className={cn(
               "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300",
               mode === 'templates' ? "bg-white text-black shadow-lg" : "text-muted-foreground hover:text-white"
             )}
           >
             Galeria de Templates
           </button>
           <button 
             onClick={() => setMode('scratch')}
             className={cn(
               "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300",
               mode === 'scratch' ? "bg-white text-black shadow-lg" : "text-muted-foreground hover:text-white"
             )}
           >
             Criar do Zero / Editar
           </button>
        </div>
      </div>

      {mode === 'templates' ? (
        <div className="space-y-8">
            
            {/* Category Filter Bar */}
            <div className="flex flex-wrap justify-center gap-2">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={cn(
                            "px-4 py-2 rounded-full text-sm border transition-all duration-200",
                            activeCategory === cat 
                                ? "bg-white/10 border-white text-white font-medium" 
                                : "bg-[#111] border-[#333] text-muted-foreground hover:border-[#666] hover:text-gray-300"
                        )}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in zoom-in-95 duration-500">
                {filteredTemplates.map((template) => (
                    <div 
                        key={template.id}
                        onClick={() => handleTemplateSelect(template)}
                        className="group relative bg-[#111111] border border-[#252525] rounded-xl overflow-hidden hover:border-neutral-500 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-all duration-300 cursor-pointer flex flex-col h-full"
                    >
                        {/* "Popular" Badge */}
                        {template.isPopular && (
                            <div className="absolute top-3 right-3 z-10">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                    Popular
                                </span>
                            </div>
                        )}

                        <div className="p-6 space-y-4 flex-1">
                            {/* Header */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-neutral-900 border border-white/10 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors duration-300">
                                        <template.icon size={20} />
                                    </div>
                                    <span className="text-xs font-medium text-neutral-500 border border-neutral-800 px-2 py-1 rounded-md bg-neutral-900/50">
                                        {template.category}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-white leading-tight group-hover:text-neutral-200 transition-colors">
                                    {template.title}
                                </h3>
                                <p className="text-sm text-neutral-400 line-clamp-2 leading-relaxed">
                                    {template.description}
                                </p>
                            </div>

                            {/* Features List */}
                            <div className="pt-4 border-t border-white/5">
                                <ul className="space-y-2">
                                    {template.features.slice(0, 4).map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-xs text-neutral-500">
                                            <CheckCircle2 size={12} className="mt-0.5 text-emerald-500/70" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Footer Action */}
                        <div className="p-4 bg-neutral-900/30 border-t border-white/5 flex items-center justify-between group-hover:bg-white/5 transition-colors">
                            <span className="text-xs font-medium text-neutral-400">Usar este template</span>
                            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black text-white transition-all">
                                <ChevronRight size={14} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredTemplates.length === 0 && (
                <div className="text-center py-20 text-muted-foreground">
                    <p>Nenhum template encontrado nesta categoria.</p>
                </div>
            )}
        </div>
      ) : (
        // --- Editor Mode (Scratch) ---
        <div className="animate-in fade-in slide-in-from-right-8 duration-500">
             
             {/* Update Objective Banner */}
             {updateObjective && (
                <div className="mb-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                        <RefreshCw size={18} />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-white">Modo de Atualização Ativo</h3>
                        <p className="text-xs text-blue-200 mt-1">
                            Objetivo desta atualização: <span className="font-bold text-white">{updateObjective}</span>.
                        </p>
                        <p className="text-xs text-neutral-400 mt-1">
                            A IA irá priorizar este objetivo ao gerar a nova versão do prompt.
                        </p>
                    </div>
                </div>
             )}

             <Card className="border-2 shadow-lg overflow-hidden bg-[#111111] border-[#252525]">
                <CardContent className="p-6 md:p-8 space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="companyName" className="text-base font-semibold text-white">
                            Nome da Empresa <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="companyName"
                            placeholder="Ex: TechSolutions, Café da Esquina..."
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            className="w-full bg-[#0f0f0f] border-[#333]"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="city" className="text-base font-semibold text-white">
                            Cidade <span className="text-xs text-neutral-500 font-normal">(Opcional)</span>
                        </Label>
                        <Input
                            id="city"
                            placeholder="Ex: São Paulo, SP"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full bg-[#0f0f0f] border-[#333]"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="siteObjective" className="text-base font-semibold text-white">
                            Objetivo do Site <span className="text-xs text-neutral-500 font-normal">(Opcional)</span>
                        </Label>
                        <Input
                            id="siteObjective"
                            placeholder="Ex: Vender mais, Agendar horários..."
                            value={siteObjective}
                            onChange={(e) => setSiteObjective(e.target.value)}
                            className="w-full bg-[#0f0f0f] border-[#333]"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tone" className="text-base font-semibold text-white">
                            Tom de Voz <span className="text-xs text-neutral-500 font-normal">(Opcional)</span>
                        </Label>
                        <Input
                            id="tone"
                            placeholder="Ex: Profissional, Divertido, Sério..."
                            value={tone}
                            onChange={(e) => setTone(e.target.value)}
                            className="w-full bg-[#0f0f0f] border-[#333]"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="description" className="text-sm font-medium text-white">
                            Prompt Base / Detalhes do Site <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex gap-3">
                             {description && (
                                <span className="text-xs text-muted-foreground cursor-pointer hover:text-white transition-colors" onClick={() => setDescription("")}>
                                    Limpar
                                </span>
                             )}
                        </div>
                    </div>
                    <Textarea
                        id="description"
                        placeholder="Descreva o que você precisa ou use um template..."
                        className="h-64 text-sm md:text-base resize-none w-full bg-[#0f0f0f] border-[#333] leading-relaxed font-mono"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                        Dica: As variáveis como {'{{nome_empresa}}'} serão substituídas automaticamente pelos campos acima.
                    </p>
                </div>
                
                <div className="w-full flex justify-center pt-4">
                    <Button
                        className="w-full h-12 text-base gap-2 shadow-xl"
                        size="lg"
                        onClick={generatePrompt}
                        disabled={!description.trim() || !companyName.trim() || isGenerating}
                        isLoading={isGenerating}
                    >
                        {!isGenerating && <Wand2 className="w-5 h-5" />}
                        {isGenerating 
                            ? "Gerando..." 
                            : updateObjective 
                                ? "Gerar Nova Versão com IA" 
                                : "Gerar Prompt Final com IA"
                        }
                    </Button>
                </div>
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  );
};

export default CreateSite;
