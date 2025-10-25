
import { NextResponse } from 'next/server';
import { postNewArticles } from '@/lib/actions';

export async function GET() {
  try {
    console.log('Cron job started: Checking for new articles...');
    const result = await postNewArticles();
    if (result.error) {
      console.error('Cron job failed:', result.error);
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }
    console.log(`Cron job finished: Posted ${result.postedCount} new articles.`);
    return NextResponse.json({ success: true, postedCount: result.postedCount });
  } catch (error) {
    console.error('An unexpected error occurred in the cron job handler:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
