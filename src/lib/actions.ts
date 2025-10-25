
'use server';

import { BskyAgent, RichText } from '@atproto/api';
import { composeBlueskyPost, ComposeBlueskyPostInput } from '@/ai/flows/compose-bluesky-post';
import { generateHashtags, GenerateHashtagsInput } from '@/ai/flows/generate-hashtags';
import Parser from 'rss-parser';
import { parse } from 'node-html-parser';
import { PlaceHolderImages } from '@/lib/placeholder-images';

// In a real app, this should be a persistent database (e.g., Firestore, Redis)
// to track posted articles across server restarts and cron job executions.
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

const mockFeedUrls = [
    // World & Politics
    'http://rss.cnn.com/rss/cnn_world.rss',
    'http://feeds.bbci.co.uk/news/world/rss.xml',
    'https://www.aljazeera.com/xml/rss/all.xml',
    'https://foreignpolicy.com/feed/',
    'https://www.politico.com/rss/politicopicks.xml',
    
    // Business, Finance, Stocks
    'https://www.wsj.com/xml/rss/3_7014.xml',
    'https://www.cnbc.com/id/10000664/device/rss/rss.html',
    'https://www.reuters.com/business/finance/rss',
    'https://www.forbes.com/business/feed/',
    'http://feeds.marketwatch.com/marketwatch/topstories/',

    // Tech & Gadgets
    'https://www.theverge.com/rss/index.xml',
    'https://techcrunch.com/feed/',
    'https://www.wired.com/feed/rss',
    'https://arstechnica.com/feed/',

    // Sports & Gaming
    'https://www.espn.com/espn/rss/news',
    'https://www.cbssports.com/rss/headlines/',
    'https://www.gamespot.com/feeds/news/',
    'https://www.ign.com/feeds/news',

    // Culture
    'https://www.npr.org/rss/rss.php?id=1008',
    'https://www.newyorker.com/feed/culture',
];

async function getOpengraphData(url: string): Promise<{imageUrl: string | null, imageFetchError: Error | null}> {
    try {
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }});
        if (!response.ok) {
          return { imageUrl: null, imageFetchError: new Error(`Failed to fetch article: ${response.statusText}`) };
        }
        const html = await response.text();
        const root = parse(html);
        const ogImage = root.querySelector('meta[property="og:image"]');
        const imageUrl = ogImage?.getAttribute('content') || null;

        if (!imageUrl) {
            return { imageUrl: null, imageFetchError: new Error('og:image meta tag not found.') };
        }
        return { imageUrl, imageFetchError: null };

    } catch (e: any) {
        return { imageUrl: null, imageFetchError: e };
    }
}

async function getOpengraphCard(agent: BskyAgent, url: string, title: string, description: string) {
    try {
        const { imageUrl, imageFetchError } = await getOpengraphData(url);

        let imageToUploadUrl : string;

        if (imageUrl && !imageFetchError) {
          imageToUploadUrl = imageUrl;
          console.log(`Found real og:image: ${imageUrl}`);
        } else {
          console.warn(`Could not fetch real image for ${url}: ${imageFetchError?.message}. Falling back to placeholder.`);
          const imageIndex = Math.floor(Math.random() * PlaceHolderImages.length);
          const placeholder = PlaceHolderImages[imageIndex] || PlaceHolderImages[0];
          imageToUploadUrl = placeholder.imageUrl;
        }

        const imageResponse = await fetch(imageToUploadUrl);
        if (!imageResponse.ok || !imageResponse.body) {
            throw new Error(`Failed to download image from ${imageToUploadUrl}`);
        }
        const imageBuffer = await imageResponse.arrayBuffer();
        
        const uploadedThumb = await agent.uploadBlob(new Uint8Array(imageBuffer), {
            encoding: imageResponse.headers.get('content-type') || 'image/jpeg',
        });

        return {
            uri: url,
            title: title,
            description: description,
            thumb: uploadedThumb.data.blob,
        };
    } catch (e) {
        console.error(`Error creating opengraph card for ${url}:`, e);
        return undefined;
    }
}


export async function postNewArticles(): Promise<{ postedCount?: number; error?: string }> {
  console.log("Checking for new articles to post...");

  if (!process.env.BLUESKY_IDENTIFIER || !process.env.BLUESKY_APP_PASSWORD) {
      const errorMessage = "Bluesky credentials are not set in environment variables.";
      console.error(errorMessage);
      return { error: errorMessage };
  }

  const agent = new BskyAgent({ service: 'https://bsky.social' });
  try {
      await agent.login({
          identifier: process.env.BLUESKY_IDENTIFIER,
          password: process.env.BLUESKY_APP_PASSWORD,
      });
  } catch (e: any) {
      const errorMessage = `Failed to login to Bluesky: ${e.message}`;
      console.error(errorMessage);
      return { error: errorMessage };
  }

  const parser = new Parser();
  let totalPostedCount = 0;

  try {
    for (const feedUrl of mockFeedUrls) {
      try {
        const feed = await parser.parseURL(feedUrl);
        const latestArticle = feed.items[0];

        if (latestArticle && latestArticle.link && !postedArticleUrls.has(latestArticle.link)) {
          console.log(`Found new article: ${latestArticle.title}`);

          const content = latestArticle.contentSnippet || latestArticle.title!;
          const hashtagResult = await generateHashtags({ articleContent: content });
          
          let tagsForPost = '';
          if (!hashtagResult.error && hashtagResult.hashtags) {
              tagsForPost = hashtagResult.hashtags;
          } else {
              console.warn(`Could not generate hashtags for ${latestArticle.title}. Proceeding without them.`);
          }

          const postResult = await composeBlueskyPost({
            articleTitle: latestArticle.title!,
            articleTags: tagsForPost,
            articleUrl: latestArticle.link,
          });

          if (postResult.error) {
             console.error(`Failed to compose post for ${latestArticle.title}: ${postResult.error}`);
             continue; // Skip this article
          }
          
          const richText = new RichText({ text: postResult.postText! });
          await richText.detectFacets(agent);

          const externalCard = await getOpengraphCard(agent, latestArticle.link, latestArticle.title!, latestArticle.contentSnippet || '');
          
          await agent.post({
              text: richText.text,
              facets: richText.facets,
              embed: externalCard ? { $type: 'app.bsky.embed.external', external: externalCard } : undefined,
          });

          console.log(`Successfully posted "${latestArticle.title}" to Bluesky.`);
          postedArticleUrls.add(latestArticle.link);
          totalPostedCount++;
        }
      } catch (feedError) {
          console.error(`Error processing feed ${feedUrl}:`, feedError);
      }
    }

    if (totalPostedCount === 0) {
        console.log("No new articles to post.");
        return { postedCount: 0 };
    }

    return { postedCount: totalPostedCount };

  } catch (error) {
    console.error("An unexpected error occurred in postNewArticles:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while posting articles.';
    return { error: errorMessage };
  }
}
