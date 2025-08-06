import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Wand2, Dice6, ArrowRight, Shield, RotateCcw, XCircle } from 'lucide-react';
import { useStory } from '@/hooks/use-story';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import emberSparkLogo from '../assets/ember-spark-logo.svg';

const Navigation = () => (
  <nav className="bg-white shadow-sm border-b border-slate-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center h-16">
        <div className="flex items-center space-x-2">
          <img src={emberSparkLogo} alt="Ember Spark Logo" className="h-8 w-8" data-testid="logo-icon" />
          <span className="text-xl font-bold text-slate-800" data-testid="logo-text">Ember Spark</span>
        </div>
        <div className="hidden md:flex items-center space-x-4">
          <a href="#" className="text-slate-600 hover:text-primary transition-colors" data-testid="link-how-it-works">How it Works</a>
          <a href="#" className="text-slate-600 hover:text-primary transition-colors" data-testid="link-pricing">Pricing</a>
          <Button variant="default" data-testid="button-sign-in">Sign In</Button>
        </div>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="bg-slate-800 text-white py-12 mt-16">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <img src={emberSparkLogo} alt="Ember Spark Logo" className="h-8 w-8" />
            <span className="text-xl font-bold">Ember Spark</span>
          </div>
          <p className="text-slate-400">Creating magical stories for families worldwide.</p>
        </div>
        
        <div>
          <h4 className="font-semibold mb-4">Product</h4>
          <ul className="space-y-2 text-slate-400">
            <li><a href="#" className="hover:text-white transition-colors">How it Works</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Example Stories</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-semibold mb-4">Support</h4>
          <ul className="space-y-2 text-slate-400">
            <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Parent Guide</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-semibold mb-4">Legal</h4>
          <ul className="space-y-2 text-slate-400">
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Child Safety</a></li>
          </ul>
        </div>
      </div>
      
      <div className="border-t border-slate-700 mt-8 pt-8 text-center text-slate-400">
        <p>&copy; 2024 StoryWeaver. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default function Landing() {
  const [, setLocation] = useLocation();
  const { updateStoryData, clearStory, sessionId } = useStory();
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [hero, setHero] = useState('');
  const [rotatingWord, setRotatingWord] = useState('magical');
  const [isRandomizing, setIsRandomizing] = useState(false);

  const words = ['magical', 'silly', 'brave', 'mysterious', 'wonderful', 'exciting'];

  useEffect(() => {
    const interval = setInterval(() => {
      setRotatingWord(prev => {
        const currentIndex = words.indexOf(prev);
        const nextIndex = (currentIndex + 1) % words.length;
        return words[nextIndex];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleStartStory = async () => {
    console.log('Button clicked! Topic:', topic, 'Hero:', hero);
    
    if (!topic.trim() || !hero.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in both the story topic and hero before continuing.",
        variant: "destructive",
      });
      return;
    }

    console.log('Updating story data and navigating...');
    const storyUpdate = { topic: topic.trim(), heroName: hero.trim() };
    console.log('Story update data:', storyUpdate);
    updateStoryData(storyUpdate);
    
    // Give a small delay to ensure localStorage is updated
    setTimeout(() => {
      console.log('Navigating to /story-builder after delay');
      setLocation('/story-builder');
    }, 100);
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
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <main>
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-indigo-50 via-white to-pink-50 py-12 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <img 
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400" 
              alt="Family reading stories together" 
              className="w-full max-w-md mx-auto rounded-2xl shadow-lg mb-8"
              data-testid="hero-image"
            />
            
            <h1 className="text-4xl md:text-6xl font-bold text-slate-800 mb-6 leading-tight" data-testid="hero-title">
              Create stories that are
              <br />
              <span className="text-primary transition-all duration-500" data-testid="rotating-word">
                {rotatingWord}
              </span>!
            </h1>
            
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto" data-testid="hero-description">
              Work together with your child to build unique adventures. Answer fun questions, watch your story come to life, and create memories that last forever.
            </p>

            {/* Story Prompt Form */}
            <Card className="max-w-2xl mx-auto shadow-xl">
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
                    onClick={handleStartStory}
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
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold text-center text-slate-800 mb-12" data-testid="features-title">
              How StoryWeaver Works
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <img 
                  src="https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
                  alt="Children creating stories" 
                  className="w-full h-48 object-cover rounded-xl mb-4"
                  data-testid="feature-image-1"
                />
                <h3 className="text-xl font-semibold text-slate-800 mb-3" data-testid="feature-title-1">
                  1. Answer Fun Questions
                </h3>
                <p className="text-slate-600" data-testid="feature-description-1">
                  Guide your story through 6 simple steps about heroes, worlds, and adventures.
                </p>
              </div>
              
              <div className="text-center">
                <img 
                  src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
                  alt="Magical storybook" 
                  className="w-full h-48 object-cover rounded-xl mb-4"
                  data-testid="feature-image-2"
                />
                <h3 className="text-xl font-semibold text-slate-800 mb-3" data-testid="feature-title-2">
                  2. Watch It Come Alive
                </h3>
                <p className="text-slate-600" data-testid="feature-description-2">
                  See your story written and hear it narrated in a beautiful video.
                </p>
              </div>
              
              <div className="text-center">
                <img 
                  src="https://images.unsplash.com/photo-1551963831-b3b1ca40c98e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400" 
                  alt="Parent and child reading together" 
                  className="w-full h-48 object-cover rounded-xl mb-4"
                  data-testid="feature-image-3"
                />
                <h3 className="text-xl font-semibold text-slate-800 mb-3" data-testid="feature-title-3">
                  3. Continue the Adventure
                </h3>
                <p className="text-slate-600" data-testid="feature-description-3">
                  Unlock more chapters and build an entire story collection together.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
