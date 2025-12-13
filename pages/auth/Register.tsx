import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../components/ui/Card';
import { AlertCircle, ArrowRight, UserPlus } from 'lucide-react';
import { LogoImage } from '../../components/Logo';

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    if (!acceptedTerms) {
        setError('Você deve aceitar os termos de uso.');
        return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
      // On success, we are already logged in by the context logic, redirect to home
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808] p-4">
      <Card className="w-full max-w-md border-[#252525] bg-[#111111] shadow-2xl">
        <CardHeader className="space-y-2 text-center">
          <LogoImage className="mx-auto h-16 w-auto mb-4" />
          <CardTitle className="text-2xl text-white">Criar Conta</CardTitle>
          <CardDescription>Junte-se à Nizion IA e comece a criar.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input
                id="name"
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-[#0f0f0f] border-[#333]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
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
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <Input
                        id="password"
                        type="password"
                        placeholder="Min. 8 chars"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="bg-[#0f0f0f] border-[#333]"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar</Label>
                    <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="bg-[#0f0f0f] border-[#333]"
                    />
                </div>
            </div>

            <label className="flex items-start gap-3 cursor-pointer group pt-2">
                <input 
                    type="checkbox" 
                    className="mt-1 w-4 h-4 rounded border-[#333] bg-[#0f0f0f] text-white focus:ring-0"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span className="text-xs text-neutral-400 leading-snug">
                    Aceito os <a href="#" className="text-white hover:underline">termos de uso</a> e <a href="#" className="text-white hover:underline">política de privacidade</a>.
                </span>
            </label>

            {error && (
              <div className="flex items-center gap-2 rounded-md bg-red-900/20 p-3 text-sm text-red-400 border border-red-900/50">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <Button className="w-full shadow-lg h-11" type="submit" isLoading={loading}>
              Criar conta <ArrowRight size={16} className="ml-2" />
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t border-[#252525] pt-6">
          <p className="text-sm text-neutral-400">
            Já tem uma conta?{' '}
            <Link to="/login" className="text-white hover:underline font-medium">
              Fazer Login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Register;