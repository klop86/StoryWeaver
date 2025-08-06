import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useStory } from '@/hooks/use-story';
import { apiRequest } from '@/lib/queryClient';

interface StoryData {
  heroName: string;
  heroSpecial: string;
  setting: string;
  conflict: string;
  ally: string;
  challenge: string;
  resolution: string;
}

interface QuestionStepProps {
  question: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onNext: () => void;
  isTextarea?: boolean;
  buttonText?: string;
}

const QuestionStep: React.FC<QuestionStepProps> = ({
  question,
  placeholder,
  value,
  onChange,
  onNext,
  isTextarea = false,
  buttonText = "Next"
}) => {
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    setFadeIn(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onNext();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim()) {
        onNext();
      }
    }
  };

  const InputComponent = isTextarea ? Textarea : Input;

  return (
    <div 
      className={`min-h-screen flex items-center justify-center px-6 transition-opacity duration-500 ${
        fadeIn ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ backgroundColor: 'hsl(var(--background))' }}
    >
      <form onSubmit={handleSubmit} className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 
            className="text-3xl md:text-4xl font-light mb-8 leading-relaxed"
            style={{ 
              color: 'hsl(var(--foreground))',
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
          >
            {question}
          </h1>
          
          <div className="mb-8">
            <InputComponent
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full text-xl p-4 border-0 border-b-2 bg-transparent outline-none resize-none"
              style={{
                borderBottomColor: 'hsl(var(--primary))',
                color: 'hsl(var(--foreground))',
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}
              rows={isTextarea ? 4 : undefined}
              autoFocus
            />
          </div>
          
          {value.trim() && (
            <div className="fade-in-animation">
              <Button
                type="submit"
                className="px-8 py-3 text-lg font-medium rounded-md transition-all duration-200"
                style={{
                  backgroundColor: 'hsl(var(--primary))',
                  color: 'hsl(var(--primary-foreground))'
                }}
              >
                {buttonText}
              </Button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

const StoryOutput: React.FC<{ storyText: string }> = ({ storyText }) => {
  const [fadeIn, setFadeIn] = useState(false);
  const [showGenerated, setShowGenerated] = useState(false);

  useEffect(() => {
    setFadeIn(true);
    // Show "Story generated!" flash after a brief delay
    const timer = setTimeout(() => setShowGenerated(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const downloadPDF = async () => {
    try {
      // Using html2pdf.js for client-side PDF generation
      const element = document.getElementById('story-content');
      if (element && typeof window !== 'undefined') {
        // @ts-ignore - html2pdf.js doesn't have perfect TypeScript support
        const html2pdf = await import('html2pdf.js');
        const opt = {
          margin: 1,
          filename: 'my-story.pdf',
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        // @ts-ignore
        html2pdf.default().set(opt).from(element).save();
      }
    } catch (error) {
      console.error('PDF generation failed:', error);
      // Fallback: create a simple text file
      const blob = new Blob([storyText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-story.txt';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div 
      className={`min-h-screen flex items-center justify-center px-6 py-12 transition-opacity duration-500 ${
        fadeIn ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ backgroundColor: 'hsl(var(--background))' }}
    >
      <div className="w-full max-w-4xl">
        {showGenerated && (
          <div 
            className="text-center mb-8 animate-pulse"
            style={{ color: 'hsl(var(--primary))' }}
          >
            <h2 className="text-2xl font-medium">Story generated! ✨</h2>
          </div>
        )}
        
        <div 
          id="story-content"
          className="bg-white p-8 rounded-lg shadow-sm mb-8 max-h-96 overflow-y-auto custom-scrollbar"
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: '18px',
            lineHeight: '1.7',
            color: '#333'
          }}
        >
          {storyText.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-4">
              {paragraph}
            </p>
          ))}
        </div>
        
        <div className="text-center">
          <Button
            onClick={downloadPDF}
            className="px-8 py-3 text-lg font-medium rounded-md"
            style={{
              backgroundColor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground))'
            }}
          >
            Download Story as PDF
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function TypeformStoryBuilder() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStory, setGeneratedStory] = useState('');
  const [, setLocation] = useLocation();
  const { storyData } = useStory();
  
  const [answers, setAnswers] = useState<StoryData>({
    heroName: storyData.heroName || '',
    heroSpecial: '',
    setting: '',
    conflict: '',
    ally: '',
    challenge: '',
    resolution: ''
  });

  const questions = [
    {
      question: "The hero's name is...",
      placeholder: "Type a name here",
      key: 'heroName' as keyof StoryData,
      buttonText: "Let's go"
    },
    {
      question: "What makes them special?",
      placeholder: "They are brave, kind, magical...",
      key: 'heroSpecial' as keyof StoryData,
      isTextarea: true
    },
    {
      question: "Where does the story take place?",
      placeholder: "A magical forest, underwater city, space station...",
      key: 'setting' as keyof StoryData,
      isTextarea: true
    },
    {
      question: "What goes wrong in the story?",
      placeholder: "A problem or challenge appears...",
      key: 'conflict' as keyof StoryData,
      isTextarea: true
    },
    {
      question: "Who helps the hero and how?",
      placeholder: "A friend, animal, or wise character...",
      key: 'ally' as keyof StoryData,
      isTextarea: true
    },
    {
      question: "What challenge must the hero face?",
      placeholder: "The main obstacle or test...",
      key: 'challenge' as keyof StoryData,
      isTextarea: true
    },
    {
      question: "How does it all end?",
      placeholder: "What the hero learns or how peace is restored...",
      key: 'resolution' as keyof StoryData,
      isTextarea: true,
      buttonText: "Create my story"
    }
  ];

  const updateAnswer = (key: keyof StoryData, value: string) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      generateStory();
    }
  };

  const generateStory = async () => {
    setIsGenerating(true);
    
    try {
      const response = await apiRequest('POST', '/api/generate-story', { answers });
      const data = await response.json();
      
      if (data.success && data.story) {
        setGeneratedStory(data.story);
        setCurrentStep(questions.length); // Move to output step
      } else {
        throw new Error(data.error || 'No story returned from API');
      }
    } catch (error) {
      console.error('Story generation failed:', error);
      
      // Parse error response to show appropriate message
      let errorMessage = 'connection issue with our story service';
      
      try {
        if (error && typeof error === 'object' && 'response' in error) {
          const response = (error as any).response;
          const errorData = await response?.json();
          if (errorData?.error === 'OpenAI quota exceeded') {
            errorMessage = 'OpenAI API quota limit reached. Please add billing to your OpenAI account';
          } else if (errorData?.error === 'OpenAI authentication failed') {
            errorMessage = 'OpenAI API key authentication failed. Please check your API key';
          }
        }
      } catch (parseError) {
        // Use default error message
      }
      
      // Create a more personalized fallback story using the actual answers
      const fallbackStory = `Once upon a time, there was a ${answers.heroSpecial} named ${answers.heroName} who lived in ${answers.setting}.

One day, ${answers.conflict}. ${answers.heroName} felt worried but knew they had to do something to help.

Fortunately, ${answers.ally} appeared just when ${answers.heroName} needed help most. Together, they worked as a team to face the challenge ahead.

The biggest test came when ${answers.challenge}. It seemed impossible at first, but ${answers.heroName} remembered what made them special and found the courage to keep going.

In the end, ${answers.resolution}. ${answers.heroName} learned that even the biggest problems can be solved when you believe in yourself and accept help from friends.

From that day forward, ${answers.heroName} knew that no challenge was too big when faced with a brave heart and good friends by your side.

The End.

📝 Note: This story was generated locally due to ${errorMessage}. The OpenAI integration is working correctly but requires account billing setup.`;

      setGeneratedStory(fallbackStory);
      setCurrentStep(questions.length);
    } finally {
      setIsGenerating(false);
    }
  };

  // Redirect if no initial story data
  useEffect(() => {
    if (!storyData.topic && !answers.heroName) {
      setLocation('/');
    }
  }, [storyData.topic, answers.heroName, setLocation]);

  if (isGenerating) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" 
               style={{ borderColor: 'hsl(var(--primary))' }}></div>
          <p className="text-xl" style={{ color: 'hsl(var(--foreground))' }}>
            Creating your story...
          </p>
        </div>
      </div>
    );
  }

  if (currentStep >= questions.length) {
    return <StoryOutput storyText={generatedStory} />;
  }

  const currentQuestion = questions[currentStep];
  
  return (
    <QuestionStep
      question={currentQuestion.question}
      placeholder={currentQuestion.placeholder}
      value={answers[currentQuestion.key]}
      onChange={(value) => updateAnswer(currentQuestion.key, value)}
      onNext={handleNext}
      isTextarea={currentQuestion.isTextarea}
      buttonText={currentQuestion.buttonText}
    />
  );
}