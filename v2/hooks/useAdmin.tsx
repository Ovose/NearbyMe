import { useState, useEffect } from 'react';
import { useAuth } from '@/template';
import { checkIsAdmin } from '@/services/adminService';

export function useAdmin() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAdminStatus();
    } else {
      setIsAdmin(false);
      setIsLoading(false);
    }
  }, [user]);

  const loadAdminStatus = async () => {
    setIsLoading(true);
    const adminStatus = await checkIsAdmin();
    setIsAdmin(adminStatus);
    setIsLoading(false);
  };

  return { isAdmin, isLoading };
}
