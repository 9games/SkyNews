
'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { PostComposer } from '@/components/dashboard/post-composer';
import { ScheduledPosts } from '@/components/dashboard/scheduled-posts';
import { UrlManager } from '@/components/dashboard/url-manager';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Newspaper } from 'lucide-react';
import { AutoPoster } from '@/components/dashboard/auto-poster';

export default function Home() {
  const [totalPosts, setTotalPosts] = useState(0);

  const handlePostsPublished = (count: number) => {
    setTotalPosts((prevTotal) => prevTotal + count);
  };

  return (
    <SidebarProvider>
      <DashboardLayout>
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
          <div className="flex items-center justify-between space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
            <div className="lg:col-span-4 space-y-6">
              <PostComposer />
              <AutoPoster onPostsPublished={handlePostsPublished} />
            </div>
            <div className="lg:col-span-3 space-y-6">
              <UrlManager />
              <ScheduledPosts />
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-semibold">
                    Total Posts Published
                  </CardTitle>
                  <Newspaper className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalPosts}</div>
                  <p className="text-xs text-muted-foreground">
                    Total number of articles posted to your Bluesky profile.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </SidebarProvider>
  );
}
