import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../components/ui/Card';
import { CheckCircle2, ChevronLeft, Mail } from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        setLoading(false);
        setSubmitted(true);
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808] p-4">
      <Card className="w-full max-w-md border-[#252525] bg-[#111111] shadow-2xl">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl text-white">Recuperar Senha</CardTitle>
          <CardDescription>
            {submitted 
                ? "Verifique sua caixa de entrada" 
                : "Digite seu e-mail para receber as instruções"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
             <div className="flex flex-col items-center gap-4 py-4 animate-in fade-in zoom-in-95 duration-500">
                <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <CheckCircle2 size={32} />
                </div>
                <p className="text-center text-neutral-300">
                    Se o e-mail <strong>{email}</strong> estiver cadastrado em nossa base, você receberá um link para redefinir sua senha em instantes.
                </p>
                <Button variant="secondary" className="mt-2 w-full" asChild>
                    <Link to="/login">Voltar para o Login</Link>
                </Button>
             </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="email">E-mail cadastrado</Label>
                <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-[#0f0f0f] border-[#333]"
                />
                </div>

                <Button className="w-full shadow-lg h-11" type="submit" isLoading={loading}>
                    <Mail size={16} className="mr-2" />
                    Enviar link de redefinição
                </Button>
            </form>
          )}
        </CardContent>
        {!submitted && (
            <CardFooter className="justify-center border-t border-[#252525] pt-6">
            <Link to="/login" className="flex items-center text-sm text-neutral-400 hover:text-white transition-colors">
                <ChevronLeft size={14} className="mr-1" />
                Voltar para Login
            </Link>
            </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default ForgotPassword;