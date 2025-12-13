import React, { useState, useEffect } from "react";
import { 
  MapPin, 
  Wand2, 
  Save, 
  Star, 
  Phone, 
  Mail, 
  Filter, 
  Instagram, 
  Search, 
  Globe, 
  Check, 
  X, 
  Smartphone, 
  Eye, 
  Trash2, 
  List,
  AlertTriangle,
  Copy,
  MessageSquare,
  ExternalLink,
  RefreshCw,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Textarea } from "../components/ui/Textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../components/ui/tooltip";
import { Client, Project } from "../types";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";
import { dbProjects } from "../lib/db";
import { GoogleGenAI } from "@google/genai";

// --- Constants ---

const POPULAR_NICHES = [
  "Restaurantes",
  "Pizzarias",
  "Academias",
  "Salões de Beleza",
  "Clínicas",
  "Lojas",
  "Cafeterias",
  "Hotéis",
  "Oficinas",
  "Barbearias"
];

const QUICK_FILTERS = [
  { id: 'phone', label: 'Apenas com Telefone', icon: Smartphone },
  { id: 'website', label: 'Apenas com Website', icon: Globe },
];

const FindClients: React.FC = () => {
  const { user } = useAuth();
  
  // --- State ---
  
  // Search Form
  const [niche, setNiche] = useState("");
  const [country, setCountry] = useState("Brasil");
  const [stateAbbr, setStateAbbr] = useState("");
  const [city, setCity] = useState("");
  
  // Filters & Toggles
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  
  // Results & Processing
  const [clients, setClients] = useState<Client[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAiSource, setIsAiSource] = useState(false); // New state to track if data is from AI
  const [showSocialsModal, setShowSocialsModal] = useState(false);
  const [listName, setListName] = useState("");
  
  // Approach Modal State
  const [selectedClientForApproach, setSelectedClientForApproach] = useState<Client | null>(null);
  const [approachChannel, setApproachChannel] = useState<'whatsapp' | 'instagram' | 'email' | null>(null);
  const [generatedMessage, setGeneratedMessage] = useState("");
  const [isGeneratingMessage, setIsGeneratingMessage] = useState(false);
  const [hasCopiedMessage, setHasCopiedMessage] = useState(false);
  const [hasCopiedContact, setHasCopiedContact] = useState(false);
  
  // Saved Lists Logic
  const [savedLists, setSavedLists] = useState<Project[]>([]);
  
  // Favorites Logic (Local only)
  const [filterStatus, setFilterStatus] = useState<string>("todos");

  // --- Effects ---
  useEffect(() => {
    if (user) {
        loadSavedLists();
    }
  }, [user]);

  const loadSavedLists = () => {
    if (!user) return;
    const allProjects = dbProjects.getByUserId(user.id);
    const lists = allProjects.filter(p => p.type === 'client_list');
    // Sort by newest first
    setSavedLists(lists.sort((a, b) => parseInt(b.id) - parseInt(a.id)));
  };

  // --- Handlers ---

  const handleNicheSelect = (selected: string) => {
    setNiche(selected);
  };

  const toggleFilter = (filterId: string) => {
    setActiveFilters(prev => 
      prev.includes(filterId) 
        ? prev.filter(f => f !== filterId) 
        : [...prev, filterId]
    );
  };

  const getPhoneLink = (phone: string | undefined) => {
    if (!phone) return "#";
    const digits = phone.replace(/\D/g, "");
    if (digits.length >= 11) {
      return `https://wa.me/55${digits}`;
    }
    return `tel:${digits}`;
  };

  const handleViewList = (project: Project) => {
      try {
          const parsedClients = JSON.parse(project.prompt);
          setClients(parsedClients);
          setNiche(project.formData.niche || "");
          
          // Parse location back to state if possible
          if (project.formData.location) {
              const parts = project.formData.location.split(',');
              if (parts.length > 0) setCity(parts[0].trim());
              if (parts.length > 1) setStateAbbr(parts[1].trim());
          }
          
          // Assume saved lists might be AI generated if they have certain structure, 
          // but for simplicity we don't set isAiSource here unless we stored that metadata.
          // For now, assume saved lists are "static".
          setIsAiSource(false); 

          window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {
          console.error("Failed to parse client list", e);
          alert("Erro ao carregar lista.");
      }
  };

  const handleDeleteList = (id: string) => {
      if (confirm("Tem certeza que deseja excluir esta lista salva?")) {
          dbProjects.delete(id);
          loadSavedLists();
      }
  };

  // --- Approach Modal Handlers ---

  const openApproachModal = (client: Client, channel: 'whatsapp' | 'instagram' | 'email') => {
      // Validation
      if (channel === 'whatsapp' && !client.phone) return;
      if (channel === 'email' && !client.email) return;
      if (channel === 'instagram' && !client.instagram) return;

      setSelectedClientForApproach(client);
      setApproachChannel(channel);
      setGeneratedMessage("");
      setHasCopiedMessage(false);
      setHasCopiedContact(false);
  };

  const closeApproachModal = () => {
      setSelectedClientForApproach(null);
      setApproachChannel(null);
  };

  const generateApproachMessage = async () => {
      if (!selectedClientForApproach || !approachChannel) return;
      setIsGeneratingMessage(true);

      try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          
          const channelName = 
            approachChannel === 'whatsapp' ? 'WhatsApp' : 
            approachChannel === 'instagram' ? 'Instagram (Direct)' : 'E-mail';

          const systemInstruction = `
            Você é um Copywriter Especialista em Vendas B2B.
            Seu objetivo é gerar uma mensagem de abordagem fria altamente persuasiva para oferecer serviços de criação/otimização de sites.
            
            Canal: ${channelName}
            Cliente: ${selectedClientForApproach.businessName}
            Nicho: ${selectedClientForApproach.niche}
            Localização: ${selectedClientForApproach.location}

            Regras por canal:
            - WhatsApp: Tom conversacional, profissional mas amigável. Curto e direto. Termine com uma pergunta simples.
            - Instagram: Curto (máx 3-4 frases). Elogie algo do perfil (simulado) e faça a ponte para o site.
            - E-mail: Assunto chamativo. Corpo estruturado (Saudação, Conexão, Problema/Solução, CTA).
            
            Gere APENAS o texto da mensagem (e o assunto na primeira linha se for email). Não use aspas.
          `;

          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: [{ role: 'user', parts: [{ text: "Gere a copy de abordagem agora." }] }],
              config: { systemInstruction, temperature: 0.7 }
          });

          if (response.text) {
              setGeneratedMessage(response.text);
          }
      } catch (error) {
          console.error("Error generating approach:", error);
          alert("Erro ao gerar mensagem.");
      } finally {
          setIsGeneratingMessage(false);
      }
  };

  const copyContactInfo = () => {
      if (!selectedClientForApproach || !approachChannel) return;
      let text = "";
      if (approachChannel === 'whatsapp') text = selectedClientForApproach.phone || "";
      if (approachChannel === 'instagram') text = selectedClientForApproach.instagram || "";
      if (approachChannel === 'email') text = selectedClientForApproach.email || "";

      if (text) {
          navigator.clipboard.writeText(text);
          setHasCopiedContact(true);
          setTimeout(() => setHasCopiedContact(false), 2000);
      }
  };

  const copyMessage = () => {
      navigator.clipboard.writeText(generatedMessage);
      setHasCopiedMessage(true);
      setTimeout(() => setHasCopiedMessage(false), 2000);
  };

  const saveApproach = () => {
      if (!user || !selectedClientForApproach || !generatedMessage || !approachChannel) return;

      const newProjectData = {
          name: `Abordagem ${approachChannel} - ${selectedClientForApproach.businessName}`,
          date: new Date().toLocaleDateString("pt-BR"),
          prompt: JSON.stringify({ [approachChannel]: generatedMessage }), // Store in JSON structure to be compatible
          formData: {
              companyName: selectedClientForApproach.businessName,
              niche: selectedClientForApproach.niche,
              messageType: approachChannel
          },
          type: 'approach' as const,
          userId: user.id
      };

      dbProjects.create(newProjectData);
      alert("Abordagem salva em 'Gerar Abordagem'!");
  };

  // --- AI FALLBACK GENERATION ---
  
  const generateMockLeads = async () => {
      console.log("Using AI Fallback for leads...");
      setIsAiSource(true);
      
      try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          
          const systemInstruction = `
            Você é um assistente gerador de leads comerciais.
            O usuário está buscando empresas no nicho "${niche}" na cidade "${city}, ${stateAbbr}".
            
            Como a API de mapas não retornou resultados ou falhou, sua tarefa é gerar uma lista de 15 a 20 empresas FICTÍCIAS, mas altamente realistas e plausíveis para essa região e nicho.
            
            Retorne APENAS um JSON (array de objetos).
            Cada objeto deve ter:
            - businessName: Nome criativo e realista para o negócio.
            - description: Uma breve descrição do que fazem.
            - rating: Um número float entre 3.5 e 5.0.
            - reviews: Um número inteiro entre 10 e 300.
            - status: "Aberto agora" ou "Fechado agora" (aleatório).
            - address: Um endereço fictício mas com nomes de rua comuns no Brasil.
            - phone: Um telefone fictício no formato (XX) XXXXX-XXXX.
            - instagram: Um usuário fictício (ex: @nome_empresa).
            - email: Um email fictício (ex: contato@empresa.com.br).
            - website: Uma url fictícia ou string vazia.
          `;
          
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: [{ role: 'user', parts: [{ text: "Gere os leads agora." }] }],
              config: { 
                  systemInstruction, 
                  temperature: 0.8,
                  responseMimeType: "application/json"
              }
          });
          
          if (response.text) {
              const data = JSON.parse(response.text);
              const aiClients: Client[] = data.map((item: any) => ({
                  businessName: item.businessName,
                  niche: niche,
                  description: item.description || item.businessName,
                  location: city || "Local",
                  address: item.address,
                  rating: item.rating,
                  reviews: item.reviews,
                  status: item.status,
                  contactName: "Gerente", 
                  email: item.email,
                  instagram: item.instagram,
                  phone: item.phone,
                  website: item.website,
                  mapLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.businessName + ' ' + city)}`,
                  approachIdea: `Oferecer site profissional para ${item.businessName}`
              }));
              
              setClients(aiClients);
          } else {
              throw new Error("Empty AI response");
          }
      } catch (err) {
          console.error("AI Fallback failed:", err);
          alert("Não foi possível gerar leads nem via API nem via IA. Tente novamente.");
      }
  };


  // --- REAL DATA FETCHING (Google Places) ---

  const generateClients = async () => {
    if (!niche.trim()) {
      alert("Por favor, informe pelo menos o nicho.");
      return;
    }

    setIsGenerating(true);
    setClients([]); 
    setIsAiSource(false);

    try {
      // Check for API Key in environment
      const apiKey = process.env.GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
          console.warn("GOOGLE_PLACES_API_KEY missing. Switching to AI Mode.");
          await generateMockLeads();
          return;
      }

      const locationString = [city, stateAbbr, country].filter(Boolean).join(" ");
      const query = `${niche} em ${locationString}`;

      // 1. Text Search Request
      const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&language=pt-BR&key=${apiKey}`;
      
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();

      if (searchData.status === 'ZERO_RESULTS' || searchData.status === 'INVALID_REQUEST') {
         // Fallback to AI
         console.warn("Places API returned ZERO_RESULTS or error. Switching to AI Mode.");
         await generateMockLeads();
         return;
      }
      
      if (searchData.status !== 'OK') {
         // Other errors (Over Query Limit, Request Denied, etc) -> Fallback
         console.warn("Places API Error:", searchData.status);
         await generateMockLeads();
         return;
      }

      const results = searchData.results || [];
      const detailedClients: Client[] = [];

      // 2. Details Request for each result (Limit to 8 for performance/quota)
      const limit = 8;
      const topResults = results.slice(0, limit);

      await Promise.all(topResults.map(async (place: any) => {
         try {
             const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,rating,user_ratings_total,formatted_address,formatted_phone_number,website,opening_hours,url&language=pt-BR&key=${apiKey}`;
             const detailsRes = await fetch(detailsUrl);
             const detailsData = await detailsRes.json();
             
             const p = detailsData.result || place;

             // Filters
             const hasPhone = !!p.formatted_phone_number;
             const hasWebsite = !!p.website;

             if (activeFilters.includes('phone') && !hasPhone) return;
             if (activeFilters.includes('website') && !hasWebsite) return;

             // Status Logic
             let statusText = "Não informado";
             if (p.opening_hours && typeof p.opening_hours.open_now !== 'undefined') {
                 statusText = p.opening_hours.open_now ? "Aberto agora" : "Fechado agora";
             }

             const client: Client = {
                businessName: p.name,
                niche: niche,
                description: p.formatted_address,
                location: city || p.formatted_address,
                address: p.formatted_address,
                rating: p.rating || 0,
                reviews: p.user_ratings_total || 0,
                status: statusText as any,
                contactName: "", 
                email: "", // Places API usually doesn't return email
                instagram: "", // Places API usually doesn't return instagram
                phone: p.formatted_phone_number || "",
                website: p.website || "",
                mapLink: p.url || `https://www.google.com/maps/place/?q=place_id:${place.place_id}`,
                approachIdea: `Oferecer site profissional para ${p.name}`
             };

             detailedClients.push(client);
         } catch (err) {
             console.error("Error fetching details for place:", place.name, err);
         }
      }));

      // If strict filters filtered everyone out, or if something else happened resulting in 0
      if (detailedClients.length === 0) {
         console.warn("Filtered results yielded 0 leads. Switching to AI Mode for user satisfaction.");
         await generateMockLeads();
         return;
      }

      setClients(detailedClients);

    } catch (error) {
      console.error("Error generating clients:", error);
      // Fallback on network error or any crash
      await generateMockLeads();
    } finally {
      setIsGenerating(false);
    }
  };

  const saveList = () => {
    if (clients.length === 0) return;
    if (!user) {
        alert("Você precisa estar logado para salvar.");
        return;
    }

    if (!listName.trim()) {
        const defaultName = `${niche} - ${new Date().toLocaleDateString()}`;
        if(confirm(`Salvar como "${defaultName}"?`)) {
            setListName(defaultName);
        } else {
            return;
        }
    }
    
    const newProjectData = {
        name: listName || `${niche} - ${new Date().toLocaleDateString()}`,
        date: new Date().toLocaleDateString("pt-BR"),
        prompt: JSON.stringify(clients),
        formData: {
            niche,
            location: `${city}, ${stateAbbr}`
        },
        type: 'client_list' as const,
        userId: user.id
    };
    
    dbProjects.create(newProjectData);
    loadSavedLists(); // Refresh the list
    alert("Lista salva com sucesso!");
  };

  return (
    <TooltipProvider>
    <div className="max-w-5xl mx-auto space-y-8 pb-12 relative px-4 md:px-0 animate-in fade-in duration-500">
      
      {/* 1. Header Card */}
      <Card className="bg-[#111111] border-[#252525] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[100px] pointer-events-none -mr-20 -mt-20"></div>
        <CardContent className="p-8 space-y-2 relative z-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Buscar Novos Leads Reais
          </h1>
          <p className="text-lg text-[#B3B3B3] max-w-2xl">
            Encontre empresas reais via Google Places para oferecer seus sites.
          </p>
        </CardContent>
      </Card>

      {/* 2. Popular Niches Chips */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-[#666] uppercase tracking-wider">Nichos Populares</Label>
        <div className="flex flex-wrap gap-2">
          {POPULAR_NICHES.map((n) => {
            const isActive = niche.toLowerCase() === n.toLowerCase();
            return (
              <button
                key={n}
                onClick={() => handleNicheSelect(n)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm border transition-all duration-200",
                  isActive
                    ? "bg-[#222] border-white/30 text-white font-medium shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                    : "bg-[#111] border-[#252525] text-[#999] hover:border-[#444] hover:text-[#ccc]"
                )}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Quick Filters */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-[#666] uppercase tracking-wider">Filtros Rápidos</Label>
        <div className="flex flex-wrap gap-3">
          {QUICK_FILTERS.map((filter) => {
            const isActive = activeFilters.includes(filter.id);
            const Icon = filter.icon;
            return (
              <button
                key={filter.id}
                onClick={() => toggleFilter(filter.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm border transition-all duration-200",
                  isActive
                    ? "bg-[#1A1A1A] border-white/20 text-white font-medium"
                    : "bg-[#0A0A0A] border-[#252525] text-[#666] hover:border-[#333]"
                )}
              >
                {isActive && <Check size={14} className="text-emerald-500" />}
                {!isActive && <Icon size={14} />}
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Main Search Form */}
      <Card className="bg-[#111111] border-[#252525]">
        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Niche Input */}
            <div className="md:col-span-12 lg:col-span-4 space-y-2">
              <Label htmlFor="niche" className="text-white">Nicho de Mercado</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="niche"
                  placeholder="Ex.: pizzarias, clínicas, advogados"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  className="pl-9 bg-[#0f0f0f] border-[#333] h-11"
                />
              </div>
            </div>

            {/* Country */}
            <div className="md:col-span-4 lg:col-span-3 space-y-2">
              <Label htmlFor="country" className="text-white">País</Label>
              <select
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="flex h-11 w-full rounded-md border border-[#333] bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
              >
                <option value="Brasil">Brasil</option>
                <option value="Portugal">Portugal</option>
                <option value="Estados Unidos">Estados Unidos</option>
                <option value="Outro">Outro</option>
              </select>
            </div>

            {/* State */}
            <div className="md:col-span-4 lg:col-span-2 space-y-2">
              <Label htmlFor="state" className="text-white">Estado (UF)</Label>
              <Input
                id="state"
                placeholder="Ex.: SP"
                value={stateAbbr}
                onChange={(e) => setStateAbbr(e.target.value)}
                className="bg-[#0f0f0f] border-[#333] h-11 uppercase"
                maxLength={2}
              />
            </div>

            {/* City */}
            <div className="md:col-span-4 lg:col-span-3 space-y-2">
              <Label htmlFor="city" className="text-white">Cidade</Label>
              <Input
                id="city"
                placeholder="Ex.: São Paulo"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-[#0f0f0f] border-[#333] h-11"
              />
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <Button 
                className="w-full md:w-auto md:min-w-[200px] h-12 text-base gap-2 shadow-xl"
                size="lg"
                onClick={generateClients}
                isLoading={isGenerating}
                disabled={!niche.trim()}
            >
                {!isGenerating && <Wand2 className="w-5 h-5" />}
                Buscar empresas reais
            </Button>
          </div>
          <p className="text-center text-xs text-[#444]">
            Dados fornecidos por Google Places API
          </p>
        </CardContent>
      </Card>

      {/* 5. Results Section */}
      {clients.length > 0 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
            
            {/* AI Disclaimer Banner */}
            {isAiSource && (
                <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-900/20 border border-blue-800 text-blue-200">
                    <Info className="shrink-0 h-5 w-5 mt-0.5" />
                    <div className="text-sm">
                        <p className="font-semibold mb-1">Resultados Gerados por IA</p>
                        <p className="opacity-80 leading-relaxed">
                            Não conseguimos conectar com a API de mapas ou não foram encontrados resultados reais suficientes. 
                            Estes leads são <strong>sugestões fictícias criadas pela IA</strong> baseadas no nicho e região, 
                            apenas para fins de demonstração da ferramenta de prospecção e abordagem.
                        </p>
                    </div>
                </div>
            )}

            {/* Header Banner */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-[#252525] pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">
                        Resultados Encontrados
                    </h2>
                    <p className="text-[#B3B3B3] text-sm mt-1">
                        {clients.length} leads em potencial para <span className="text-white font-medium">{niche}</span> em <span className="text-white font-medium">{city || "local indefinido"}</span>.
                    </p>
                </div>
                
                <div className="flex items-center gap-2">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-9 border-[#333] bg-[#0B0B0B] text-[#B3B3B3] hover:text-white hover:bg-[#161616] gap-2 rounded-lg"
                        onClick={() => setFilterStatus(filterStatus === 'todos' ? 'aberto' : 'todos')}
                    >
                        <Filter size={14} />
                        {filterStatus === 'aberto' ? 'Apenas Abertos' : 'Todos os Status'}
                    </Button>
                    
                    <Button 
                        className="h-9 text-xs gap-2"
                        size="sm"
                        onClick={saveList}
                    >
                        <Save size={14} />
                        Salvar Lista
                    </Button>
                </div>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
                {clients.filter(c => filterStatus === 'aberto' ? c.status === 'Aberto agora' : true).map((client, index) => (
                    <div 
                        key={index} 
                        className="group relative bg-[#0B0B0B] border border-[#252525] rounded-xl p-5 hover:bg-[#111111] hover:shadow-[0_4px_20px_rgba(0,0,0,0.4)] transition-all duration-300 flex flex-col justify-between"
                    >
                        {/* Star Rating Badge (Top Right) */}
                        <div className="absolute top-4 right-4 flex items-center gap-1 bg-[#1A1A1A] border border-[#333] px-2 py-1 rounded text-[10px] text-white font-medium z-10">
                             <Star size={10} className="fill-yellow-500 text-yellow-500" />
                             {client.rating || 0}
                        </div>

                        {/* Card Body */}
                        <div className="space-y-4 mb-4">
                            {/* Header Info */}
                            <div>
                                <h3 className="text-lg font-bold text-[#F5F5F5] leading-tight pr-12">
                                    {client.businessName}
                                </h3>
                                <div className="flex items-center gap-3 mt-2 text-xs font-medium">
                                    <span className="text-[#666]">{client.niche}</span>
                                    <span className="w-1 h-1 rounded-full bg-[#333]"></span>
                                    <span className={cn(
                                        "px-1.5 py-0.5 rounded bg-white/5",
                                        client.status === "Aberto agora" ? "text-emerald-500" : (client.status === "Fechado agora" ? "text-red-500" : "text-gray-500")
                                    )}>
                                        {client.status || "Indefinido"}
                                    </span>
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-xs text-[#B3B3B3] line-clamp-2 leading-relaxed">
                                {client.description || `Empresa localizada em ${client.location}.`}
                            </p>

                            {/* Address */}
                            <div className="space-y-1">
                                <div className="flex items-start gap-2 text-xs text-[#999]">
                                    <MapPin size={14} className="shrink-0 mt-0.5" />
                                    <span>
                                        {client.address ? (
                                            <>
                                                {client.address}
                                            </>
                                        ) : client.location}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Card Footer Actions (The 4 Icons requested) */}
                        <div className="pt-4 border-t border-[#1F1F1F] flex items-center justify-between gap-4 mt-auto">
                            <div className="flex gap-3">
                                {/* 1. Location Button */}
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <a 
                                            href={client.mapLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group/btn flex items-center justify-center h-9 w-9 rounded-full bg-[#161616] text-[#B3B3B3] hover:text-white hover:bg-[#222] hover:scale-105 transition-all duration-200 border border-[#252525]" 
                                        >
                                            <MapPin size={16} strokeWidth={1.5} />
                                        </a>
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-[#1A1A1A] border border-[#333] text-white">
                                        <p>Ver no Mapa</p>
                                    </TooltipContent>
                                </Tooltip>
                                
                                {/* 2. Instagram Button (MODAL Trigger) */}
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        {client.instagram ? (
                                            <button 
                                                onClick={() => openApproachModal(client, 'instagram')}
                                                className="group/btn flex items-center justify-center h-9 w-9 rounded-full bg-[#161616] text-[#B3B3B3] hover:text-white hover:bg-[#222] hover:scale-105 transition-all duration-200 border border-[#252525]" 
                                            >
                                                <Instagram size={16} strokeWidth={1.5} />
                                            </button>
                                        ) : (
                                            <div className="flex items-center justify-center h-9 w-9 rounded-full bg-[#111] text-[#333] border border-[#222] cursor-not-allowed">
                                                <Instagram size={16} strokeWidth={1.5} />
                                            </div>
                                        )}
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-[#1A1A1A] border border-[#333] text-white">
                                        <p>{client.instagram ? "Abordar no Instagram" : "Instagram não informado"}</p>
                                    </TooltipContent>
                                </Tooltip>
                                
                                {/* 3. Email Button (MODAL Trigger) */}
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        {client.email ? (
                                            <button 
                                                onClick={() => openApproachModal(client, 'email')}
                                                className="group/btn flex items-center justify-center h-9 w-9 rounded-full bg-[#161616] text-[#B3B3B3] hover:text-white hover:bg-[#222] hover:scale-105 transition-all duration-200 border border-[#252525]" 
                                            >
                                                <Mail size={16} strokeWidth={1.5} />
                                            </button>
                                        ) : (
                                            <div className="flex items-center justify-center h-9 w-9 rounded-full bg-[#111] text-[#333] border border-[#222] cursor-not-allowed">
                                                <Mail size={16} strokeWidth={1.5} />
                                            </div>
                                        )}
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-[#1A1A1A] border border-[#333] text-white">
                                        <p>{client.email ? "Abordar por Email" : "Email não informado"}</p>
                                    </TooltipContent>
                                </Tooltip>

                                {/* 4. Phone/WhatsApp Button (MODAL Trigger) */}
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        {client.phone ? (
                                            <button 
                                                onClick={() => openApproachModal(client, 'whatsapp')}
                                                className="group/btn flex items-center justify-center h-9 w-9 rounded-full bg-[#161616] text-[#B3B3B3] hover:text-white hover:bg-[#222] hover:scale-105 transition-all duration-200 border border-[#252525]" 
                                            >
                                                <Phone size={16} strokeWidth={1.5} />
                                            </button>
                                        ) : (
                                            <div className="flex items-center justify-center h-9 w-9 rounded-full bg-[#111] text-[#333] border border-[#222] cursor-not-allowed">
                                                <Phone size={16} strokeWidth={1.5} />
                                            </div>
                                        )}
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-[#1A1A1A] border border-[#333] text-white">
                                        <p>{client.phone ? "Abordar via WhatsApp" : "Telefone não informado"}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </div>
                            
                            {/* Details Button */}
                            <button 
                                onClick={() => setShowSocialsModal(true)}
                                className="text-[10px] font-medium px-3 py-1.5 rounded-full bg-transparent hover:bg-white/5 text-[#666] hover:text-[#B3B3B3] transition-colors flex items-center gap-1"
                            >
                                + Info
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            {/* Empty State for Filter */}
            {clients.filter(c => filterStatus === 'aberto' ? c.status === 'Aberto agora' : true).length === 0 && (
                <div className="py-12 text-center text-[#666]">
                    <p>Nenhum resultado encontrado com o filtro atual.</p>
                    <Button variant="link" onClick={() => setFilterStatus('todos')} className="text-white mt-2">
                        Limpar filtros
                    </Button>
                </div>
            )}
        </div>
      )}

      {/* 6. Saved Lists Section */}
      <div className="space-y-4 pt-8">
         <h2 className="text-2xl font-bold text-white tracking-tight border-b border-[#252525] pb-2">
            Minhas Listas Salvas
         </h2>

         {savedLists.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-[#252525] rounded-xl bg-[#0f0f0f]">
               <List className="h-12 w-12 text-neutral-700 mx-auto mb-3 opacity-50" />
               <p className="text-neutral-500">Nenhuma lista salva ainda. Gere leads e salve sua primeira lista.</p>
            </div>
         ) : (
            <div className="rounded-xl border border-[#252525] overflow-hidden bg-[#111111]">
               <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                     <thead className="bg-[#1A1A1A] text-neutral-400 font-medium uppercase text-xs tracking-wider">
                        <tr>
                           <th className="px-6 py-4">Nome da Lista</th>
                           <th className="px-6 py-4">Nicho / Local</th>
                           <th className="px-6 py-4">Data</th>
                           <th className="px-6 py-4 text-right">Ações</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-[#252525]">
                        {savedLists.map((list) => (
                           <tr key={list.id} className="hover:bg-[#161616] transition-colors group">
                              <td className="px-6 py-4 font-medium text-white">{list.name}</td>
                              <td className="px-6 py-4 text-neutral-300">
                                {list.formData.niche} 
                                {list.formData.location && <span className="text-neutral-500 text-xs ml-1">({list.formData.location})</span>}
                              </td>
                              <td className="px-6 py-4 text-neutral-500">{list.date}</td>
                              <td className="px-6 py-4 text-right">
                                 <div className="flex justify-end gap-2">
                                    <button 
                                       onClick={() => handleViewList(list)}
                                       className="p-1.5 rounded-md text-neutral-500 hover:text-white hover:bg-[#222] transition-colors"
                                       title="Visualizar Lista"
                                    >
                                       <Eye size={16} />
                                    </button>
                                    <button 
                                       onClick={() => handleDeleteList(list.id)}
                                       className="p-1.5 rounded-md text-neutral-500 hover:text-red-400 hover:bg-red-950/20 transition-colors"
                                       title="Excluir Lista"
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

      {/* Socials Modal (Simple view for extra details) */}
      {showSocialsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#111] border border-[#333] shadow-2xl rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">Detalhes Completos</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowSocialsModal(false)} className="text-[#666] hover:text-white">
                <X size={18} />
              </Button>
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
              {clients.map((client, i) => (
                <div key={i} className="flex flex-col gap-2 p-4 rounded-lg bg-[#1A1A1A] border border-[#252525]">
                   <div className="flex justify-between items-start">
                      <div>
                         <span className="font-medium text-sm text-[#F5F5F5] block">{client.businessName}</span>
                         <span className="text-xs text-[#888]">{client.contactName || "Contato não informado"}</span>
                      </div>
                      <div className="text-right">
                          <span className={cn("text-[10px] px-2 py-0.5 rounded border block mb-1", client.status === "Aberto agora" ? "border-emerald-900 bg-emerald-950 text-emerald-500" : (client.status === "Fechado agora" ? "border-red-900 bg-red-950 text-red-500" : "border-gray-800 bg-gray-900 text-gray-400"))}>
                              {client.status}
                          </span>
                          <span className="text-[10px] text-[#555] block">
                             {client.reviews} avaliações
                          </span>
                      </div>
                   </div>
                   
                   {client.approachIdea && (
                       <div className="mt-2 p-2 bg-[#222] rounded border border-[#333]">
                           <span className="text-[10px] text-[#666] uppercase tracking-wider font-bold mb-1 block">Ideia de Abordagem</span>
                           <p className="text-xs text-[#ccc] italic">"{client.approachIdea}"</p>
                       </div>
                   )}

                   <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#252525]">
                      {client.email ? (
                          <div className="flex items-center gap-2 min-w-0">
                              <a href={`mailto:${client.email}`} className="text-xs text-[#888] hover:text-white flex items-center gap-1 truncate flex-1">
                                <Mail size={12} /> {client.email}
                              </a>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                    <button onClick={() => { navigator.clipboard.writeText(client.email); alert("Copiado!"); }} className="text-[#666] hover:text-white flex-shrink-0">
                                        <Copy size={12} />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent>Copiar E-mail</TooltipContent>
                              </Tooltip>
                          </div>
                      ) : <span className="text-xs text-[#444] flex items-center gap-1"><Mail size={12}/> Email não disp.</span>}
                      
                      {client.phone ? (
                          <a href={getPhoneLink(client.phone)} className="text-xs text-[#888] hover:text-white flex items-center gap-1 truncate">
                            <Phone size={12} /> {client.phone}
                          </a>
                      ) : <span className="text-xs text-[#444] flex items-center gap-1"><Phone size={12}/> Tel não disp.</span>}
                      
                      {client.instagram ? (
                          <a href="#" className="text-xs text-[#888] hover:text-white flex items-center gap-1 truncate">
                            <Instagram size={12} /> {client.instagram}
                          </a>
                      ) : <span className="text-xs text-[#444] flex items-center gap-1"><Instagram size={12}/> Insta não disp.</span>}
                      
                      {client.website ? (
                          <a href={client.website} target="_blank" className="text-xs text-[#888] hover:text-white flex items-center gap-1 truncate">
                            <Globe size={12} /> {client.website}
                          </a>
                      ) : <span className="text-xs text-[#444] flex items-center gap-1"><Globe size={12}/> Site não disp.</span>}
                   </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-2">
              <Button onClick={() => setShowSocialsModal(false)} variant="secondary">Fechar</Button>
            </div>
          </div>
        </div>
      )}

      {/* APPROACH MODAL (AI Generation) */}
      {selectedClientForApproach && approachChannel && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
             <div className="bg-[#111111] border border-[#333] shadow-2xl rounded-2xl max-w-xl w-full p-6 md:p-8 space-y-6 relative animate-in zoom-in-95 duration-300">
                 <button 
                    onClick={closeApproachModal}
                    className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="text-center space-y-2">
                    <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
                        {approachChannel === 'whatsapp' && <Phone className="text-emerald-500" />}
                        {approachChannel === 'instagram' && <Instagram className="text-[#E1306C]" />}
                        {approachChannel === 'email' && <Mail className="text-blue-500" />}
                        Abordagem via {approachChannel === 'whatsapp' ? 'WhatsApp' : approachChannel === 'instagram' ? 'Instagram' : 'E-mail'}
                    </h2>
                    <p className="text-sm text-neutral-400">
                        Gere mensagem personalizada para <span className="text-white font-medium">{selectedClientForApproach.businessName}</span>
                    </p>
                </div>

                <div className="p-3 bg-neutral-900/50 border border-neutral-800 rounded-lg flex items-center gap-3">
                    <div className={cn(
                        "p-2 rounded-full",
                        approachChannel === 'whatsapp' ? "bg-emerald-900/30 text-emerald-500" :
                        approachChannel === 'instagram' ? "bg-pink-900/30 text-[#E1306C]" :
                        "bg-blue-900/30 text-blue-500"
                    )}>
                        {approachChannel === 'whatsapp' && <MessageSquare size={18} />}
                        {approachChannel === 'instagram' && <Instagram size={18} />}
                        {approachChannel === 'email' && <Mail size={18} />}
                    </div>
                    <div className="flex-1">
                        <p className="text-xs font-medium text-white">
                            {approachChannel === 'whatsapp' && "WhatsApp – Mensagem direta e informal para conversa rápida"}
                            {approachChannel === 'instagram' && "Instagram – Mensagem curta para Direct (DM)"}
                            {approachChannel === 'email' && "E-mail – Mensagem mais detalhada e profissional"}
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label className="text-neutral-400 text-xs uppercase tracking-wider">
                        {approachChannel === 'whatsapp' && "Número do WhatsApp"}
                        {approachChannel === 'instagram' && "Usuário do Instagram"}
                        {approachChannel === 'email' && "E-mail de contato"}
                    </Label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Input 
                                readOnly 
                                value={
                                    approachChannel === 'whatsapp' ? selectedClientForApproach.phone : 
                                    approachChannel === 'instagram' ? selectedClientForApproach.instagram : 
                                    selectedClientForApproach.email
                                }
                                className="bg-[#080808] border-[#333] pr-10"
                            />
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <button 
                                        onClick={copyContactInfo}
                                        className="absolute right-3 top-2.5 text-neutral-500 hover:text-white transition-colors"
                                    >
                                        {hasCopiedContact ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-[#1A1A1A] border border-[#333] text-white">
                                    <p>Copiar {approachChannel === 'email' ? 'E-mail' : approachChannel === 'whatsapp' ? 'WhatsApp' : 'Instagram'}</p>
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </div>
                    {/* Direct Links */}
                    <div className="flex justify-end">
                         {approachChannel === 'whatsapp' && selectedClientForApproach.phone && (
                             <a href={getPhoneLink(selectedClientForApproach.phone)} target="_blank" rel="noopener" className="text-xs text-emerald-500 hover:underline flex items-center gap-1"><ExternalLink size={10} /> Abrir no WhatsApp</a>
                         )}
                         {approachChannel === 'instagram' && selectedClientForApproach.instagram && (
                             <a href={selectedClientForApproach.instagram.startsWith('http') ? selectedClientForApproach.instagram : `https://instagram.com/${selectedClientForApproach.instagram.replace('@', '')}`} target="_blank" rel="noopener" className="text-xs text-[#E1306C] hover:underline flex items-center gap-1"><ExternalLink size={10} /> Abrir Instagram</a>
                         )}
                         {approachChannel === 'email' && selectedClientForApproach.email && (
                             <a href={`mailto:${selectedClientForApproach.email}`} className="text-xs text-blue-500 hover:underline flex items-center gap-1"><ExternalLink size={10} /> Abrir Cliente de Email</a>
                         )}
                    </div>
                </div>

                {!generatedMessage ? (
                    <Button 
                        className="w-full h-12 text-base shadow-xl" 
                        size="lg"
                        onClick={generateApproachMessage}
                        isLoading={isGeneratingMessage}
                    >
                        <Wand2 className="mr-2 h-5 w-5" />
                        Gerar copy de abordagem
                    </Button>
                ) : (
                    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-white">Mensagem Gerada</h3>
                            <div className="flex gap-2">
                                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={generateApproachMessage} isLoading={isGeneratingMessage}>
                                    <RefreshCw size={12} className="mr-1" /> Regenerar
                                </Button>
                                <Button variant="secondary" size="sm" className="h-7 text-xs" onClick={saveApproach}>
                                    <Save size={12} className="mr-1" /> Salvar
                                </Button>
                            </div>
                        </div>
                        <div className="relative">
                            <Textarea 
                                readOnly
                                value={generatedMessage}
                                className="bg-[#080808] border-[#333] min-h-[150px] text-sm text-neutral-300 resize-none p-4"
                            />
                            <Button 
                                size="sm" 
                                variant="outline" 
                                className="absolute bottom-3 right-3 h-8 text-xs bg-[#111] border-[#333]"
                                onClick={copyMessage}
                            >
                                {hasCopiedMessage ? <Check size={14} className="mr-1 text-emerald-500" /> : <Copy size={14} className="mr-1" />}
                                {hasCopiedMessage ? "Copiado!" : "Copiar"}
                            </Button>
                        </div>
                        <p className="text-xs text-neutral-500 text-center">
                            Dica: copie o contato e a mensagem, abra o {approachChannel === 'whatsapp' ? 'WhatsApp' : approachChannel === 'instagram' ? 'Instagram' : 'E-mail'} e cole.
                        </p>
                    </div>
                )}
             </div>
          </div>
      )}
    </div>
    </TooltipProvider>
  );
};

export default FindClients;