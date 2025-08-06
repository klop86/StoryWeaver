import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export async function generateStory(prompt: string): Promise<string> {
  try {
    console.log('🤖 Generating story with OpenAI...');
    console.log('📝 Prompt preview:', prompt.substring(0, 100) + '...');
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a creative children's story writer. Write engaging, age-appropriate stories for children aged 4-9. Stories should be imaginative, heartwarming, and have positive messages about friendship, courage, and kindness. Keep the language simple but engaging, and aim for 400-600 words."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 800,
      temperature: 0.8
    });

    const story = response.choices[0].message.content;
    
    if (!story) {
      throw new Error('No story content returned from OpenAI');
    }

    console.log('✅ Story generated successfully!', {
      length: story.length,
      wordCount: story.split(' ').length
    });

    return story.trim();
  } catch (error) {
    console.error('❌ OpenAI story generation error:', error);
    throw new Error(`Story generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateStoryFromAnswers(answers: {
  heroName: string;
  heroSpecial: string;
  setting: string;
  conflict: string;
  ally: string;
  challenge: string;
  resolution: string;
}): Promise<string> {
  const prompt = `Write a short, 400–600 word children's story about a ${answers.heroSpecial} named ${answers.heroName} who lives in ${answers.setting}. 

One day, ${answers.conflict} happens, and with the help of ${answers.ally}, they must ${answers.challenge}. In the end, ${answers.resolution}. 

The story should be:
- Imaginative and creative
- Age-appropriate for children 4-9 years old
- Heartwarming with positive messages
- Include dialogue to make it engaging
- Have a clear beginning, middle, and end
- Teach something about courage, friendship, or kindness

Format the story with proper paragraphs and make it feel like a complete adventure.`;

  return generateStory(prompt);
}