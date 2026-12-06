'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RoleGuard({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: Array<'admin' | 'instructor' | 'student'>;
}) {
  const router = useRouter();

  useEffect(() => {
    // Check if logout was initiated - redirect to homepage instead of login
    const logoutInitiated = sessionStorage.getItem('instructor:logout_initiated');
    if (logoutInitiated === 'true') {
      sessionStorage.removeItem('instructor:logout_initiated');
      localStorage.removeItem('instructor:user');
      localStorage.removeItem('instructor:token');
      localStorage.removeItem('instructor:sessionToken');
      sessionStorage.removeItem('instructor:auth_session');
      // Redirect to homepage, not login
      window.location.replace('/');
      return;
    }
    
    const rawUser = localStorage.getItem('instructor:user');
    const token = localStorage.getItem('instructor:token');

    if (!rawUser || !token) {
      router.replace('/instructor/login');
      return;
    }

    try {
      const user = JSON.parse(rawUser) as { role?: string };
      
      if (!user?.role || !allowedRoles.includes(user.role as 'admin' | 'instructor' | 'student')) {
        localStorage.removeItem('instructor:user');
        localStorage.removeItem('instructor:token');
        localStorage.removeItem('instructor:sessionToken');
        router.replace('/instructor/login');
      }
    } catch {
      localStorage.removeItem('instructor:user');
      localStorage.removeItem('instructor:token');
      localStorage.removeItem('instructor:sessionToken');
      router.replace('/instructor/login');
    }
  }, [allowedRoles, router]);

  return <>{children}</>;
}
