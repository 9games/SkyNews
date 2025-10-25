
'use server';

import { composeBlueskyPost, ComposeBlueskyPostInput } from '@/ai/flows/compose-bluesky-post';
import { generateHashtags, GenerateHashtagsInput } from '@/ai/flows/generate-hashtags';
import Parser from 'rss-parser';

// This is a placeholder for already posted articles.
// In a real application, you would store this in a database.
const postedArticleUrls = new Set<string>();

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
  } catch (e)
  {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `Failed to generate hashtags: ${error}` };
  }
}

// In a real app, these URLs would be stored in and fetched from a database.
const mockFeedUrls = [
    'https://www.theverge.com/rss/index.xml',
    'https://techcrunch.com/feed/',
];

export async function postLatestArticles(): Promise<{ postedCount?: number; error?: string }> {
  console.log("Fetching latest articles from all sources...");
  const parser = new Parser();
  let totalPostedCount = 0;

  try {
    for (const feedUrl of mockFeedUrls) {
      try {
        const feed = await parser.parseURL(feedUrl);
        const latestArticle = feed.items[0];

        if (latestArticle && latestArticle.link && !postedArticleUrls.has(latestArticle.link)) {
          console.log(`Found new article: ${latestArticle.title}`);

          const hashtagResult = await generateHashtags({ articleContent: latestArticle.contentSnippet || latestArticle.title! });
          if (hashtagResult.error) {
            console.error(`Failed to generate hashtags for ${latestArticle.title}: ${hashtagResult.error}`);
            continue; // Skip this article
          }

          const postResult = await composeBlueskyPost({
            articleTitle: latestArticle.title!,
            articleTags: hashtagResult.hashtags!,
            articleUrl: latestArticle.link!,
          });

          if (postResult.error) {
             console.error(`Failed to compose post for ${latestArticle.title}: ${postResult.error}`);
             continue; // Skip this article
          }

          // --- DUMMY BLUESKY POSTING ---
          // In a real app, you would use the Bluesky API (AT Protocol) to post.
          console.log('--- Posting to Bluesky (Simulation) ---');
          console.log('Post Content:', postResult.postText);
          console.log('Article URL (for card):', latestArticle.link);
          console.log('------------------------------------');
          // --- END SIMULATION ---

          postedArticleUrls.add(latestArticle.link);
          totalPostedCount++;
        }
      } catch (feedError) {
          console.error(`Error processing feed ${feedUrl}:`, feedError);
          // Continue to the next feed even if one fails
      }
    }

    if (totalPostedCount === 0) {
        return { postedCount: 0 };
    }

    return { postedCount: totalPostedCount };

  } catch (error) {
    console.error("An unexpected error occurred in postLatestArticles:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while fetching articles.';
    return { error: errorMessage };
  }
}
