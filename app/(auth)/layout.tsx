'use client';

import { usePathname } from 'next/navigation';
import AuthLayout from '@/components/layouts/AuthLayout';

export default function AuthGroupLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Allow login/register/password pages to use their own layout
  if (
    pathname === '/instructor/login' ||
    pathname === '/instructor/register' ||
    pathname === '/instructor/forgot-password' ||
    pathname === '/instructor/reset-password'
  ) {
    return <>{children}</>;
  }

  return <AuthLayout>{children}</AuthLayout>;
}
