import { type User, type InsertUser, type Story, type InsertStory, type Purchase, type InsertPurchase } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId?: string): Promise<User>;

  // Story methods
  getStory(id: string): Promise<Story | undefined>;
  getStoriesBySessionId(sessionId: string): Promise<Story[]>;
  getStoriesByUserId(userId: string): Promise<Story[]>;
  createStory(story: InsertStory): Promise<Story>;
  updateStory(id: string, updates: Partial<Story>): Promise<Story>;
  updateStoryChapter(id: string, chapter: string, videoUrl?: string): Promise<Story>;
  unlockChapters(storyId: string, chapters: number[]): Promise<Story>;

  // Purchase methods
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  updatePurchaseStatus(id: string, status: string, paymentIntentId?: string): Promise<Purchase>;
  getPurchasesBySessionId(sessionId: string): Promise<Purchase[]>;
  getPurchasesByUserId(userId: string): Promise<Purchase[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private stories: Map<string, Story>;
  private purchases: Map<string, Purchase>;

  constructor() {
    this.users = new Map();
    this.stories = new Map();
    this.purchases = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId?: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error("User not found");
    }
    const updatedUser = { 
      ...user, 
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId || user.stripeSubscriptionId
    };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  // Story methods
  async getStory(id: string): Promise<Story | undefined> {
    return this.stories.get(id);
  }

  async getStoriesBySessionId(sessionId: string): Promise<Story[]> {
    return Array.from(this.stories.values()).filter(
      (story) => story.sessionId === sessionId,
    );
  }

  async getStoriesByUserId(userId: string): Promise<Story[]> {
    return Array.from(this.stories.values()).filter(
      (story) => story.userId === userId,
    );
  }

  async createStory(insertStory: InsertStory): Promise<Story> {
    const id = randomUUID();
    const story: Story = { 
      ...insertStory, 
      id,
      userId: insertStory.userId || null,
      problem: null,
      plan: null,
      twist: null,
      ending: null,
      generatedChapter: null,
      videoUrl: null,
      isComplete: false,
      chaptersUnlocked: [1],
      createdAt: new Date()
    };
    this.stories.set(id, story);
    return story;
  }

  async updateStory(id: string, updates: Partial<Story>): Promise<Story> {
    const story = this.stories.get(id);
    if (!story) {
      throw new Error("Story not found");
    }
    const updatedStory = { ...story, ...updates };
    this.stories.set(id, updatedStory);
    return updatedStory;
  }

  async updateStoryChapter(id: string, chapter: string, videoUrl?: string): Promise<Story> {
    const story = this.stories.get(id);
    if (!story) {
      throw new Error("Story not found");
    }
    const updatedStory = { 
      ...story, 
      generatedChapter: chapter,
      videoUrl: videoUrl || story.videoUrl
    };
    this.stories.set(id, updatedStory);
    return updatedStory;
  }

  async unlockChapters(storyId: string, chapters: number[]): Promise<Story> {
    const story = this.stories.get(storyId);
    if (!story) {
      throw new Error("Story not found");
    }
    const currentChapters = Array.isArray(story.chaptersUnlocked) ? story.chaptersUnlocked as number[] : [1];
    const updatedStory = { 
      ...story, 
      chaptersUnlocked: Array.from(new Set([...currentChapters, ...chapters]))
    };
    this.stories.set(storyId, updatedStory);
    return updatedStory;
  }

  // Purchase methods
  async createPurchase(insertPurchase: InsertPurchase): Promise<Purchase> {
    const id = randomUUID();
    const purchase: Purchase = { 
      ...insertPurchase, 
      id,
      userId: insertPurchase.userId || null,
      sessionId: insertPurchase.sessionId || null,
      storyId: insertPurchase.storyId || null,
      stripePaymentIntentId: null,
      status: "pending",
      createdAt: new Date()
    };
    this.purchases.set(id, purchase);
    return purchase;
  }

  async updatePurchaseStatus(id: string, status: string, paymentIntentId?: string): Promise<Purchase> {
    const purchase = this.purchases.get(id);
    if (!purchase) {
      throw new Error("Purchase not found");
    }
    const updatedPurchase = { 
      ...purchase, 
      status,
      stripePaymentIntentId: paymentIntentId || purchase.stripePaymentIntentId
    };
    this.purchases.set(id, updatedPurchase);
    return updatedPurchase;
  }

  async getPurchasesBySessionId(sessionId: string): Promise<Purchase[]> {
    return Array.from(this.purchases.values()).filter(
      (purchase) => purchase.sessionId === sessionId,
    );
  }

  async getPurchasesByUserId(userId: string): Promise<Purchase[]> {
    return Array.from(this.purchases.values()).filter(
      (purchase) => purchase.userId === userId,
    );
  }
}

export const storage = new MemStorage();
