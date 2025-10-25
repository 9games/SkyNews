'use server';

/**
 * @fileOverview A flow that composes a Bluesky post from a news article URL, including the title,
 * generated hashtags, and an attached Open Graph card.
 *
 * - composeBlueskyPost - A function that handles the composition of the Bluesky post.
 * - ComposeBlueskyPostInput - The input type for the composeBlueskyPost function.
 * - ComposeBlueskyPostOutput - The return type for the composeBlueskyPost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ComposeBlueskyPostInputSchema = z.object({
  articleTitle: z.string().describe('The title of the news article.'),
  articleTags: z.string().describe('The tags associated with the news article.'),
  articleUrl: z.string().url().describe('The URL of the news article.'),
});

export type ComposeBlueskyPostInput = z.infer<typeof ComposeBlueskyPostInputSchema>;

const ComposeBlueskyPostOutputSchema = z.object({
  postText: z.string().describe('The composed text of the Bluesky post, including title and hashtags.'),
});

export type ComposeBlueskyPostOutput = z.infer<typeof ComposeBlueskyPostOutputSchema>;

export async function composeBlueskyPost(input: ComposeBlueskyPostInput): Promise<ComposeBlueskyPostOutput> {
  return composeBlueskyPostFlow(input);
}

const composeBlueskyPostPrompt = ai.definePrompt({
  name: 'composeBlueskyPostPrompt',
  input: {schema: ComposeBlueskyPostInputSchema},
  output: {schema: ComposeBlueskyPostOutputSchema},
  prompt: `Compose a Bluesky post from the following news article information. The post text should consist of the article title, followed by hashtags generated from the article tags.

Title: {{{articleTitle}}}
Tags: {{{articleTags}}}
URL: {{{articleUrl}}}

Compose the post text with the title followed by the hashtags. Do not add any other text.`,
});

const composeBlueskyPostFlow = ai.defineFlow(
  {
    name: 'composeBlueskyPostFlow',
    inputSchema: ComposeBlueskyPostInputSchema,
    outputSchema: ComposeBlueskyPostOutputSchema,
  },
  async input => {
    const {output} = await composeBlueskyPostPrompt(input);
    return output!;
  }
);
