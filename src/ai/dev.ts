import { config } from 'dotenv';
config();

import '@/ai/flows/generate-hashtags.ts';
import '@/ai/flows/compose-bluesky-post.ts';