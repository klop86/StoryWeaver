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
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(`story_${sessionId}`, JSON.stringify(storyData));
  }, [storyData, sessionId]);

  const updateStoryData = (updates: Partial<StoryData>) => {
    setStoryData(prev => ({ ...prev, ...updates }));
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
