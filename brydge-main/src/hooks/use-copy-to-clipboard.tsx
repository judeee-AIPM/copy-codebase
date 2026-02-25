'use client';

import { useCallback, useState } from 'react';

import { toast } from '@/components/ui/toast';
import { StatusProps } from '@/types';

type CopiedValue = string | null;

type CopyFn = (text: string, message?: string) => Promise<boolean>;

type Response = {
  value: CopiedValue;
  copyFn: CopyFn;
  status: StatusProps;
};

export function useCopyToClipboard(delay = 1000): Response {
  const [copiedText, setCopiedText] = useState<CopiedValue>(null);
  const [status, setStatus] = useState<StatusProps>('idle');

  const copy: CopyFn = useCallback(
    async (text, message = 'Content copied to clipboard successfully') => {
      if (!navigator?.clipboard) {
        console.error('Clipboard not supported');
        setStatus('error');
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopiedText(text);
        setStatus('success');
        toast.success(message);

        // Reset after delay
        setTimeout(() => {
          setCopiedText(null);
          setStatus('idle');
        }, delay);

        return true;
      } catch (error) {
        console.error('Copy failed', error);
        setCopiedText(null);
        setStatus('error');
        return false;
      }
    },
    [delay]
  );

  return { value: copiedText, copyFn: copy, status };
}
