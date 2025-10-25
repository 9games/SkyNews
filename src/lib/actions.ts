
'use server';

import { composeBlueskyPost, ComposeBlueskyPostInput } from '@/ai/flows/compose-bluesky-post';
import { generateHashtags, GenerateHashtagsInput } from '@/ai/flows/generate-hashtags';

export async function handleComposePost(
  input: ComposeBlueskyPostInput
): Promise<{ postText?: string; error?: string }> {
  try {
    const result = await composeBlueskyPost(input);
    return { postText: result.postText };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `Failed to compose post: ${error}` };
  }
}

export async function handleGenerateHashtags(
  input: GenerateHashtagsInput
): Promise<{ hashtags?: string; error?: string }> {
  try {
    const result = await generateHashtags(input);
    return { hashtags: result.hashtags };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `Failed to generate hashtags: ${error}` };
  }
}
