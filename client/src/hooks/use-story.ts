import { useState, useEffect } from 'react';

export interface StoryData {
  topic: string;
  heroName: string;
  heroTrait: string;
  setting: string;
  problem: string;
  plan: string;
  twist: string;
  ending: string;
}

export function useStory() {
  const [sessionId, setSessionId] = useState<string>(() => {
    const existing = localStorage.getItem('storySessionId');
    if (existing) return existing;
    
    const newId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('storySessionId', newId);
    return newId;
  });

  const [storyData, setStoryData] = useState<Partial<StoryData>>(() => {
    const saved = localStorage.getItem(`story_${sessionId}`);
    console.log('Loading story data from localStorage:', `story_${sessionId}`, saved);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(`story_${sessionId}`, JSON.stringify(storyData));
  }, [storyData, sessionId]);

  const updateStoryData = (updates: Partial<StoryData>) => {
    console.log('updateStoryData called with:', updates);
    console.log('Current sessionId:', sessionId);
    setStoryData(prev => {
      const newData = { ...prev, ...updates };
      console.log('New story data:', newData);
      // Immediately save to localStorage
      localStorage.setItem(`story_${sessionId}`, JSON.stringify(newData));
      console.log('Saved to localStorage key:', `story_${sessionId}`);
      return newData;
    });
  };

  const clearStory = () => {
    localStorage.removeItem(`story_${sessionId}`);
    localStorage.removeItem('storySessionId');
    const newId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('storySessionId', newId);
    setSessionId(newId);
    setStoryData({});
  };

  return {
    sessionId,
    storyData,
    updateStoryData,
    clearStory
  };
}
