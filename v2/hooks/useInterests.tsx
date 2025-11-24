import { useContext } from 'react';
import { InterestsContext } from '@/contexts/InterestsContext';

export function useInterests() {
  const context = useContext(InterestsContext);
  if (!context) {
    throw new Error('useInterests must be used within InterestsProvider');
  }
  return context;
}
