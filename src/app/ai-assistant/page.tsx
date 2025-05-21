import DoctorNotesRefiner from '@/components/ai/DoctorNotesRefiner';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Assistant - ClinicVerse',
  description: 'AI-Powered assistant for refining doctor notes and suggesting treatments.',
};

export default function AiAssistantPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">AI-Powered Assistant</h1>
      <DoctorNotesRefiner />
    </div>
  );
}
