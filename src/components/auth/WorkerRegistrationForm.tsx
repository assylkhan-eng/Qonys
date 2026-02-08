import { useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle, Upload, User } from 'lucide-react';
import { z } from 'zod';

const registrationSchema = z.object({
  fullName: z.string().min(2, 'Введите полное имя'),
  email: z.string().email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен быть не менее 6 символов'),
});

interface WorkerRegistrationFormProps {
  onSuccess: () => void;
}

export default function WorkerRegistrationForm({ onSuccess }: WorkerRegistrationFormProps) {
  const { signUp } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Фото должно быть меньше 5MB');
        return;
      }
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadPhoto = async (userId: string): Promise<string | null> => {
    if (!photoFile) return null;

    const fileExt = photoFile.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('worker-photos')
      .upload(fileName, photoFile);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('worker-photos')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!photoFile) {
      setError('Загрузите фото профиля');
      return;
    }

    const validation = registrationSchema.safeParse(formData);
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    setIsLoading(true);

    try {
      // First create the auth user to get the ID
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (authError || !authData.user) {
        throw authError || new Error('Ошибка создания аккаунта');
      }

      // Upload photo with the user ID
      const photoUrl = await uploadPhoto(authData.user.id);
      
      if (!photoUrl) {
        throw new Error('Ошибка загрузки фото');
      }

      // Create user record
      const { error: userError } = await supabase.from('users').insert({
        id: authData.user.id,
        role: 'worker',
        full_name: formData.fullName,
        email: formData.email,
      });

      if (userError) throw userError;

      // Create worker profile
      const { error: profileError } = await supabase.from('worker_profiles').insert({
        user_id: authData.user.id,
        photo_url: photoUrl,
      });

      if (profileError) throw profileError;

      onSuccess();
    } catch (err: any) {
      if (err.message?.includes('already registered')) {
        setError('Этот email уже зарегистрирован');
      } else {
        setError(err.message || 'Ошибка регистрации');
      }
    } finally {
      setIsLoading(false);
    }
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
        <Label>Фото профиля *</Label>
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-24 h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-dashed border-border cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4 mr-2" />
            Загрузить фото
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="worker-name">Полное имя *</Label>
        <Input
          id="worker-name"
          placeholder="Иванов Иван Иванович"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="worker-email">Email *</Label>
        <Input
          id="worker-email"
          type="email"
          placeholder="email@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="worker-password">Пароль *</Label>
        <Input
          id="worker-password"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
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
