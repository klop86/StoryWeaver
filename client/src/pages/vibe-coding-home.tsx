import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Code, Sparkles, Bot, TreePine, Rocket, Heart } from 'lucide-react';
import { useStory } from '@/hooks/use-story';
import { useToast } from '@/hooks/use-toast';
import emberSparkLogo from '../assets/ember-spark-logo.svg';

const storyPrompts = [
  {
    id: 1,
    text: "Make me a story about a robot who loves to garden",
    icon: Bot,
    theme: "gentle"
  },
  {
    id: 2,
    text: "Create an adventure with a coding wizard who saves the digital forest",
    icon: TreePine,
    theme: "brave"
  },
  {
    id: 3,
    text: "Tell me about a spaceship that runs on kindness and friendship",
    icon: Rocket,
    theme: "enchanting"
  },
  {
    id: 4,
    text: "Write about a magical app that brings drawings to life",
    icon: Sparkles,
    theme: "inspiring"
  },
  {
    id: 5,
    text: "Make a story where a young coder teaches animals to build websites",
    icon: Heart,
    theme: "whimsical"
  }
];

export default function VibeCodingHome() {
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [, setLocation] = useLocation();
  const { updateStoryData } = useStory();
  const { toast } = useToast();
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Auto-advance carousel every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrompt((prev) => (prev + 1) % storyPrompts.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const nextPrompt = () => {
    setCurrentPrompt((prev) => (prev + 1) % storyPrompts.length);
  };

  const prevPrompt = () => {
    setCurrentPrompt((prev) => (prev - 1 + storyPrompts.length) % storyPrompts.length);
  };

  // Touch gesture handlers for swipe functionality
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextPrompt();
    } else if (isRightSwipe) {
      prevPrompt();
    }
  };

  const handleContinue = () => {
    const prompt = storyPrompts[currentPrompt];
    
    // Extract topic and hero from the prompt
    const topic = prompt.text.toLowerCase().includes('robot') ? 'robot gardening adventure' :
                 prompt.text.toLowerCase().includes('wizard') ? 'coding wizard adventure' :
                 prompt.text.toLowerCase().includes('spaceship') ? 'kindness spaceship journey' :
                 prompt.text.toLowerCase().includes('app') ? 'magical drawing app' :
                 'coding teacher adventure';

    const heroName = prompt.text.toLowerCase().includes('robot') ? 'Gardener Bot' :
                    prompt.text.toLowerCase().includes('wizard') ? 'Code Wizard' :
                    prompt.text.toLowerCase().includes('spaceship') ? 'Space Explorer' :
                    prompt.text.toLowerCase().includes('app') ? 'Digital Artist' :
                    'Code Teacher';

    updateStoryData({ 
      topic, 
      heroName
    });

    // Small delay to ensure localStorage is updated
    setTimeout(() => {
      setLocation('/story-builder');
    }, 100);
  };

  const current = storyPrompts[currentPrompt];
  const IconComponent = current.icon;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Logo/Header */}
      <header className="pt-8 pb-4 px-6 text-center">
        <div className="flex items-center justify-center space-x-3 mb-2">
          <div className="relative float-animation">
            <img 
              src={emberSparkLogo} 
              alt="Ember Spark Logo" 
              className="h-10 w-10"
              data-testid="ember-spark-logo"
            />
          </div>
        </div>
        <h1 
          className="text-3xl font-bold text-foreground mb-1"
          data-testid="logo-title"
        >
          Ember Spark
        </h1>
        <p 
          className="text-muted-foreground text-sm"
          data-testid="tagline"
        >
          Create stories that ignite
        </p>
      </header>

      {/* Central Prompt Card */}
      <main className="flex-1 flex flex-col justify-center px-6 py-8">
        <div className="relative max-w-sm mx-auto w-full">
          {/* Swipe arrows for larger screens */}
          <button
            onClick={prevPrompt}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 -translate-x-full z-10 p-2 rounded-full bg-card border border-border hover:bg-muted transition-all duration-200 shadow-lg"
            data-testid="button-prev-prompt"
            aria-label="Previous story prompt"
          >
            <ChevronLeft className="h-5 w-5 text-muted-foreground" />
          </button>

          <button
            onClick={nextPrompt}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 translate-x-full z-10 p-2 rounded-full bg-card border border-border hover:bg-muted transition-all duration-200 shadow-lg"
            data-testid="button-next-prompt"
            aria-label="Next story prompt"
          >
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>

          {/* Main prompt card */}
          <Card 
            className="prompt-card transition-all duration-500 ease-in-out transform hover:scale-105 shadow-xl border-2 border-border cursor-pointer select-none"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary/20 mb-4 float-animation">
                  <IconComponent className="h-8 w-8 text-secondary" />
                </div>
                <p 
                  className="text-lg leading-relaxed text-foreground font-medium"
                  data-testid="story-prompt-text"
                >
                  {current.text}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Touch-friendly swipe indicator */}
          <div className="flex justify-center mt-4 space-x-2">
            {storyPrompts.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPrompt(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentPrompt
                    ? 'bg-primary scale-110'
                    : 'bg-border hover:bg-muted-foreground'
                }`}
                data-testid={`carousel-dot-${index}`}
                aria-label={`Go to prompt ${index + 1}`}
              />
            ))}
          </div>

          {/* Swipe instruction */}
          <p className="text-center text-muted-foreground text-sm mt-6">
            Swipe to explore story ideas
          </p>
        </div>
      </main>

      {/* CTA Button */}
      <div className="px-6 pb-8">
        <Button
          onClick={handleContinue}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-4 text-lg font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg pulse-glow touch-target"
          data-testid="button-begin-story"
        >
          Begin your story
        </Button>
      </div>

      {/* Footer Note */}
      <footer className="px-6 pb-6 text-center">
        <p className="text-muted-foreground text-sm leading-relaxed">
          Built with imagination by kids and grown-ups alike.
        </p>
      </footer>
    </div>
  );
}