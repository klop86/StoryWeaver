import { loadStripe } from '@stripe/stripe-js';

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}

export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export const PRICING_PLANS = {
  single: {
    name: "Single Story",
    price: 1.99,
    description: "Perfect for trying out StoryWeaver",
    features: [
      "Complete this story (5 more chapters)",
      "Narrated video for each chapter",
      "Download PDF version"
    ]
  },
  monthly: {
    name: "Monthly Magic",
    price: 4.49,
    description: "Unlimited storytelling adventures",
    features: [
      "Unlimited story creation",
      "All chapters unlocked instantly",
      "Premium narration voices",
      "Story sharing with family",
      "Cancel anytime"
    ]
  },
  yearly: {
    name: "Yearly Adventure",
    price: 29.99,
    description: "Best value for story lovers",
    features: [
      "Everything in Monthly",
      "Exclusive story templates",
      "Priority customer support",
      "Family account (up to 4 kids)"
    ]
  }
};
