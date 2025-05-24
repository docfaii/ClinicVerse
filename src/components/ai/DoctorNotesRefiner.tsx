
'use client';

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { refineDoctorNotes, type RefineDoctorNotesInput, type RefineDoctorNotesOutput } from '@/ai/flows/refine-doctor-notes';
import { Loader2, Sparkles, FileText, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const notesSchema = z.object({
  doctorNotes: z.string().min(10, { message: 'Doctor notes must be at least 10 characters long.' }),
  patientHistory: z.string().optional(),
});

type NotesFormInputs = z.infer<typeof notesSchema>;

export default function DoctorNotesRefiner() {
  const [isLoading, setIsLoading] = useState(false);
  const [refinedResult, setRefinedResult] = useState<RefineDoctorNotesOutput | null>(null);
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<NotesFormInputs>({
    resolver: zodResolver(notesSchema),
  });

  const onSubmit: SubmitHandler<NotesFormInputs> = async (data) => {
    setIsLoading(true);
    setRefinedResult(null);
    try {
      const result = await refineDoctorNotes(data);
      setRefinedResult(result);
      toast({ title: "Notes Refined", description: "AI analysis complete." });
    } catch (error) {
      console.error('Error refining notes:', error);
      toast({
        title: "Error",
        description: "Failed to refine notes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="shadow-lg border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Doctor Notes Assistant
          </CardTitle>
          <CardDescription>Enter doctor's notes and patient history to get refined notes and suggested actions.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <Label htmlFor="doctorNotes" className="flex items-center gap-1 mb-1 text-sm font-medium">
                <FileText className="h-4 w-4" /> Doctor's Notes
              </Label>
              <Textarea
                id="doctorNotes"
                placeholder="e.g., Patient complains of sensitivity in ULQ molar. Exam revealed deep caries on #14 MOD..."
                {...register('doctorNotes')}
                className={`min-h-[150px] ${errors.doctorNotes ? 'border-destructive' : ''}`}
                aria-invalid={errors.doctorNotes ? "true" : "false"}
              />
              {errors.doctorNotes && <p className="mt-1 text-xs text-destructive">{errors.doctorNotes.message}</p>}
            </div>
            <div>
              <Label htmlFor="patientHistory" className="flex items-center gap-1 mb-1 text-sm font-medium">
                <History className="h-4 w-4" /> Patient History (Optional)
              </Label>
              <Textarea
                id="patientHistory"
                placeholder="e.g., Previous RCT on #15. Allergic to penicillin. Smoker."
                {...register('patientHistory')}
                className="min-h-[100px]"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Refining...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" /> Refine Notes
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => { reset(); setRefinedResult(null); }} disabled={isLoading}>
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-lg border">
        <CardHeader>
          <CardTitle className="text-xl">Refined Output</CardTitle>
          <CardDescription>View the AI-enhanced notes and suggestions below.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoading && !refinedResult && (
            <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-2" />
              <p>AI is processing your notes...</p>
            </div>
          )}
          {!isLoading && !refinedResult && (
             <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center text-muted-foreground p-4">
              <Sparkles className="h-12 w-12 mb-4 opacity-30" />
              <p>Your refined notes and suggestions will appear here once processed.</p>
            </div>
          )}
          {refinedResult && (
            <>
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-1.5">
                  <FileText className="h-5 w-5 text-primary" /> Refined Notes
                </h3>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-md whitespace-pre-wrap text-sm">
                  {refinedResult.refinedNotes}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-1.5">
                  <Sparkles className="h-5 w-5 text-primary" /> Suggested Actions
                </h3>
                <div className="prose prose-sm max-w-none p-3 bg-muted/50 rounded-md whitespace-pre-wrap text-sm">
                  {refinedResult.suggestedActions}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
