import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Shield, Lightbulb, Heart, Laugh, Wand2, Search, TreePine, Rocket, Fish, GraduationCap, HelpCircle, Users, Wrench, Zap, Target } from 'lucide-react';
import { useStory } from '@/hooks/use-story';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface StepData {
  title: string;
  description: string;
  image: string;
  content: JSX.Element;
}

const heroTraits = [
  { value: 'brave', label: 'Brave', icon: Shield },
  { value: 'clever', label: 'Clever', icon: Lightbulb },
  { value: 'kind', label: 'Kind', icon: Heart },
  { value: 'funny', label: 'Funny', icon: Laugh },
  { value: 'magical', label: 'Magical', icon: Wand2 },
  { value: 'curious', label: 'Curious', icon: Search },
];

const worldSettings = [
  { 
    value: 'enchanted-forest', 
    label: 'Enchanted Forest', 
    description: 'Magical trees and talking animals',
    icon: TreePine 
  },
  { 
    value: 'space-station', 
    label: 'Space Station', 
    description: 'Among the stars and planets',
    icon: Rocket 
  },
  { 
    value: 'underwater-city', 
    label: 'Underwater City', 
    description: 'Deep beneath the ocean waves',
    icon: Fish 
  },
  { 
    value: 'magical-school', 
    label: 'Magical School', 
    description: 'Learning spells and potions',
    icon: GraduationCap 
  },
];

const problems = [
  'A magical crystal has lost its power',
  'The weather has gone completely crazy',
  'All the colors have disappeared from the world',
  'Time has started moving backwards',
  'The bridge to another world is broken',
  'A friendly dragon needs help finding their way home'
];

const plans = [
  'Team up with talking animals',
  'Use ancient magical spells',
  'Build an incredible invention',
  'Find a hidden treasure map',
  'Ask the wise old wizard for advice',
  'Gather magical ingredients from around the world'
];

const twists = [
  'The villain turns out to be someone trying to help',
  'The hero discovers they have special powers',
  'A new friend appears with a surprising secret',
  'The solution was hidden in plain sight all along',
  'The real treasure was the friends made along the way',
  'Everything changes when they find a magical portal'
];

const endings = [
  'Everyone celebrates with a big magical festival',
  'The hero becomes the guardian of their world',
  'New adventures await in distant lands',
  'The world becomes more beautiful than ever before',
  'The hero teaches others what they learned',
  'Peace and harmony return to the land'
];

export default function StoryBuilder() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const { storyData, updateStoryData, sessionId } = useStory();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTrait, setSelectedTrait] = useState(storyData.heroTrait || '');
  const [selectedSetting, setSelectedSetting] = useState(storyData.setting || '');
  const [selectedProblem, setSelectedProblem] = useState(storyData.problem || '');
  const [selectedPlan, setSelectedPlan] = useState(storyData.plan || '');
  const [selectedTwist, setSelectedTwist] = useState(storyData.twist || '');
  const [selectedEnding, setSelectedEnding] = useState(storyData.ending || '');
  const [heroName, setHeroName] = useState(storyData.heroName || '');

  const createStoryMutation = useMutation({
    mutationFn: async (storyData: any) => {
      const response = await apiRequest('POST', '/api/stories', storyData);
      return response.json();
    },
    onSuccess: (story) => {
      setLocation(`/story/${story.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create story. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    console.log('Story Builder - storyData:', storyData);
    if (!storyData.topic) {
      console.log('No topic found, redirecting to home');
      setLocation('/');
    }
  }, [storyData.topic, setLocation]);

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    } else {
      // Create story and navigate to output
      const completeStoryData = {
        sessionId,
        title: `${storyData.heroName || heroName}'s Adventure`,
        topic: storyData.topic || '',
        heroName: heroName || storyData.heroName || '',
        heroTrait: selectedTrait,
        setting: selectedSetting,
        problem: selectedProblem,
        plan: selectedPlan,
        twist: selectedTwist,
        ending: selectedEnding,
      };

      updateStoryData({
        heroName,
        heroTrait: selectedTrait,
        setting: selectedSetting,
        problem: selectedProblem,
        plan: selectedPlan,
        twist: selectedTwist,
        ending: selectedEnding,
      });

      createStoryMutation.mutate(completeStoryData);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      setLocation('/');
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return heroName.trim() && selectedTrait;
      case 2: return selectedSetting;
      case 3: return selectedProblem;
      case 4: return selectedPlan;
      case 5: return selectedTwist;
      case 6: return selectedEnding;
      default: return false;
    }
  };

  const steps: StepData[] = [
    {
      title: "Tell us about your hero!",
      description: "Every great story starts with an amazing character.",
      image: "https://images.unsplash.com/photo-1551963831-b3b1ca40c98e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      content: (
        <div className="space-y-6">
          <div>
            <Label htmlFor="heroName" className="text-lg font-medium text-slate-700 mb-3">
              What's your hero's name?
            </Label>
            <Input
              id="heroName"
              type="text"
              placeholder="Enter your hero's name..."
              value={heroName}
              onChange={(e) => setHeroName(e.target.value)}
              className="text-lg py-3"
              data-testid="input-hero-name"
            />
          </div>
          
          <div>
            <Label className="text-lg font-medium text-slate-700 mb-3">
              What makes them special?
            </Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {heroTraits.map((trait) => {
                const Icon = trait.icon;
                return (
                  <Button
                    key={trait.value}
                    variant={selectedTrait === trait.value ? "default" : "outline"}
                    className={`p-3 h-auto flex-col gap-2 ${
                      selectedTrait === trait.value 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-slate-100 hover:bg-primary hover:text-white'
                    }`}
                    onClick={() => setSelectedTrait(trait.value)}
                    data-testid={`button-trait-${trait.value}`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{trait.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Where does your story happen?",
      description: "Choose the perfect world for your adventure.",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      content: (
        <div className="grid md:grid-cols-2 gap-4">
          {worldSettings.map((setting) => {
            const Icon = setting.icon;
            return (
              <Button
                key={setting.value}
                variant={selectedSetting === setting.value ? "default" : "outline"}
                className={`p-4 h-auto flex-col gap-3 ${
                  selectedSetting === setting.value 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-slate-100 hover:bg-primary hover:text-white'
                }`}
                onClick={() => setSelectedSetting(setting.value)}
                data-testid={`button-setting-${setting.value}`}
              >
                <Icon className="h-8 w-8" />
                <div className="text-center">
                  <div className="font-medium text-lg">{setting.label}</div>
                  <div className="text-sm opacity-75">{setting.description}</div>
                </div>
              </Button>
            );
          })}
        </div>
      )
    },
    {
      title: "What challenge will they face?",
      description: "Every hero needs an exciting problem to solve.",
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      content: (
        <div className="space-y-3">
          {problems.map((problem, index) => (
            <Button
              key={index}
              variant={selectedProblem === problem ? "default" : "outline"}
              className={`w-full p-4 text-left justify-start ${
                selectedProblem === problem 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-slate-100 hover:bg-primary hover:text-white'
              }`}
              onClick={() => setSelectedProblem(problem)}
              data-testid={`button-problem-${index}`}
            >
              <HelpCircle className="h-5 w-5 mr-3 flex-shrink-0" />
              {problem}
            </Button>
          ))}
        </div>
      )
    },
    {
      title: "How will they solve it?",
      description: "Choose the hero's plan of action.",
      image: "https://images.unsplash.com/photo-1454391304352-2bf4678b1a7a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      content: (
        <div className="space-y-3">
          {plans.map((plan, index) => (
            <Button
              key={index}
              variant={selectedPlan === plan ? "default" : "outline"}
              className={`w-full p-4 text-left justify-start ${
                selectedPlan === plan 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-slate-100 hover:bg-primary hover:text-white'
              }`}
              onClick={() => setSelectedPlan(plan)}
              data-testid={`button-plan-${index}`}
            >
              <Users className="h-5 w-5 mr-3 flex-shrink-0" />
              {plan}
            </Button>
          ))}
        </div>
      )
    },
    {
      title: "What surprise happens?",
      description: "Add an exciting twist to your adventure.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      content: (
        <div className="space-y-3">
          {twists.map((twist, index) => (
            <Button
              key={index}
              variant={selectedTwist === twist ? "default" : "outline"}
              className={`w-full p-4 text-left justify-start ${
                selectedTwist === twist 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-slate-100 hover:bg-primary hover:text-white'
              }`}
              onClick={() => setSelectedTwist(twist)}
              data-testid={`button-twist-${index}`}
            >
              <Zap className="h-5 w-5 mr-3 flex-shrink-0" />
              {twist}
            </Button>
          ))}
        </div>
      )
    },
    {
      title: "How does it all end?",
      description: "Choose the perfect ending for your story.",
      image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      content: (
        <div className="space-y-3">
          {endings.map((ending, index) => (
            <Button
              key={index}
              variant={selectedEnding === ending ? "default" : "outline"}
              className={`w-full p-4 text-left justify-start ${
                selectedEnding === ending 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-slate-100 hover:bg-primary hover:text-white'
              }`}
              onClick={() => setSelectedEnding(ending)}
              data-testid={`button-ending-${index}`}
            >
              <Target className="h-5 w-5 mr-3 flex-shrink-0" />
              {ending}
            </Button>
          ))}
        </div>
      )
    }
  ];

  const currentStepData = steps[currentStep - 1];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Progress Header */}
      <div className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="ghost" 
              onClick={handleBack}
              className="text-slate-600 hover:text-primary"
              data-testid="button-back"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <span className="text-sm font-medium text-slate-600" data-testid="step-indicator">
              Step {currentStep} of 6
            </span>
          </div>
          
          <Progress 
            value={(currentStep / 6) * 100} 
            className="w-full h-2"
            data-testid="progress-bar"
          />
        </div>
      </div>

      {/* Step Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <img 
            src={currentStepData.image}
            alt={`Step ${currentStep} illustration`}
            className="w-full max-w-md mx-auto rounded-2xl shadow-lg mb-6"
            data-testid={`step-image-${currentStep}`}
          />
          
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4" data-testid={`step-title-${currentStep}`}>
            {currentStepData.title}
          </h1>
          <p className="text-xl text-slate-600" data-testid={`step-description-${currentStep}`}>
            {currentStepData.description}
          </p>
        </div>

        <Card className="max-w-2xl mx-auto shadow-xl">
          <CardContent className="p-6 md:p-8">
            {currentStepData.content}

            <div className="flex gap-3 mt-8">
              {currentStep > 1 && (
                <Button 
                  variant="outline"
                  onClick={handleBack}
                  className="px-6 py-4 text-lg font-semibold bg-slate-200 text-slate-700 hover:bg-slate-300"
                  data-testid="button-previous"
                >
                  <ArrowLeft className="mr-2 h-5 w-5" /> Back
                </Button>
              )}
              
              <Button 
                onClick={handleNext}
                disabled={!canProceed() || createStoryMutation.isPending}
                className="flex-1 btn-primary px-8 py-4 text-lg font-semibold"
                data-testid="button-continue"
              >
                {createStoryMutation.isPending ? (
                  "Creating Story..."
                ) : currentStep === 6 ? (
                  "Create Story!"
                ) : (
                  <>Continue <ArrowRight className="ml-2 h-5 w-5" /></>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
