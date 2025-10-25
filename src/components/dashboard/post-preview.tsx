
'use client';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import Parser from 'rss-parser';

interface PostPreviewProps {
  text: string;
  url: string;
}

export function PostPreview({ text, url }: PostPreviewProps) {
  const [ogData, setOgData] = useState({
    title: 'Fetching article preview...',
    description: 'Please wait while we fetch the details of your article.',
    image: PlaceHolderImages[0]?.imageUrl || 'https://picsum.photos/seed/default/1200/630',
    imageHint: 'news article',
    hostname: ''
  });

  useEffect(() => {
    // In a real app, you'd fetch this from a server-side endpoint.
    // For now we will just use some placeholder data.
    const timer = setTimeout(() => {
        try {
            const urlObject = new URL(url);
            const imageIndex = Math.floor(Math.random() * PlaceHolderImages.length);
            const placeholder = PlaceHolderImages[imageIndex] || PlaceHolderImages[0];
            
            // This is a mock fetching of real data.
            // We can't fetch from a third-party URL on the client, so we use placeholders.
            const title = text.split('\n')[0] || 'Example Article Title';
            const description = 'This is a sample description for the article fetched from the provided URL. It gives a brief summary of the content.';

            setOgData({
                title: title,
                description: description,
                image: placeholder?.imageUrl || 'https://picsum.photos/seed/default/1200/630',
                imageHint: placeholder?.imageHint || 'news article',
                hostname: urlObject.hostname
            });
        } catch(e) {
            setOgData({
                title: 'Could not fetch preview',
                description: 'The URL provided is not valid.',
                image: 'https://picsum.photos/seed/error/1200/630',
                imageHint: 'error sign',
                hostname: ''
            });
        }
    }, 1000);

    return () => clearTimeout(timer);
  }, [url, text]);

  return (
    <div className="space-y-3">
      <p className="text-sm whitespace-pre-wrap">{text}</p>
      <Card className="overflow-hidden">
        <Image
          src={ogData.image}
          alt={ogData.title}
          data-ai-hint={ogData.imageHint}
          width={1200}
          height={630}
          className="aspect-[1.91/1] w-full object-cover"
        />
        <div className="p-3 bg-card">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Globe className="h-3 w-3" />
            <span>{ogData.hostname}</span>
          </div>
          <h3 className="font-semibold mt-1">{ogData.title}</h3>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{ogData.description}</p>
        </div>
      </Card>
    </div>
  );
}
