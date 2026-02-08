import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, AlertCircle, Plus, X } from 'lucide-react';
import { z } from 'zod';

const DEFAULT_ROOMS = [
  'Кухня',
  'Ванная',
  'Туалет',
  'Спальня',
  'Гостиная',
  'Детская',
  'Кабинет',
  'Коридор',
  'Балкон/Лоджия',
  'Кладовая',
];

const registrationSchema = z.object({
  fullName: z.string().min(2, 'Введите полное имя'),
  email: z.string().email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен быть не менее 6 символов'),
  homeArea: z.number().min(1, 'Укажите площадь'),
});

interface ClientRegistrationFormProps {
  onSuccess: () => void;
}

export default function ClientRegistrationForm({ onSuccess }: ClientRegistrationFormProps) {
  const { signUp } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    homeArea: '',
  });
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);
  const [customRoom, setCustomRoom] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoomToggle = (room: string) => {
    setSelectedRooms((prev) =>
      prev.includes(room) ? prev.filter((r) => r !== room) : [...prev, room]
    );
  };

  const addCustomRoom = () => {
    if (customRoom.trim() && !selectedRooms.includes(customRoom.trim())) {
      setSelectedRooms([...selectedRooms, customRoom.trim()]);
      setCustomRoom('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = registrationSchema.safeParse({
      ...formData,
      homeArea: parseFloat(formData.homeArea),
    });

    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    setIsLoading(true);
    const { error } = await signUp(
      formData.email,
      formData.password,
      'client',
      formData.fullName,
      {
        homeArea: parseFloat(formData.homeArea),
        rooms: selectedRooms,
        plan: [],
      }
    );
    setIsLoading(false);

    if (error) {
      if (error.message?.includes('already registered')) {
        setError('Этот email уже зарегистрирован');
      } else {
        setError(error.message || 'Ошибка регистрации');
      }
      return;
    }

    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="client-name">Полное имя *</Label>
        <Input
          id="client-name"
          placeholder="Иванов Иван Иванович"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="client-email">Email *</Label>
        <Input
          id="client-email"
          type="email"
          placeholder="email@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="client-password">Пароль *</Label>
        <Input
          id="client-password"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="client-area">Площадь дома (м²) *</Label>
        <Input
          id="client-area"
          type="number"
          placeholder="75"
          value={formData.homeArea}
          onChange={(e) => setFormData({ ...formData, homeArea: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Комнаты в доме</Label>
        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded-lg">
          {DEFAULT_ROOMS.map((room) => (
            <label
              key={room}
              className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/50 p-1 rounded"
            >
              <Checkbox
                checked={selectedRooms.includes(room)}
                onCheckedChange={() => handleRoomToggle(room)}
              />
              <span>{room}</span>
            </label>
          ))}
          {selectedRooms
            .filter((r) => !DEFAULT_ROOMS.includes(r))
            .map((room) => (
              <div
                key={room}
                className="flex items-center justify-between gap-2 text-sm bg-primary/10 p-1 rounded"
              >
                <span>{room}</span>
                <button
                  type="button"
                  onClick={() => handleRoomToggle(room)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
        </div>
        
        <div className="flex gap-2">
          <Input
            placeholder="Добавить комнату..."
            value={customRoom}
            onChange={(e) => setCustomRoom(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomRoom())}
          />
          <Button type="button" variant="outline" size="icon" onClick={addCustomRoom}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Button type="submit" className="w-full gradient-hero text-primary-foreground" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Регистрация...
          </>
        ) : (
          'Зарегистрироваться'
        )}
      </Button>
    </form>
  );
}
