import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Sparkles, User, Briefcase, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import ClientRegistrationForm from '@/components/auth/ClientRegistrationForm';
import WorkerRegistrationForm from '@/components/auth/WorkerRegistrationForm';
import { Link } from 'react-router-dom';

const loginSchema = z.object({
  email: z.string().email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен быть не менее 6 символов'),
});

export default function Auth() {
  const navigate = useNavigate();
  const { signIn, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<'client' | 'worker' | null>(null);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect if already logged in
  if (profile) {
    navigate(profile.role === 'client' ? '/client' : '/worker');
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const validation = loginSchema.safeParse(loginData);
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    setIsLoading(true);
    const { error } = await signIn(loginData.email, loginData.password);
    setIsLoading(false);

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        setError('Неверный email или пароль');
      } else {
        setError(error.message);
      }
      return;
    }

    toast.success('Добро пожаловать!');
  };

  const handleRegistrationSuccess = () => {
    toast.success('Регистрация успешна! Проверьте email для подтверждения.');
    setActiveTab('login');
    setSelectedRole(null);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      
      <Link to="/" className="absolute top-4 left-4 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>На главную</span>
      </Link>
      
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center shadow-glow">
          <Sparkles className="w-6 h-6 text-primary-foreground" />
        </div>
        <span className="text-2xl font-bold">Qonys</span>
      </div>

      <Card className="w-full max-w-md shadow-xl border-border/50 relative z-10">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            {activeTab === 'login' ? 'Вход в систему' : 'Регистрация'}
          </CardTitle>
          <CardDescription>
            {activeTab === 'login' 
              ? 'Войдите в свой аккаунт Qonys Cleaning'
              : selectedRole 
                ? `Регистрация как ${selectedRole === 'client' ? 'клиент' : 'сотрудник'}`
                : 'Выберите тип аккаунта'}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as 'login' | 'register'); setError(null); setSelectedRole(null); }}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Вход</TabsTrigger>
              <TabsTrigger value="register">Регистрация</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="email@example.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="login-password">Пароль</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                  />
                </div>
                
                <Button type="submit" className="w-full gradient-hero text-primary-foreground" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Вход...
                    </>
                  ) : (
                    'Войти'
                  )}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="register">
              {!selectedRole ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground text-center mb-4">
                    Выберите тип аккаунта для регистрации
                  </p>
                  
                  <RadioGroup
                    value={selectedRole || ''}
                    onValueChange={(v) => setSelectedRole(v as 'client' | 'worker')}
                    className="grid grid-cols-2 gap-4"
                  >
                    <Label
                      htmlFor="role-client"
                      className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-border cursor-pointer hover:border-primary/50 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                    >
                      <RadioGroupItem value="client" id="role-client" className="sr-only" />
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                        <User className="w-7 h-7 text-primary" />
                      </div>
                      <div className="text-center">
                        <div className="font-semibold">Клиент</div>
                        <div className="text-xs text-muted-foreground">Заказать уборку</div>
                      </div>
                    </Label>
                    
                    <Label
                      htmlFor="role-worker"
                      className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-border cursor-pointer hover:border-primary/50 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                    >
                      <RadioGroupItem value="worker" id="role-worker" className="sr-only" />
                      <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center">
                        <Briefcase className="w-7 h-7 text-accent-foreground" />
                      </div>
                      <div className="text-center">
                        <div className="font-semibold">Сотрудник</div>
                        <div className="text-xs text-muted-foreground">Работать с нами</div>
                      </div>
                    </Label>
                  </RadioGroup>
                </div>
              ) : (
                <div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedRole(null)}
                    className="mb-4 -ml-2"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Назад
                  </Button>
                  
                  {selectedRole === 'client' ? (
                    <ClientRegistrationForm onSuccess={handleRegistrationSuccess} />
                  ) : (
                    <WorkerRegistrationForm onSuccess={handleRegistrationSuccess} />
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
