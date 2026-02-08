import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Loader2, CalendarIcon, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const BASE_RATE = 300;

const MULTIPLIERS = {
  regular: 1.0,
  general: 1.2,
  renovation: 1.5,
};

const TRAVEL_COST = {
  near: 0,
  medium: 500,
  far: 1500,
};

const basePrice = area * BASE_RATE;
const servicePrice = basePrice * MULTIPLIERS[serviceType];
const totalPrice = servicePrice + TRAVEL_COST[travelZone] + notesExtra;

<div className="mt-4 p-4 bg-dark text-bg rounded-xl">
  <div>База: {basePrice} тг</div>
  <div>Тип уборки: x{MULTIPLIERS[serviceType]}</div>
  <div>Дорога: {TRAVEL_COST[travelZone]} тг</div>
  <div>Доп. работы: {notesExtra} тг</div>
  <div className="mt-2 font-bold text-primary">
    Итого: {totalPrice} тг
  </div>
</div>

const SERVICE_TYPES = [
  { value: 'general', label: 'Генеральная уборка' },
  { value: 'regular', label: 'Поддерживающая уборка' },
  { value: 'after-repair', label: 'Уборка после ремонта' },
  { value: 'windows', label: 'Мойка окон' },
  { value: 'furniture', label: 'Химчистка мебели' },
  { value: 'office', label: 'Уборка офиса' },
];

interface BookingFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function BookingForm({ onClose, onSuccess }: BookingFormProps) {
  const [serviceType, setServiceType] = useState('');
  const [address, setAddress] = useState('');
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!serviceType || !address || !date) {
      toast.error('Заполните все обязательные поля');
      return;
    }

    const [hours, minutes] = time.split(':').map(Number);
    const preferredDatetime = new Date(date);
    preferredDatetime.setHours(hours, minutes, 0, 0);

    setIsLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      toast.error('Ошибка авторизации');
      setIsLoading(false);
      return;
    }

    const { error } = await supabase.from('bookings').insert({
      client_user_id: userData.user.id,
      service_type: SERVICE_TYPES.find(s => s.value === serviceType)?.label || serviceType,
      address_text: address,
      preferred_datetime: preferredDatetime.toISOString(),
      notes: notes || null,
    });

    setIsLoading(false);

    if (error) {
      toast.error('Ошибка создания заявки');
      return;
    }

    toast.success('Заявка создана успешно!');
    onSuccess();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onClose}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <CardTitle>Новая заявка на уборку</CardTitle>
            <CardDescription>Заполните форму для заказа уборки</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="service-type">Тип услуги *</Label>
            <Select value={serviceType} onValueChange={setServiceType}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите тип услуги" />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Адрес *</Label>
            <Input
              id="address"
              placeholder="г. Талдыкорган, ул. Абая, д. 15, кв. 42"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Дата *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: ru }) : "Выберите дату"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Время *</Label>
              <Select value={time} onValueChange={setTime}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }).map((_, i) => {
                    const hour = 8 + i;
                    return (
                      <SelectItem key={hour} value={`${hour.toString().padStart(2, '0')}:00`}>
                        {`${hour.toString().padStart(2, '0')}:00`}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Дополнительная информация</Label>
            <Textarea
              id="notes"
              placeholder="Особые пожелания, код от домофона и т.д."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Отмена
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1 gradient-hero text-primary-foreground">
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Создание...
                </>
              ) : (
                'Создать заявку'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
