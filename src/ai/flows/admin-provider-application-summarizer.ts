'use server';
/**
 * @fileOverview This file implements a Genkit flow to summarize service provider application documents.
 * It takes various uploaded documents and an application description as input, then uses a large
 * language model to generate a concise summary and extract key details for administrative review.
 *
 * - summarizeProviderApplication - The main function to call the Genkit flow.
 * - AdminProviderApplicationSummarizerInput - The input type for the flow.
 * - AdminProviderApplicationSummarizerOutput - The output type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdminProviderApplicationSummarizerInputSchema = z.object({
  applicationDescription: z
    .string()
    .describe('A brief overview or additional notes about the service provider application.'),
  documents: z
    .array(
      z
        .string()
        .describe(
          "A document (e.g., business license, insurance, equipment list) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
        )
    )
    .describe('A list of uploaded documents related to the service provider application.'),
});
export type AdminProviderApplicationSummarizerInput = z.infer<
  typeof AdminProviderApplicationSummarizerInputSchema
>;

const AdminProviderApplicationSummarizerOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the key information extracted from the provided documents, highlighting suitability for approval.'
    ),
  keyDetails: z
    .array(z.string())
    .describe('A bulleted list of the most important details or findings from the application documents relevant to approval.'),
});
export type AdminProviderApplicationSummarizerOutput = z.infer<
  typeof AdminProviderApplicationSummarizerOutputSchema
>;

export async function summarizeProviderApplication(
  input: AdminProviderApplicationSummarizerInput
): Promise<AdminProviderApplicationSummarizerOutput> {
  return adminProviderApplicationSummarizerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adminProviderApplicationSummarizerPrompt',
  input: {schema: AdminProviderApplicationSummarizerInputSchema},
  output: {schema: AdminProviderApplicationSummarizerOutputSchema},
  prompt: `You are an expert administrative assistant specializing in reviewing service provider applications for a marketplace. Your task is to analyze the provided application description and supporting documents to generate a concise summary and extract key details relevant to assessing the provider's suitability for approval.

Focus on:
- Business type and legitimacy.
- Services offered (e.g., Lawn Care, Junk Removal, Pressure Washing).
- Any stated qualifications, licenses, or insurance details.
- Equipment mentioned.
- Potential red flags or missing information.

Application Description: {{{applicationDescription}}}

Please find the supporting documents below. Analyze each one carefully to extract the necessary information.

{{#each documents}}
{{media url=this}}
{{/each}}`,
});

const adminProviderApplicationSummarizerFlow = ai.defineFlow(
  {
    name: 'adminProviderApplicationSummarizerFlow',
    inputSchema: AdminProviderApplicationSummarizerInputSchema,
    outputSchema: AdminProviderApplicationSummarizerOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
