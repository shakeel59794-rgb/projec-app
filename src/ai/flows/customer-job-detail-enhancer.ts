'use server';
/**
 * @fileOverview A Genkit flow that enhances a customer's brief job description into a detailed, professional job specification
 * and infers the service type.
 *
 * - enhanceJobDetails - A function that handles the job detail enhancement process.
 * - CustomerJobDetailEnhancerInput - The input type for the enhanceJobDetails function.
 * - CustomerJobDetailEnhancerOutput - The return type for the enhanceJobDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const CustomerJobDetailEnhancerInputSchema = z.object({
  briefDescription: z.string().describe("A customer's brief description of the service request."),
});
export type CustomerJobDetailEnhancerInput = z.infer<typeof CustomerJobDetailEnhancerInputSchema>;

// Output Schema
const ServiceTypeSchema = z.enum(['Standard Mow & Edge', 'Gutter Cleaning (Single Story)', 'Driveway Pressure Wash', 'Other']);

const CustomerJobDetailEnhancerOutputSchema = z.object({
  serviceType: ServiceTypeSchema.describe('The inferred service type based on the brief description.'),
  detailedSpecification: z.string().describe('A professional and comprehensive job specification for service providers.'),
});
export type CustomerJobDetailEnhancerOutput = z.infer<typeof CustomerJobDetailEnhancerOutputSchema>;

/**
 * Enhances a customer's brief job description into a detailed, professional job specification
 * and infers the service type.
 * @param input The customer's brief job description.
 * @returns A detailed job specification and the inferred service type.
 */
export async function enhanceJobDetails(input: CustomerJobDetailEnhancerInput): Promise<CustomerJobDetailEnhancerOutput> {
  return customerJobDetailEnhancerFlow(input);
}

// Prompt definition
const prompt = ai.definePrompt({
  name: 'customerJobDetailEnhancerPrompt',
  input: {schema: CustomerJobDetailEnhancerInputSchema},
  output: {schema: CustomerJobDetailEnhancerOutputSchema},
  prompt: `You are an AI assistant specialized in enhancing service requests for a lawn and home services marketplace.
Your task is to take a customer's brief job description and transform it into a detailed, professional specification suitable for a service provider.
Additionally, you need to categorize the service into one of the following types: 'Standard Mow & Edge', 'Gutter Cleaning (Single Story)', 'Driveway Pressure Wash', or 'Other'.

When generating the detailed specification, include common tasks associated with the service type.
If the brief description strongly matches one of the specific service types, use that type. Otherwise, use 'Other'.

Customer's brief description: "{{{briefDescription}}}"
`,
});

// Flow definition
const customerJobDetailEnhancerFlow = ai.defineFlow(
  {
    name: 'customerJobDetailEnhancerFlow',
    inputSchema: CustomerJobDetailEnhancerInputSchema,
    outputSchema: CustomerJobDetailEnhancerOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate detailed job specification.');
    }
    return output;
  }
);
