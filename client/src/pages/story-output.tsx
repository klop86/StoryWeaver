import { useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Clock, ArrowRight, BookOpen } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import type { Story } from '@shared/schema';

export default function StoryOutput() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const { toast } = useToast();
  const storyId = params.id;

  const { data: story, isLoading, error } = useQuery<Story>({
    queryKey: ['/api/stories', storyId],
    enabled: !!storyId,
  });

  const generateStoryMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/stories/${storyId}/generate`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Story Generated!",
        description: "Your magical adventure is ready to read.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate story. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!storyId) {
      setLocation('/');
      return;
    }

    if (story && !story.generatedChapter) {
      generateStoryMutation.mutate();
    }
  }, [storyId, story]);

  const handleContinueAdventure = () => {
    setLocation(`/paywall/${storyId}`);
  };

  const handlePlayStory = () => {
    toast({
      title: "Audio Player",
      description: "Audio narration feature coming soon!",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <Skeleton className="w-full max-w-md mx-auto h-48 rounded-2xl mb-6" />
            <Skeleton className="h-8 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <Card className="shadow-xl mb-8">
            <CardContent className="p-6 md:p-8">
              <div className="space-y-4">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-3/4" />
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="text-center">
              <BookOpen className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-slate-800 mb-2">Story Not Found</h1>
              <p className="text-slate-600 mb-4">
                The story you're looking for doesn't exist or may have been removed.
              </p>
              <Button onClick={() => setLocation('/')} data-testid="button-home">
                Create New Story
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isGenerating = generateStoryMutation.isPending || !story.generatedChapter;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4" data-testid="story-title">
            Your Story is Ready! 📖
          </h1>
          <p className="text-xl text-slate-600" data-testid="story-subtitle">
            Here's the first chapter of your magical adventure.
          </p>
        </div>

        {/* Story Chapter Display */}
        <Card className="shadow-xl mb-8">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800" data-testid="chapter-title">Chapter 1</h2>
              <div className="flex items-center space-x-2 text-slate-600">
                <Clock className="h-4 w-4" />
                <span className="text-sm" data-testid="reading-time">3 min read</span>
              </div>
            </div>

            {/* Generated Story Text */}
            {isGenerating ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                  <span className="ml-3 text-slate-600">Generating your magical story...</span>
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
            ) : (
              <div className="prose prose-lg max-w-none" data-testid="story-content">
                {story.generatedChapter?.split('\n\n').map((paragraph: string, index: number) => (
                  <p key={index} className="text-lg leading-relaxed text-slate-700 mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Video Placeholder */}
        <Card className="shadow-xl mb-8">
          <CardContent className="p-6 md:p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-4" data-testid="audio-section-title">
              Listen to Your Story
            </h3>
            
            <div className="bg-gradient-to-br from-indigo-100 to-pink-100 rounded-xl p-8 text-center">
              <img 
                src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300" 
                alt="Magical storybook with sparkles" 
                className="w-full max-w-md mx-auto rounded-lg mb-4"
                data-testid="audio-placeholder-image"
              />
              
              <div className="flex items-center justify-center space-x-4 mb-4">
                <Button
                  onClick={handlePlayStory}
                  disabled={isGenerating}
                  className="bg-primary text-white w-16 h-16 rounded-full text-2xl hover:bg-indigo-700 transition-all transform hover:scale-110"
                  data-testid="button-play-story"
                >
                  <Play className="h-6 w-6" />
                </Button>
              </div>
              
              <p className="text-slate-600" data-testid="audio-description">
                {isGenerating 
                  ? "Audio narration will be available once your story is ready!"
                  : "Click to hear your story narrated with magical sound effects!"
                }
              </p>
              {!isGenerating && (
                <div className="text-sm text-slate-500 mt-2" data-testid="audio-duration">Duration: 1:23</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Continue CTA */}
        <Card className="bg-gradient-to-r from-primary to-secondary shadow-xl text-white">
          <CardContent className="p-6 md:p-8 text-center">
            <h3 className="text-2xl font-bold mb-4" data-testid="continue-title">
              Want to know what happens next?
            </h3>
            <p className="text-lg mb-6 opacity-90" data-testid="continue-description">
              Your adventure is just beginning! Unlock Chapter 2 to continue {story.heroName}'s magical quest.
            </p>
            
            <Button 
              onClick={handleContinueAdventure}
              disabled={isGenerating}
              className="bg-white text-primary px-8 py-4 text-lg font-semibold hover:bg-slate-100 transition-all transform hover:scale-105"
              data-testid="button-continue-adventure"
            >
              Continue the Adventure <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
