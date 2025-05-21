import LoginForm from '@/components/auth/LoginForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login - ClinicVerse',
  description: 'Login to ClinicVerse',
};

export default function LoginPage() {
  return <LoginForm />;
}
