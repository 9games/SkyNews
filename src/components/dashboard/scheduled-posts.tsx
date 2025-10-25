
'use client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';

const mockScheduledPosts = [
  {
    id: 1,
    content: 'Exploring the new frontiers of AI in healthcare...',
    time: 'Tomorrow at 9:00 AM',
  },
  {
    id: 2,
    content: '10 tips for better remote work productivity...',
    time: 'In 3 days at 2:30 PM',
  },
  {
    id: 3,
    content: 'The latest trends in sustainable technology...',
    time: 'Next Monday at 11:00 AM',
  },
];

export function ScheduledPosts() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Scheduled Posts</CardTitle>
            <CardDescription>Your posts waiting to be published.</CardDescription>
          </div>
          <Clock className="h-6 w-6 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockScheduledPosts.map((post) => (
            <div key={post.id} className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium leading-none truncate">{post.content}</p>
                <p className="text-sm text-muted-foreground">{post.time}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
