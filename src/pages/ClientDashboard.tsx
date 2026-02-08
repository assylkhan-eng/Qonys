import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, Home, Calendar, LogOut, User, Plus } from 'lucide-react';
import { toast } from 'sonner';
import ClientProfileEditor from '@/components/client/ClientProfileEditor';
import HomePlanBuilder from '@/components/client/HomePlanBuilder';
import BookingForm from '@/components/client/BookingForm';
import BookingsList from '@/components/client/BookingsList';

interface ClientProfile {
  home_area_m2: number;
  rooms_json: string[];
  plan_json: any[];
}

export default function ClientDashboard() {
  const { profile, signOut } = useAuth();
  const [clientProfile, setClientProfile] = useState<ClientProfile | null>(null);
  const [activeTab, setActiveTab] = useState('bookings');
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClientProfile();
  }, []);

  const fetchClientProfile = async () => {
    const { data, error } = await supabase
      .from('client_profiles')
      .select('*')
      .single();

    if (data && !error) {
      setClientProfile({
        home_area_m2: data.home_area_m2,
        rooms_json: Array.isArray(data.rooms_json) ? data.rooms_json as string[] : [],
        plan_json: Array.isArray(data.plan_json) ? data.plan_json as any[] : [],
      });
    }
    setLoading(false);
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('До свидания!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <span className="text-lg font-bold">Qonys</span>
              <p className="text-xs text-muted-foreground">Личный кабинет</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm font-medium">{profile?.full_name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Выйти
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Card */}
        <Card className="mb-8 gradient-hero text-primary-foreground overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <CardHeader>
            <CardTitle className="text-2xl">Добро пожаловать, {profile?.full_name?.split(' ')[0]}!</CardTitle>
            <CardDescription className="text-primary-foreground/80">
              Управляйте уборкой вашего дома в несколько кликов
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => { setActiveTab('bookings'); setShowBookingForm(true); }}
              className="bg-white/20 hover:bg-white/30 text-primary-foreground border-white/30"
              variant="outline"
            >
              <Plus className="w-4 h-4 mr-2" />
              Заказать уборку
            </Button>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Заявки</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Профиль</span>
            </TabsTrigger>
            <TabsTrigger value="plan" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">План дома</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            {showBookingForm ? (
              <BookingForm onClose={() => setShowBookingForm(false)} onSuccess={() => { setShowBookingForm(false); }} />
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">Мои заявки</h2>
                  <Button onClick={() => setShowBookingForm(true)} className="gradient-hero text-primary-foreground">
                    <Plus className="w-4 h-4 mr-2" />
                    Новая заявка
                  </Button>
                </div>
                <BookingsList />
              </div>
            )}
          </TabsContent>

          <TabsContent value="profile">
            <ClientProfileEditor 
              profile={clientProfile} 
              onUpdate={fetchClientProfile} 
            />
          </TabsContent>

          <TabsContent value="plan">
            <HomePlanBuilder 
              initialPlan={clientProfile?.plan_json || []}
              onSave={async (plan) => {
                const { error } = await supabase
                  .from('client_profiles')
                  .update({ plan_json: plan as unknown as any })
                  .eq('user_id', profile?.id);
                
                if (!error) {
                  toast.success('План сохранён');
                  fetchClientProfile();
                }
              }}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
