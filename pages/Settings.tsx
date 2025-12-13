import React, { useState, useEffect } from "react";
import { Settings as SettingsIcon, Shield, User, Bell, CheckCircle, LogOut } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { useAuth } from "../context/AuthContext";
import { dbUsers } from "../lib/db";

const Settings: React.FC = () => {
  const { user, logout } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleSave = () => {
    if (user) {
        dbUsers.update(user.id, { name, email });
        // Note: In a real app we would update the context too, but the page refresh or context logic handles it.
        // For this demo, we can just show success.
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    }
  };

  const handleLogout = () => {
    if (confirm("Tem certeza que deseja sair?")) {
        logout();
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10">
            <SettingsIcon className="h-8 w-8 text-primary" />
            </div>
            <div>
            <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
            <p className="text-muted-foreground">
                Gerencie suas preferências e configurações da conta.
            </p>
            </div>
        </div>
        
        <Button variant="destructive" onClick={handleLogout} className="bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-900/50">
            <LogOut size={16} className="mr-2" />
            Sair da Conta
        </Button>
      </div>

      <div className="grid gap-6">
        <Card className="dark:bg-[#111111] dark:border-[#252525]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Perfil
            </CardTitle>
            <CardDescription>Atualize suas informações pessoais.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input 
                id="name" 
                placeholder="Seu nome" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="seu@email.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button onClick={handleSave} className="gap-2">
              {isSaved ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Salvo com sucesso
                </>
              ) : (
                "Salvar Alterações"
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="dark:bg-[#111111] dark:border-[#252525]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Segurança
            </CardTitle>
            <CardDescription>Gerencie sua senha e autenticação.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg dark:border-[#333]">
              <div>
                <p className="font-medium">Autenticação de dois fatores</p>
                <p className="text-sm text-muted-foreground">Adicione uma camada extra de segurança.</p>
              </div>
              <Button variant="outline">Configurar</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;