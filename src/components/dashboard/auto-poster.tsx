
'use client';

import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Send, Zap } from 'lucide-react';
import { postNewArticles } from '@/lib/actions';

interface AutoPosterProps {
  onPostsPublished: (count: number) => void;
}

export function AutoPoster({ onPostsPublished }: AutoPosterProps) {
  const { toast } = useToast();
  const [isPosting, setIsPosting] = useState(false);

  const handlePostNow = async () => {
    setIsPosting(true);
    try {
      const result = await postNewArticles();
      if (result.error) {
        throw new Error(result.error);
      }
      toast({
        title: 'Success!',
        description: `Successfully posted ${result.postedCount} new articles to Bluesky.`,
      });
      if (result.postedCount) {
        onPostsPublished(result.postedCount);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Posting Articles',
        description: error.message || 'An unknown error occurred.',
      });
    }
    setIsPosting(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
            <div>
                <CardTitle className="text-xl font-semibold">Auto-Poster</CardTitle>
                <CardDescription>Automatically posts new articles every hour. You can also trigger it manually.</CardDescription>
            </div>
            <Zap className="h-6 w-6 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center space-y-4">
            <p className="text-sm text-muted-foreground text-center">
            Click the button below to instantly fetch and post the latest articles from all your RSS feeds to your Bluesky profile.
            </p>
            <Button onClick={handlePostNow} disabled={isPosting} className="w-full">
            {isPosting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <Send className="mr-2 h-4 w-4" />
            )}
            Post Now to Bluesky
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
