import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dice6, ArrowRight } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface StoryPromptFormProps {
  onSubmit: (data: { topic: string; hero: string }) => void;
  initialTopic?: string;
  initialHero?: string;
  className?: string;
}

export default function StoryPromptForm({ 
  onSubmit, 
  initialTopic = '', 
  initialHero = '', 
  className = '' 
}: StoryPromptFormProps) {
  const { toast } = useToast();
  const [topic, setTopic] = useState(initialTopic);
  const [hero, setHero] = useState(initialHero);
  const [isRandomizing, setIsRandomizing] = useState(false);

  const handleSubmit = () => {
    if (!topic.trim() || !hero.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in both the story topic and hero before continuing.",
        variant: "destructive",
      });
      return;
    }

    onSubmit({ topic: topic.trim(), hero: hero.trim() });
  };

  const handleRandomStory = async () => {
    setIsRandomizing(true);
    try {
      const response = await apiRequest('POST', '/api/stories/random');
      const randomData = await response.json();
      
      setTopic(randomData.topic);
      setHero(randomData.hero);
      
      toast({
        title: "Random Story Generated!",
        description: "Here's a magical combination for your adventure.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate random story. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRandomizing(false);
    }
  };

  return (
    <Card className={`shadow-xl ${className}`} data-testid="story-prompt-form">
      <CardContent className="p-6 md:p-8">
        <h2 className="text-2xl font-semibold text-slate-800 mb-6" data-testid="form-title">
          Let's Start Your Adventure!
        </h2>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="topic" className="text-sm font-medium text-slate-700 mb-2">
              The story is about:
            </Label>
            <Input
              id="topic"
              type="text"
              placeholder="dragons, space adventures, magical forests..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="text-lg py-3"
              data-testid="input-topic"
            />
          </div>
          
          <div>
            <Label htmlFor="hero" className="text-sm font-medium text-slate-700 mb-2">
              The hero is:
            </Label>
            <Input
              id="hero"
              type="text"
              placeholder="a brave princess, a curious robot, your pet..."
              value={hero}
              onChange={(e) => setHero(e.target.value)}
              className="text-lg py-3"
              data-testid="input-hero"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Button 
            onClick={handleSubmit}
            className="btn-primary px-8 py-4 text-lg font-semibold flex-1"
            data-testid="button-start-story"
          >
            What's Next? <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          
          <Button
            onClick={handleRandomStory}
            disabled={isRandomizing}
            className="btn-accent px-6 py-4 text-lg font-semibold"
            data-testid="button-random-story"
          >
            <Dice6 className="mr-2 h-5 w-5" />
            {isRandomizing ? "Generating..." : "Surprise Me!"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
