import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Save, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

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

interface ClientProfile {
  home_area_m2: number;
  rooms_json: string[];
  plan_json: any[];
}

interface ClientProfileEditorProps {
  profile: ClientProfile | null;
  onUpdate: () => void;
}

export default function ClientProfileEditor({ profile, onUpdate }: ClientProfileEditorProps) {
  const [homeArea, setHomeArea] = useState(profile?.home_area_m2?.toString() || '');
  const [selectedRooms, setSelectedRooms] = useState<string[]>(profile?.rooms_json || []);
  const [customRoom, setCustomRoom] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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

  const handleSave = async () => {
    setIsSaving(true);

    const { error } = await supabase
      .from('client_profiles')
      .update({
        home_area_m2: parseFloat(homeArea),
        rooms_json: selectedRooms,
      })
      .eq('user_id', (await supabase.auth.getUser()).data.user?.id);

    setIsSaving(false);

    if (error) {
      toast.error('Ошибка сохранения');
      return;
    }

    toast.success('Профиль обновлён');
    onUpdate();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Мой профиль</CardTitle>
        <CardDescription>Информация о вашем доме для расчёта стоимости уборки</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="home-area">Площадь дома (м²)</Label>
          <Input
            id="home-area"
            type="number"
            value={homeArea}
            onChange={(e) => setHomeArea(e.target.value)}
            placeholder="75"
          />
        </div>

        <div className="space-y-2">
          <Label>Комнаты в доме</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-4 border rounded-xl bg-muted/30">
            {DEFAULT_ROOMS.map((room) => (
              <label
                key={room}
                className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted p-2 rounded-lg transition-colors"
              >
                <Checkbox
                  checked={selectedRooms.includes(room)}
                  onCheckedChange={() => handleRoomToggle(room)}
                />
                <span>{room}</span>
              </label>
            ))}
          </div>

          {selectedRooms
            .filter((r) => !DEFAULT_ROOMS.includes(r))
            .map((room) => (
              <div
                key={room}
                className="inline-flex items-center gap-2 text-sm bg-primary/10 text-primary px-3 py-1 rounded-full mr-2"
              >
                <span>{room}</span>
                <button
                  onClick={() => handleRoomToggle(room)}
                  className="hover:text-destructive transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

          <div className="flex gap-2 mt-4">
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

        <Button onClick={handleSave} disabled={isSaving} className="gradient-hero text-primary-foreground">
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Сохранение...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Сохранить
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
