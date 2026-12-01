'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const MAX_BYTES = 5 * 1024 * 1024;

export function useImagePicker() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function onChange(event) {
    const selected = event.target.files?.[0];
    event.target.value = '';
    if (!selected) return;

    if (!selected.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }
    if (selected.size > MAX_BYTES) {
      toast.error('Image must be under 5MB');
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setError('');
  }

  function clear() {
    setFile(null);
    setPreview('');
    setError('');
  }

  return { file, preview, error, setError, onChange, clear };
}
