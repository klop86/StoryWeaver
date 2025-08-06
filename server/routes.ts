import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { insertStorySchema, insertPurchaseSchema, type Purchase } from "@shared/schema";
import { z } from "zod";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Story routes
  app.post("/api/stories", async (req, res) => {
    try {
      const validatedData = insertStorySchema.parse(req.body);
      const story = await storage.createStory(validatedData);
      res.json(story);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/stories/:id", async (req, res) => {
    try {
      const story = await storage.getStory(req.params.id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      res.json(story);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/stories/session/:sessionId", async (req, res) => {
    try {
      const stories = await storage.getStoriesBySessionId(req.params.sessionId);
      res.json(stories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/stories/:id", async (req, res) => {
    try {
      const updates = req.body;
      const story = await storage.updateStory(req.params.id, updates);
      res.json(story);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Generate story chapter
  app.post("/api/stories/:id/generate", async (req, res) => {
    try {
      const story = await storage.getStory(req.params.id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }

      // Placeholder story generation - replace with actual AI API
      const generatedChapter = `Once upon a time, in ${story.setting} where magic filled the air, lived a ${story.heroTrait} hero named ${story.heroName}.

${story.heroName} was known throughout the land for being incredibly ${story.heroTrait}. Every day, they would explore the wonders of ${story.setting}, always ready to help those in need.

But today was different. Today, ${story.heroName} discovered that something mysterious was happening in their world. The very essence of ${story.setting} seemed to be changing, and only someone as ${story.heroTrait} as ${story.heroName} could uncover the truth.

"I must find out what's happening," ${story.heroName} said with determination. "My friends and this magical place are counting on me!"

As ${story.heroName} began their quest, they realized that this adventure would test everything they had learned about being ${story.heroTrait}. The journey ahead would be filled with wonder, challenges, and discoveries that would change everything...`;

      const videoUrl = "https://example.com/placeholder-video.mp4"; // Placeholder

      const updatedStory = await storage.updateStoryChapter(req.params.id, generatedChapter, videoUrl);
      res.json(updatedStory);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate random story inputs
  app.post("/api/stories/random", async (req, res) => {
    try {
      const topics = ["magical dragons", "space adventures", "underwater kingdoms", "enchanted forests", "flying castles", "talking animals"];
      const heroes = ["brave princess", "curious robot", "magical cat", "young wizard", "space explorer", "forest guardian"];
      const traits = ["brave", "clever", "kind", "funny", "magical", "curious"];
      const settings = ["enchanted-forest", "space-station", "underwater-city", "magical-school"];

      const randomStory = {
        topic: topics[Math.floor(Math.random() * topics.length)],
        hero: heroes[Math.floor(Math.random() * heroes.length)],
        trait: traits[Math.floor(Math.random() * traits.length)],
        setting: settings[Math.floor(Math.random() * settings.length)]
      };

      res.json(randomStory);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // New endpoint for direct story generation from prompt
  app.post('/api/generate-story', async (req, res) => {
    const { prompt, answers } = req.body;
    
    if (!prompt && !answers) {
      return res.status(400).json({ error: 'Either prompt or answers are required' });
    }

    try {
      const { generateStory, generateStoryFromAnswers } = await import('./openai-service.js');
      
      let story: string;
      
      if (answers) {
        // Generate from structured answers (Typeform flow)
        story = await generateStoryFromAnswers(answers);
      } else {
        // Generate from raw prompt
        story = await generateStory(prompt);
      }

      res.json({ 
        success: true, 
        story: story,
        prompt: prompt || 'Generated from structured answers'
      });
    } catch (error) {
      console.error('Story generation error:', error);
      
      // Check for specific OpenAI errors
      if (error instanceof Error) {
        if (error.message.includes('insufficient_quota') || error.message.includes('429')) {
          res.status(503).json({ 
            error: 'OpenAI quota exceeded',
            message: 'Please add billing to your OpenAI account or wait for quota reset',
            fallback: true
          });
          return;
        }
        
        if (error.message.includes('401') || error.message.includes('unauthorized')) {
          res.status(503).json({ 
            error: 'OpenAI authentication failed',
            message: 'Please check your OpenAI API key',
            fallback: true
          });
          return;
        }
      }
      
      res.status(500).json({ 
        error: 'Failed to generate story',
        details: error instanceof Error ? error.message : 'Unknown error',
        fallback: true
      });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, planType, storyId, sessionId } = req.body;
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "gbp",
        metadata: {
          planType,
          storyId: storyId || "",
          sessionId: sessionId || "",
        },
      });

      // Create purchase record
      const purchase = await storage.createPurchase({
        userId: null,
        sessionId: sessionId || "",
        storyId: storyId || null,
        planType,
        amount: amount.toString(),
        stripePaymentIntentId: paymentIntent.id,
        status: "pending",
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        purchaseId: purchase.id
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Handle successful payment
  app.post("/api/payment-success", async (req, res) => {
    try {
      const { paymentIntentId, storyId } = req.body;
      
      // Update purchase status
      const purchases = Array.from((storage as any).purchases.values()) as Purchase[];
      const purchase = purchases.find((p) => p.stripePaymentIntentId === paymentIntentId);
      
      if (purchase) {
        await storage.updatePurchaseStatus(purchase.id, "completed");
        
        // Unlock chapters based on plan type
        if (storyId) {
          const chaptersToUnlock = purchase.planType === 'single' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6];
          await storage.unlockChapters(storyId, chaptersToUnlock);
        }
      }

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
