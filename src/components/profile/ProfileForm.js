'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Camera, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import FormField from '@/components/common/FormField';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^[0-9+\-\s]{11,}$/.test(value),
      'Enter a valid phone number (at least 11 digits)'
    ),
  bio: z.string().trim().max(300, 'Bio must be under 300 characters'),
});

const roleLabel = { student: 'Student', tutor: 'Tutor', admin: 'Admin' };
const roleStyle = {
  student: 'bg-secondary text-primary hover:bg-secondary',
  tutor: 'bg-accent text-accent-foreground hover:bg-accent',
  admin: 'bg-foreground text-background hover:bg-foreground',
};

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U';

// সব role-এর profile পাতা: নাম, phone, bio ও ছবি (ImgBB-তে আপলোড হয়ে backend-এ সেভ হয়)
export default function ProfileForm() {
  const { user, refresh } = useCurrentUser();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', phone: '', bio: '' },
  });

  // Profile আসার পরে form-এ বর্তমান তথ্য বসানো
  useEffect(() => {
    if (user) {
      reset({ name: user.name || '', phone: user.phone || '', bio: user.bio || '' });
    }
  }, [user, reset]);

  // Preview-এর জন্য তৈরি URL মুক্ত রাখা, যাতে memory না বাড়ে
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleFileChange(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;

    if (!selected.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }
    if (selected.size > MAX_IMAGE_BYTES) {
      toast.error('Image must be under 5MB');
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  function discardChanges() {
    setFile(null);
    setPreview('');
    reset({ name: user.name || '', phone: user.phone || '', bio: user.bio || '' });
  }

  async function onSubmit(values) {
    try {
      let imageUrl;

      // ছবি বাছাই করা থাকলে আগে ImgBB-তে আপলোড হবে
      if (file) {
        const formData = new FormData();
        formData.append('image', file);
        const upload = await apiFetch('/api/upload/image', { method: 'POST', body: formData, auth: true });
        imageUrl = upload.url;
      }

      await apiFetch('/api/users/profile', {
        method: 'PATCH',
        auth: true,
        body: { ...values, ...(imageUrl ? { image: imageUrl } : {}) },
      });

      toast.success('Profile updated');
      setFile(null);
      setPreview('');
      refresh();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (!user) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading your profile...
      </div>
    );
  }

  const shownImage = preview || user.image || undefined;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold text-foreground">Update Profile</h2>
        <p className="text-muted-foreground">
          Keep your details up to date so students and tutors know who they are working with.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
          <Avatar className="h-28 w-28 border-4 border-secondary">
            <AvatarImage src={shownImage} alt={user.name} className="object-cover" />
            <AvatarFallback className="bg-secondary text-2xl font-bold text-primary">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-2">
            <p className="font-bold text-foreground">{user.name}</p>
            <Badge className={roleStyle[user.role]}>{roleLabel[user.role] || user.role}</Badge>
          </div>

          <label
            htmlFor="avatar"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
          >
            <Camera className="h-4 w-4" />
            Choose photo
          </label>
          <input id="avatar" type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />

          {file && <p className="max-w-full truncate text-xs text-muted-foreground">Selected: {file.name}</p>}
          <p className="text-xs text-muted-foreground">JPG, PNG or WEBP, up to 5MB</p>
        </aside>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
          noValidate
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="name" label="Full name" error={errors.name}>
              <Input id="name" className="h-11" {...register('name')} />
            </FormField>

            <FormField id="phone" label="Phone number" error={errors.phone} hint="Shared with students after they apply">
              <Input id="phone" placeholder="01XXXXXXXXX" className="h-11" {...register('phone')} />
            </FormField>
          </div>

          <FormField id="email" label="Email (cannot be changed)">
            <Input id="email" value={user.email} disabled readOnly className="h-11" />
          </FormField>

          <FormField
            id="bio"
            label="Bio"
            error={errors.bio}
            hint="Tell students about your experience (max 300 characters)"
          >
            <Textarea id="bio" rows={5} {...register('bio')} />
          </FormField>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={discardChanges} disabled={isSubmitting}>
              Discard
            </Button>
            <Button type="submit" disabled={isSubmitting} className="min-w-36">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
