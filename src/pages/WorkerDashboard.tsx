import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, LogOut, User, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Booking {
  id: string;
  service_type: string;
  address_text: string;
  preferred_datetime: string;
  notes: string | null;
  status: 'requested' | 'confirmed' | 'cancelled' | 'completed';
  created_at: string;
  client_name?: string;
}

interface WorkerProfile {
  photo_url: string;
}

const statusLabels: Record<string, string> = {
  requested: 'Новая',
  confirmed: 'Подтверждена',
  cancelled: 'Отменена',
  completed: 'Выполнена',
};

const statusColors: Record<string, string> = {
  requested: 'bg-warning/10 text-warning border-warning/30',
  confirmed: 'bg-primary/10 text-primary border-primary/30',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/30',
  completed: 'bg-success/10 text-success border-success/30',
};

export default function WorkerDashboard() {
  const { profile, signOut } = useAuth();
  const [workerProfile, setWorkerProfile] = useState<WorkerProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // Fetch worker profile
    const { data: workerData } = await supabase
      .from('worker_profiles')
      .select('photo_url')
      .single();

    if (workerData) {
      setWorkerProfile(workerData);
    }

    // Fetch all bookings
    const { data: bookingsData } = await supabase
      .from('bookings')
      .select(`
        *,
        users!bookings_client_user_id_fkey(full_name)
      `)
      .order('created_at', { ascending: false });

    if (bookingsData) {
      setBookings(bookingsData.map((b: any) => ({
        ...b,
        client_name: b.users?.full_name,
      })));
    }

    setLoading(false);
  };

  const updateBookingStatus = async (bookingId: string, status: 'confirmed' | 'cancelled' | 'completed') => {
    const { error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', bookingId);

    if (error) {
      toast.error('Ошибка обновления статуса');
      return;
    }

    toast.success('Статус обновлён');
    fetchData();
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
              <p className="text-xs text-muted-foreground">Панель сотрудника</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {workerProfile?.photo_url ? (
                <img 
                  src={workerProfile.photo_url} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
              )}
              <span className="text-sm font-medium hidden sm:inline">{profile?.full_name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Выйти
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'requested').length}</p>
                <p className="text-xs text-muted-foreground">Новых заявок</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'confirmed').length}</p>
                <p className="text-xs text-muted-foreground">Подтверждено</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'completed').length}</p>
                <p className="text-xs text-muted-foreground">Выполнено</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'cancelled').length}</p>
                <p className="text-xs text-muted-foreground">Отменено</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bookings List */}
        <Card>
          <CardHeader>
            <CardTitle>Заявки на уборку</CardTitle>
            <CardDescription>Управляйте заявками клиентов</CardDescription>
          </CardHeader>
          <CardContent>
            {bookings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Пока нет заявок</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 rounded-xl border border-border bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold">{booking.service_type}</h3>
                          <Badge variant="outline" className={statusColors[booking.status]}>
                            {statusLabels[booking.status]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Клиент: {booking.client_name || 'Неизвестно'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Адрес: {booking.address_text}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Дата: {format(new Date(booking.preferred_datetime), 'dd MMMM yyyy, HH:mm', { locale: ru })}
                        </p>
                        {booking.notes && (
                          <p className="text-sm text-muted-foreground">
                            Примечание: {booking.notes}
                          </p>
                        )}
                      </div>
                      
                      {booking.status === 'requested' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                            className="gradient-hero text-primary-foreground"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Подтвердить
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Отклонить
                          </Button>
                        </div>
                      )}
                      
                      {booking.status === 'confirmed' && (
                        <Button
                          size="sm"
                          onClick={() => updateBookingStatus(booking.id, 'completed')}
                          className="bg-success hover:bg-success/90 text-success-foreground"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Завершить
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
