import { useLocation, useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useEffect } from 'react';
import { useStory } from '@/hooks/use-story';
import type { Story } from '@shared/schema';

export default function Success() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const storyId = params.id;
  const { clearStory } = useStory();

  const { data: story } = useQuery<Story>({
    queryKey: ['/api/stories', storyId],
    enabled: !!storyId,
  });

  const markPaymentSuccess = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/payment-success', {
        paymentIntentId: 'success', // This would come from Stripe in real implementation
        storyId
      });
      return response.json();
    },
  });

  useEffect(() => {
    if (storyId) {
      markPaymentSuccess.mutate();
    }
  }, [storyId]);

  const handleContinueStory = () => {
    setLocation(`/story/${storyId}`);
  };

  const handleCreateNewStory = () => {
    clearStory();
    setLocation('/');
  };

  if (!story) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <img 
            src="https://images.unsplash.com/photo-1551963831-b3b1ca40c98e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400" 
            alt="Celebrating family success" 
            className="w-full max-w-md mx-auto rounded-2xl shadow-lg mb-8"
            data-testid="success-image"
          />
          
          <Card className="shadow-xl">
            <CardContent className="p-6 md:p-8">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-6" data-testid="success-icon" />
              
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4" data-testid="success-title">
                Welcome to the Adventure! 🎉
              </h1>
              
              <p className="text-xl text-slate-600 mb-8" data-testid="success-description">
                Your payment was successful! Chapter 2 is now unlocked and ready to continue {story.heroName}'s magical journey.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={handleContinueStory}
                  className="btn-primary px-8 py-4 text-lg font-semibold transform hover:scale-105"
                  data-testid="button-continue-story"
                >
                  Read Chapter 2 <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                
                <Button 
                  onClick={handleCreateNewStory}
                  variant="outline"
                  className="px-8 py-4 text-lg font-semibold bg-slate-200 text-slate-700 hover:bg-slate-300"
                  data-testid="button-create-new-story"
                >
                  Create New Story
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
