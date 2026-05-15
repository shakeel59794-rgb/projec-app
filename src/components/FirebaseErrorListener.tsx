
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: any) => {
      // In a real development environment, this would surface the Next.js error overlay.
      // For this app, we surface a descriptive toast.
      toast({
        variant: 'destructive',
        title: 'Security Rule Denied',
        description: `Operation "${error.context?.operation}" failed at ${error.context?.path}. Check your Firestore rules.`,
      });
    };

    errorEmitter.on('permission-error', handlePermissionError);
    return () => {
      errorEmitter.removeListener('permission-error', handlePermissionError);
    };
  }, [toast]);

  return null;
}
