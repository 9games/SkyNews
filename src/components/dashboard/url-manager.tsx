
'use client';

import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Rss, PlusCircle, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';


interface UrlSource {
  id: number;
  url: string;
}

export function UrlManager() {
  const { toast } = useToast();
  const [urls, setUrls] = useState<UrlSource[]>([
    // World & Politics
    { id: 1, url: 'http://rss.cnn.com/rss/cnn_world.rss' },
    { id: 2, url: 'http://feeds.bbci.co.uk/news/world/rss.xml' },
    { id: 3, url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    { id: 4, url: 'https://foreignpolicy.com/feed/' },
    { id: 5, url: 'https://www.politico.com/rss/politicopicks.xml' },
    
    // Business, Finance, Stocks
    { id: 6, url: 'https://www.wsj.com/xml/rss/3_7014.xml' },
    { id: 7, url: 'https://www.cnbc.com/id/10000664/device/rss/rss.html' },
    { id: 8, url: 'https://www.reuters.com/business/finance/rss' },
    { id: 9, url: 'https://www.forbes.com/business/feed/' },
    { id: 10, url: 'http://feeds.marketwatch.com/marketwatch/topstories/' },

    // Tech & Gadgets
    { id: 11, url: 'https://www.theverge.com/rss/index.xml' },
    { id: 12, url: 'https://techcrunch.com/feed/' },
    { id: 13, url: 'https://www.wired.com/feed/rss' },
    { id: 14, url: 'https://arstechnica.com/feed/' },

    // Sports & Gaming
    { id: 15, url: 'https://www.espn.com/espn/rss/news' },
    { id: 16, url: 'https://www.cbssports.com/rss/headlines/' },
    { id: 17, url: 'https://www.gamespot.com/feeds/news/' },
    { id: 18, url: 'https://www.ign.com/feeds/news' },

    // Culture
    { id: 19, url: 'https://www.npr.org/rss/rss.php?id=1008' },
    { id: 20, url: 'https://www.newyorker.com/feed/culture' },
  ]);
  const [newUrl, setNewUrl] = useState('');
  const [isAutoPostEnabled, setIsAutoPostEnabled] = useState(true);


  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUrl.trim() !== '') {
        try {
            new URL(newUrl.trim());
            setUrls([...urls, { id: Date.now(), url: newUrl.trim() }]);
            setNewUrl('');
            toast({
                title: 'Source Added',
                description: 'The new news source has been added successfully.',
            });
        } catch (_) {
            toast({
                variant: 'destructive',
                title: 'Invalid URL',
                description: 'Please enter a valid RSS feed URL.',
            });
        }
    }
  };

  const handleDeleteUrl = (id: number) => {
    setUrls(urls.filter((url) => url.id !== id));
     toast({
      title: 'Source Removed',
      description: 'The news source has been removed.',
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>News Sources</CardTitle>
            <CardDescription>Manage your RSS feeds for auto-posting.</CardDescription>
          </div>
          <Rss className="h-6 w-6 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAddUrl} className="flex gap-2">
          <Input
            placeholder="https://example.com/feed"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
          />
          <Button type="submit" size="icon">
            <PlusCircle className="h-4 w-4" />
          </Button>
        </form>
        <div className="mt-4 space-y-2 h-48 md:h-64 overflow-y-auto">
          {urls.map((source) => (
            <div key={source.id} className="flex items-center justify-between gap-2 rounded-md border bg-background p-2">
              <p className="truncate text-sm text-muted-foreground">{source.url}</p>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleDeleteUrl(source.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
          <Label htmlFor="auto-post-switch" className="flex items-center gap-2 cursor-pointer">
              Automatic Posting
          </Label>
          <Switch
            id="auto-post-switch"
            checked={isAutoPostEnabled}
            onCheckedChange={setIsAutoPostEnabled}
          />
      </CardFooter>
    </Card>
  );
}
