
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Rss, PlusCircle, Trash2 } from 'lucide-react';

interface UrlSource {
  id: number;
  url: string;
}

export function UrlManager() {
  const [urls, setUrls] = useState<UrlSource[]>([
    { id: 1, url: 'https://www.theverge.com/rss/index.xml' },
    { id: 2, url: 'https://techcrunch.com/feed/' },
  ]);
  const [newUrl, setNewUrl] = useState('');

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUrl.trim() !== '') {
      setUrls([...urls, { id: Date.now(), url: newUrl.trim() }]);
      setNewUrl('');
    }
  };

  const handleDeleteUrl = (id: number) => {
    setUrls(urls.filter((url) => url.id !== id));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>News Sources</CardTitle>
            <CardDescription>Add or remove news website URLs.</CardDescription>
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
        <div className="mt-4 space-y-2">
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
    </Card>
  );
}
