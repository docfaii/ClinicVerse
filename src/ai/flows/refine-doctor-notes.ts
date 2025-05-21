// src/ai/flows/refine-doctor-notes.ts
'use server';
/**
 * @fileOverview AI flow to refine doctor's notes for clarity and suggest follow-up actions and next treatments.
 *
 * - refineDoctorNotes - A function that refines doctor's notes.
 * - RefineDoctorNotesInput - The input type for the refineDoctorNotes function.
 * - RefineDoctorNotesOutput - The output type for the refineDoctorNotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineDoctorNotesInputSchema = z.object({
  doctorNotes: z
    .string()
    .describe('The original notes taken by the dentist during the patient visit.'),
  patientHistory: z
    .string()
    .optional()
    .describe('The patient medical history and past treatments.'),
});

export type RefineDoctorNotesInput = z.infer<typeof RefineDoctorNotesInputSchema>;

const RefineDoctorNotesOutputSchema = z.object({
  refinedNotes: z.string().describe('The refined and clear version of the doctor notes.'),
  suggestedActions: z
    .string()
    .describe('Suggested follow-up actions and potential next treatments.'),
});

export type RefineDoctorNotesOutput = z.infer<typeof RefineDoctorNotesOutputSchema>;

export async function refineDoctorNotes(input: RefineDoctorNotesInput): Promise<RefineDoctorNotesOutput> {
  return refineDoctorNotesFlow(input);
}

const refineDoctorNotesPrompt = ai.definePrompt({
  name: 'refineDoctorNotesPrompt',
  input: {schema: RefineDoctorNotesInputSchema},
  output: {schema: RefineDoctorNotesOutputSchema},
  prompt: `You are an AI assistant specialized in refining medical documentation for dentists.

  Given the doctor's notes and the patient's history, refine the notes for clarity and suggest potential follow-up actions and next treatments.

  Doctor's Notes: {{{doctorNotes}}}
  Patient History: {{{patientHistory}}}

  Refined Notes:
  Suggested Actions: `,
});

const refineDoctorNotesFlow = ai.defineFlow(
  {
    name: 'refineDoctorNotesFlow',
    inputSchema: RefineDoctorNotesInputSchema,
    outputSchema: RefineDoctorNotesOutputSchema,
  },
  async input => {
    const {output} = await refineDoctorNotesPrompt(input);
    return output!;
  }
);
