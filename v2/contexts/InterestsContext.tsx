import React, { createContext, ReactNode, useState, useEffect } from 'react';
import { Category } from '@/types';
import {
  fetchCategories,
  fetchUserInterests,
  toggleUserInterest,
} from '@/services/categoryService';
import { useAuth } from '@/template';

interface InterestsContextType {
  categories: Category[];
  selectedInterests: string[];
  isLoading: boolean;
  toggleInterest: (categoryId: string) => Promise<void>;
  refreshInterests: () => Promise<void>;
}

export const InterestsContext = createContext<InterestsContextType | undefined>(
  undefined
);

export function InterestsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setIsLoading(true);

    const [categoriesResult, interestsResult] = await Promise.all([
      fetchCategories(),
      user ? fetchUserInterests(user.id) : { data: null, error: null },
    ]);

    if (categoriesResult.data) {
      setCategories(categoriesResult.data);
    }

    if (interestsResult.data) {
      setSelectedInterests(interestsResult.data);
    }

    setIsLoading(false);
  };

  const toggleInterest = async (categoryId: string) => {
    if (!user) return;

    const isSelected = selectedInterests.includes(categoryId);

    setSelectedInterests((prev) =>
      isSelected ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );

    const { error } = await toggleUserInterest(user.id, categoryId, isSelected);

    if (error) {
      console.error('Error toggling interest:', error);
      setSelectedInterests((prev) =>
        isSelected ? [...prev, categoryId] : prev.filter((id) => id !== categoryId)
      );
    }
  };

  const refreshInterests = async () => {
    await loadData();
  };

  return (
    <InterestsContext.Provider
      value={{
        categories,
        selectedInterests,
        isLoading,
        toggleInterest,
        refreshInterests,
      }}
    >
      {children}
    </InterestsContext.Provider>
  );
}
