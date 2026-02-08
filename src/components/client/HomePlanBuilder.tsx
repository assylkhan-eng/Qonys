import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Save, Trash2, Move, GripVertical } from 'lucide-react';

const ROOM_TYPES = [
  { value: 'kitchen', label: 'Кухня', color: '#fbbf24' },
  { value: 'bathroom', label: 'Ванная', color: '#38bdf8' },
  { value: 'toilet', label: 'Туалет', color: '#a78bfa' },
  { value: 'bedroom', label: 'Спальня', color: '#4ade80' },
  { value: 'living', label: 'Гостиная', color: '#f97316' },
  { value: 'kids', label: 'Детская', color: '#fb7185' },
  { value: 'office', label: 'Кабинет', color: '#60a5fa' },
  { value: 'corridor', label: 'Коридор', color: '#94a3b8' },
  { value: 'balcony', label: 'Балкон', color: '#34d399' },
  { value: 'storage', label: 'Кладовая', color: '#a3a3a3' },
];

interface RoomBlock {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  notes: string;
}

interface HomePlanBuilderProps {
  initialPlan: RoomBlock[];
  onSave: (plan: RoomBlock[]) => Promise<void>;
}

export default function HomePlanBuilder({ initialPlan, onSave }: HomePlanBuilderProps) {
  const [rooms, setRooms] = useState<RoomBlock[]>(initialPlan);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [newRoomType, setNewRoomType] = useState('kitchen');
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const gridRef = useRef<HTMLDivElement>(null);

  const GRID_SIZE = 20;
  const GRID_WIDTH = 400;
  const GRID_HEIGHT = 400;

  const snapToGrid = (value: number) => Math.round(value / GRID_SIZE) * GRID_SIZE;

  const addRoom = () => {
    const roomType = ROOM_TYPES.find(r => r.value === newRoomType);
    const newRoom: RoomBlock = {
      id: Date.now().toString(),
      type: newRoomType,
      x: 0,
      y: 0,
      width: 80,
      height: 60,
      notes: '',
    };
    setRooms([...rooms, newRoom]);
    setSelectedRoom(newRoom.id);
  };

  const updateRoom = (id: string, updates: Partial<RoomBlock>) => {
    setRooms(rooms.map(room => 
      room.id === id ? { ...room, ...updates } : room
    ));
  };

  const deleteRoom = (id: string) => {
    setRooms(rooms.filter(room => room.id !== id));
    if (selectedRoom === id) setSelectedRoom(null);
  };

  const handleMouseDown = (e: React.MouseEvent, roomId: string) => {
    if (!gridRef.current) return;
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;

    const rect = gridRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left - room.x,
      y: e.clientY - rect.top - room.y,
    });
    setIsDragging(true);
    setSelectedRoom(roomId);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedRoom || !gridRef.current) return;

    const rect = gridRef.current.getBoundingClientRect();
    const x = snapToGrid(Math.max(0, Math.min(e.clientX - rect.left - dragOffset.x, GRID_WIDTH - 60)));
    const y = snapToGrid(Math.max(0, Math.min(e.clientY - rect.top - dragOffset.y, GRID_HEIGHT - 40)));

    updateRoom(selectedRoom, { x, y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(rooms);
    setIsSaving(false);
  };

  const selectedRoomData = rooms.find(r => r.id === selectedRoom);

  return (
    <Card>
      <CardHeader>
        <CardTitle>План дома</CardTitle>
        <CardDescription>
          Создайте 2D план вашего дома. Перетаскивайте комнаты и настраивайте их размеры.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Grid Canvas */}
          <div className="lg:col-span-2">
            <div 
              ref={gridRef}
              className="relative border-2 border-dashed border-border rounded-xl bg-muted/20 overflow-hidden"
              style={{ width: GRID_WIDTH, height: GRID_HEIGHT }}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Grid lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
                {Array.from({ length: GRID_WIDTH / GRID_SIZE + 1 }).map((_, i) => (
                  <line
                    key={`v-${i}`}
                    x1={i * GRID_SIZE}
                    y1={0}
                    x2={i * GRID_SIZE}
                    y2={GRID_HEIGHT}
                    stroke="currentColor"
                    strokeWidth={0.5}
                  />
                ))}
                {Array.from({ length: GRID_HEIGHT / GRID_SIZE + 1 }).map((_, i) => (
                  <line
                    key={`h-${i}`}
                    x1={0}
                    y1={i * GRID_SIZE}
                    x2={GRID_WIDTH}
                    y2={i * GRID_SIZE}
                    stroke="currentColor"
                    strokeWidth={0.5}
                  />
                ))}
              </svg>

              {/* Room blocks */}
              {rooms.map((room) => {
                const roomType = ROOM_TYPES.find(r => r.value === room.type);
                return (
                  <div
                    key={room.id}
                    className={`absolute rounded-lg border-2 flex flex-col items-center justify-center cursor-move transition-shadow ${
                      selectedRoom === room.id ? 'ring-2 ring-primary shadow-lg' : ''
                    }`}
                    style={{
                      left: room.x,
                      top: room.y,
                      width: room.width,
                      height: room.height,
                      backgroundColor: `${roomType?.color}33`,
                      borderColor: roomType?.color,
                    }}
                    onMouseDown={(e) => handleMouseDown(e, room.id)}
                    onClick={() => setSelectedRoom(room.id)}
                  >
                    <GripVertical className="w-4 h-4 opacity-50 absolute top-1 right-1" />
                    <span className="text-xs font-medium text-center px-1" style={{ color: roomType?.color }}>
                      {roomType?.label}
                    </span>
                    <span className="text-[10px] opacity-70">
                      {room.width}x{room.height}
                    </span>
                  </div>
                );
              })}

              {rooms.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                  Добавьте комнаты для создания плана
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Add room */}
            <div className="space-y-3">
              <Label>Добавить комнату</Label>
              <Select value={newRoomType} onValueChange={setNewRoomType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROOM_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: type.color }}
                        />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={addRoom} className="w-full" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Добавить
              </Button>
            </div>

            {/* Selected room editor */}
            {selectedRoomData && (
              <div className="space-y-3 p-4 rounded-xl bg-muted/30 border">
                <div className="flex items-center justify-between">
                  <Label className="font-semibold">
                    {ROOM_TYPES.find(r => r.value === selectedRoomData.type)?.label}
                  </Label>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => deleteRoom(selectedRoomData.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Ширина</Label>
                    <Input
                      type="number"
                      value={selectedRoomData.width}
                      onChange={(e) => updateRoom(selectedRoomData.id, { 
                        width: Math.max(40, parseInt(e.target.value) || 40) 
                      })}
                      step={GRID_SIZE}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Высота</Label>
                    <Input
                      type="number"
                      value={selectedRoomData.height}
                      onChange={(e) => updateRoom(selectedRoomData.id, { 
                        height: Math.max(40, parseInt(e.target.value) || 40) 
                      })}
                      step={GRID_SIZE}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs">Заметки</Label>
                  <Textarea
                    placeholder="Особенности уборки..."
                    value={selectedRoomData.notes}
                    onChange={(e) => updateRoom(selectedRoomData.id, { notes: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>
            )}

            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="w-full gradient-hero text-primary-foreground"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Сохранение...' : 'Сохранить план'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
