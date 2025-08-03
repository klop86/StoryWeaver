import { useState } from 'react';
import { useLocation, useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Wand2, Crown, Check, Shield, RotateCcw, XCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { PRICING_PLANS } from '@/lib/stripe';
import PaymentForm from '@/components/payment-form';

export default function Paywall() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const storyId = params.id;
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const { data: story } = useQuery({
    queryKey: ['/api/stories', storyId],
    enabled: !!storyId,
  });

  const handleSelectPlan = (planType: string) => {
    setSelectedPlan(planType);
  };

  const handlePaymentSuccess = () => {
    setLocation(`/success/${storyId}`);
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
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4" data-testid="paywall-title">
            Choose Your Adventure Plan ✨
          </h1>
          <p className="text-xl text-slate-600" data-testid="paywall-subtitle">
            Unlock unlimited stories and continue the magic!
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Single Story */}
          <Card className={`border-2 transition-all cursor-pointer ${
            selectedPlan === 'single' ? 'border-accent ring-2 ring-accent/20' : 'border-transparent hover:border-accent'
          }`}>
            <CardContent className="p-6 text-center">
              <BookOpen className="h-12 w-12 text-accent mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 mb-2" data-testid="plan-title-single">Single Story</h3>
              <div className="text-3xl font-bold text-slate-800 mb-4" data-testid="plan-price-single">
                £{PRICING_PLANS.single.price}
              </div>
              <p className="text-slate-600 mb-6" data-testid="plan-description-single">
                {PRICING_PLANS.single.description}
              </p>
              
              <ul className="text-left space-y-2 text-slate-600 mb-6">
                {PRICING_PLANS.single.features.map((feature, index) => (
                  <li key={index} className="flex items-center" data-testid={`feature-single-${index}`}>
                    <Check className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <Button 
                onClick={() => handleSelectPlan('single')}
                className="w-full btn-accent font-semibold"
                data-testid="button-select-single"
              >
                Get This Story
              </Button>
            </CardContent>
          </Card>

          {/* Monthly Plan - Popular */}
          <Card className={`border-2 relative transition-all cursor-pointer ${
            selectedPlan === 'monthly' ? 'border-primary ring-2 ring-primary/20' : 'border-primary'
          }`}>
            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-white px-4 py-1">
              Most Popular
            </Badge>
            
            <CardContent className="p-6 text-center">
              <Wand2 className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 mb-2" data-testid="plan-title-monthly">Monthly Magic</h3>
              <div className="text-3xl font-bold text-slate-800 mb-4" data-testid="plan-price-monthly">
                £{PRICING_PLANS.monthly.price}<span className="text-base font-normal text-slate-600">/month</span>
              </div>
              <p className="text-slate-600 mb-6" data-testid="plan-description-monthly">
                {PRICING_PLANS.monthly.description}
              </p>
              
              <ul className="text-left space-y-2 text-slate-600 mb-6">
                {PRICING_PLANS.monthly.features.map((feature, index) => (
                  <li key={index} className="flex items-center" data-testid={`feature-monthly-${index}`}>
                    <Check className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <Button 
                onClick={() => handleSelectPlan('monthly')}
                className="w-full btn-primary font-semibold transform hover:scale-105"
                data-testid="button-select-monthly"
              >
                Start Creating
              </Button>
            </CardContent>
          </Card>

          {/* Annual Plan */}
          <Card className={`border-2 transition-all cursor-pointer ${
            selectedPlan === 'yearly' ? 'border-success ring-2 ring-success/20' : 'border-transparent hover:border-success'
          }`}>
            <CardContent className="p-6 text-center">
              <Crown className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 mb-2" data-testid="plan-title-yearly">Yearly Adventure</h3>
              <div className="text-3xl font-bold text-slate-800 mb-1" data-testid="plan-price-yearly">
                £{PRICING_PLANS.yearly.price}<span className="text-base font-normal text-slate-600">/year</span>
              </div>
              <div className="text-green-600 font-medium mb-4">Save 44%!</div>
              <p className="text-slate-600 mb-6" data-testid="plan-description-yearly">
                {PRICING_PLANS.yearly.description}
              </p>
              
              <ul className="text-left space-y-2 text-slate-600 mb-6">
                {PRICING_PLANS.yearly.features.map((feature, index) => (
                  <li key={index} className="flex items-center" data-testid={`feature-yearly-${index}`}>
                    <Check className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <Button 
                onClick={() => handleSelectPlan('yearly')}
                className="w-full btn-success font-semibold"
                data-testid="button-select-yearly"
              >
                Best Value
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Payment Form */}
        {selectedPlan && (
          <PaymentForm
            planType={selectedPlan}
            amount={PRICING_PLANS[selectedPlan as keyof typeof PRICING_PLANS].price}
            storyId={storyId}
            onSuccess={handlePaymentSuccess}
          />
        )}

        {/* Trust Indicators */}
        <div className="text-center text-slate-600 mt-8">
          <div className="flex justify-center items-center space-x-6 mb-4" data-testid="trust-indicators">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span className="text-sm">Secure payment</span>
            </div>
            <div className="flex items-center space-x-2">
              <RotateCcw className="h-5 w-5" />
              <span className="text-sm">7-day money back</span>
            </div>
            <div className="flex items-center space-x-2">
              <XCircle className="h-5 w-5" />
              <span className="text-sm">Cancel anytime</span>
            </div>
          </div>
          <p className="text-sm" data-testid="security-notice">
            Powered by Stripe • Your payment information is secure and encrypted
          </p>
        </div>
      </main>
    </div>
  );
}
