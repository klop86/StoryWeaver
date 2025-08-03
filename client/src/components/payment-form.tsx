import { useState, useEffect } from 'react';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Lock } from 'lucide-react';
import { stripePromise } from '@/lib/stripe';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useStory } from '@/hooks/use-story';

interface PaymentFormProps {
  planType: string;
  amount: number;
  storyId?: string;
  onSuccess: () => void;
}

const CheckoutForm = ({ planType, amount, storyId, onSuccess }: PaymentFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !agreedToTerms) {
      return;
    }

    if (!email.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/success/${storyId}`,
        receipt_email: email,
      },
      redirect: 'if_required',
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    } else {
      toast({
        title: "Payment Successful",
        description: "Thank you for your purchase!",
      });
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
          Email Address
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
          data-testid="input-email"
        />
      </div>
      
      <div>
        <Label className="block text-sm font-medium text-slate-700 mb-2">
          Card Information
        </Label>
        <div className="border border-slate-300 rounded-lg p-4">
          <PaymentElement />
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <Checkbox 
          id="terms" 
          checked={agreedToTerms}
          onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
          data-testid="checkbox-terms"
        />
        <Label htmlFor="terms" className="text-sm text-slate-600">
          I agree to the{' '}
          <a href="#" className="text-primary hover:underline">Terms of Service</a> and{' '}
          <a href="#" className="text-primary hover:underline">Privacy Policy</a>
        </Label>
      </div>
      
      <Button 
        type="submit"
        disabled={!stripe || !agreedToTerms || isProcessing}
        className="w-full btn-primary px-8 py-4 text-lg font-semibold transform hover:scale-105"
        data-testid="button-complete-purchase"
      >
        {isProcessing ? (
          "Processing..."
        ) : (
          <>Complete Purchase <Lock className="ml-2 h-4 w-4" /></>
        )}
      </Button>
    </form>
  );
};

export default function PaymentForm({ planType, amount, storyId, onSuccess }: PaymentFormProps) {
  const { toast } = useToast();
  const { sessionId } = useStory();
  const [clientSecret, setClientSecret] = useState<string>("");

  const createPaymentIntent = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/create-payment-intent', {
        amount,
        planType,
        storyId,
        sessionId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
    },
    onError: () => {
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    createPaymentIntent.mutate();
  }, []);

  if (createPaymentIntent.isPending || !clientSecret) {
    return (
      <Card className="shadow-xl" data-testid="payment-loading">
        <CardContent className="p-6 md:p-8">
          <h3 className="text-2xl font-bold text-slate-800 mb-6">Preparing Payment...</h3>
          <div className="flex justify-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xl" data-testid="payment-form">
      <CardContent className="p-6 md:p-8">
        <h3 className="text-2xl font-bold text-slate-800 mb-6" data-testid="payment-form-title">
          Complete Your Purchase
        </h3>
        
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm 
            planType={planType}
            amount={amount}
            storyId={storyId}
            onSuccess={onSuccess}
          />
        </Elements>
      </CardContent>
    </Card>
  );
}
