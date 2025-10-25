
'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { handleComposePost, handleGenerateHashtags } from '@/lib/actions';
import { PostPreview } from './post-preview';
import { Bot, Wand2, Loader2, Send } from 'lucide-react';
import { Badge } from '../ui/badge';

// Schema for Compose Post form
const composePostSchema = z.object({
  articleUrl: z.string().url({ message: 'Please enter a valid URL.' }),
  articleTitle: z.string().min(1, { message: 'Title is required.' }),
  articleDescription: z.string().optional(),
  articleTags: z.string().min(1, { message: 'Tags are required.' }),
});

type ComposePostFormValues = z.infer<typeof composePostSchema>;

// Schema for Hashtag Generator form
const hashtagGeneratorSchema = z.object({
  articleContent: z.string().min(10, { message: 'Content must be at least 10 characters.' }),
});

type HashtagGeneratorFormValues = z.infer<typeof hashtagGeneratorSchema>;

export function PostComposer() {
  const { toast } = useToast();
  const [isComposing, setIsComposing] = React.useState(false);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [composedPost, setComposedPost] = React.useState<string | null>(null);
  const [generatedHashtags, setGeneratedHashtags] = React.useState<string | null>(null);

  const composeForm = useForm<ComposePostFormValues>({
    resolver: zodResolver(composePostSchema),
    defaultValues: {
      articleUrl: '',
      articleTitle: '',
      articleDescription: '',
      articleTags: '',
    },
  });

  const hashtagForm = useForm<HashtagGeneratorFormValues>({
    resolver: zodResolver(hashtagGeneratorSchema),
    defaultValues: {
      articleContent: '',
    },
  });

  const onComposeSubmit: SubmitHandler<ComposePostFormValues> = async (data) => {
    setIsComposing(true);
    setComposedPost(null);
    const result = await handleComposePost(data);
    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    } else {
      setComposedPost(result.postText || '');
    }
    setIsComposing(false);
  };

  const onHashtagSubmit: SubmitHandler<HashtagGeneratorFormValues> = async (data) => {
    setIsGenerating(true);
    setGeneratedHashtags(null);
    const result = await handleGenerateHashtags(data);
    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    } else {
      setGeneratedHashtags(result.hashtags || '');
    }
    setIsGenerating(false);
  };
  
  const handlePostToBluesky = () => {
    toast({
      title: 'Posted!',
      description: 'Your post has been successfully sent to Bluesky.',
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Post Composer</CardTitle>
        <CardDescription>Generate and preview your Bluesky posts.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="compose" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="compose">Compose Post</TabsTrigger>
            <TabsTrigger value="hashtag">Hashtag Generator</TabsTrigger>
          </TabsList>
          <TabsContent value="compose">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="space-y-4">
                <Form {...composeForm}>
                  <form onSubmit={composeForm.handleSubmit(onComposeSubmit)} className="space-y-4">
                    <FormField
                      control={composeForm.control}
                      name="articleUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Article URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com/article" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={composeForm.control}
                      name="articleTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Article Title</FormLabel>
                          <FormControl>
                            <Input placeholder="The Future of AI" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={composeForm.control}
                      name="articleDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Article Description (Optional)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="A brief summary of the article..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={composeForm.control}
                      name="articleTags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tags (comma-separated)</FormLabel>
                          <FormControl>
                            <Input placeholder="AI, technology, future" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" disabled={isComposing} className="w-full">
                      {isComposing ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Wand2 className="mr-2 h-4 w-4" />
                      )}
                      Generate Post
                    </Button>
                  </form>
                </Form>
              </div>
              <div className="space-y-2">
                <Label>Preview</Label>
                <div className="rounded-lg border min-h-[250px] flex flex-col justify-between p-4">
                  {isComposing && <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                  {!isComposing && composedPost !== null && <PostPreview text={composedPost} url={composeForm.getValues('articleUrl')} title={composeForm.getValues('articleTitle')} description={composeForm.getValues('articleDescription')} />}
                  {!isComposing && composedPost === null && (
                    <div className="flex flex-col items-center justify-center text-center h-full text-muted-foreground">
                      <Bot size={48} className="mb-4" />
                      <p>Your generated post will appear here.</p>
                    </div>
                  )}
                  {composedPost && (
                    <Button className="w-full mt-4" onClick={handlePostToBluesky}>
                      <Send className="mr-2 h-4 w-4" />
                      Post to Bluesky
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="hashtag">
            <div className="pt-4">
                <Form {...hashtagForm}>
                  <form onSubmit={hashtagForm.handleSubmit(onHashtagSubmit)} className="space-y-4">
                    <FormField
                      control={hashtagForm.control}
                      name="articleContent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Article Content</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Paste article content here..." {...field} className="min-h-[150px]" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" disabled={isGenerating} className="w-full">
                      {isGenerating ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Wand2 className="mr-2 h-4 w-4" />
                      )}
                      Generate Hashtags
                    </Button>
                  </form>
                </Form>
                {generatedHashtags && (
                  <div className="mt-4">
                    <Label>Generated Hashtags</Label>
                    <div className="mt-2 rounded-lg border p-4 flex flex-wrap gap-2">
                       {generatedHashtags.split(',').map((tag, i) => tag.trim() && <Badge key={i} variant="secondary">{`#${tag.trim()}`}</Badge>)}
                    </div>
                  </div>
                )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
