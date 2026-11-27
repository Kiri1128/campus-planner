import { QueryClientProvider } from '@tanstack/react-query';
import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { createAppQueryClient } from '../api/queryClient';
import { useAuth } from '../hooks/useAuth';

export default function QueryProvider({ children }: { children: ReactNode }) {
  const { signOut, isAuthenticated } = useAuth();


  const signOutRef = useRef(signOut);
  useEffect(() => {
    signOutRef.current = signOut;
  }, [signOut]);

  const [queryClient] = useState(() =>
    createAppQueryClient(() => {
      void signOutRef.current();
    })
  );
  3



  useEffect(() => {
    if (!isAuthenticated) queryClient.clear();
  }, [isAuthenticated, queryClient]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
