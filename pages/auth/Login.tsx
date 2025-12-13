import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../components/ui/Card';
import { AlertCircle, Lock } from 'lucide-react';
import { LogoImage } from '../../components/Logo';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Falha ao entrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808] p-4">
      <Card className="w-full max-w-md border-[#252525] bg-[#111111] shadow-2xl">
        <CardHeader className="space-y-2 text-center">
          <LogoImage className="mx-auto h-16 w-auto mb-4" />
          <CardTitle className="text-2xl text-white">Bem-vindo de volta</CardTitle>
          <CardDescription>Insira suas credenciais para acessar sua conta.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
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
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <Link to="/esqueci-senha" className="text-xs text-neutral-400 hover:text-white">
                  Esqueceu a senha?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-[#0f0f0f] border-[#333]"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-md bg-red-900/20 p-3 text-sm text-red-400 border border-red-900/50">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <Button className="w-full shadow-lg h-11" type="submit" isLoading={loading}>
              <Lock size={16} className="mr-2" />
              Entrar
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t border-[#252525] pt-6">
          <p className="text-sm text-neutral-400">
            Não tem uma conta?{' '}
            <Link to="/registro" className="text-white hover:underline font-medium">
              Criar conta
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Login;