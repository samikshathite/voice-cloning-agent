/**
 * Random script generator for voice profile recording practice
 * Provides diverse, natural-sounding text samples for users to read
 */

const SAMPLE_SCRIPTS = [
  // Professional/Narrator style
  "Welcome to our platform. Today we're exploring the future of artificial intelligence and how it's transforming industries around the world.",
  "The advancement of technology has opened new possibilities for innovation. Let's discover what's possible when we combine creativity with cutting-edge tools.",
  "In today's digital landscape, businesses are adapting faster than ever before. Join us as we navigate these changes together.",
  
  // Conversational/Friendly
  "Hey there! I'm excited to share this amazing new feature with you. It's something I've been working on for a while, and I think you're going to love it.",
  "So, what's the best way to get started? Well, it's actually pretty simple. Just follow these steps and you'll be up and running in no time.",
  "Have you ever wondered how things work behind the scenes? Today, I'm going to walk you through the entire process.",
  
  // Educational/Informative
  "Machine learning is fundamentally changing how we approach problem-solving. By analyzing patterns in data, algorithms can make predictions and decisions with remarkable accuracy.",
  "The human brain contains approximately 86 billion neurons. Each neuron can form thousands of connections with other neurons, creating an incredibly complex network.",
  "Climate change is one of the most pressing challenges of our time. Scientists around the world are working tirelessly to develop sustainable solutions.",
  
  // Motivational/Inspirational
  "Every great achievement starts with a single step. Don't be afraid to pursue your dreams, no matter how ambitious they might seem.",
  "Success isn't about being perfect. It's about learning from your mistakes and continuously improving yourself.",
  "The only limit to what you can accomplish is the limit you place on yourself. Believe in your potential and push beyond your boundaries.",
  
  // Technical/Product
  "Our new API provides seamless integration with your existing systems. With just a few lines of code, you can unlock powerful capabilities.",
  "Performance optimization is critical in modern software development. We've implemented caching strategies to ensure lightning-fast response times.",
  "Security is our top priority. We use industry-standard encryption protocols to protect your data at every step.",
  
  // Storytelling
  "It was a dark and stormy night when everything changed. The discovery would reshape our understanding of the world forever.",
  "Once upon a time, in a bustling city far away, there lived a young entrepreneur with a dream. Against all odds, they persevered.",
  "The journey began with a single question: What if we could make this better? That curiosity led to an incredible adventure.",
  
  // Promotional/Marketing
  "Introducing the next generation of our product. Faster, smarter, and more intuitive than ever before.",
  "Join thousands of satisfied customers who have transformed their workflow with our solution.",
  "Limited time offer: Get started today and unlock exclusive benefits. Don't miss out on this opportunity.",
  
  // Casual/Everyday
  "So I was thinking about grabbing coffee later. Do you want to join me? We could catch up and talk about what's been going on.",
  "The weather today is absolutely beautiful. Perfect for a walk in the park or just enjoying some time outdoors.",
  "I just finished reading this incredible book. It completely changed my perspective on things. You should definitely check it out.",
  
  // Dramatic/Emotional
  "This moment will define everything that comes after. The choice we make now will echo through history.",
  "Sometimes life tests us in ways we never expect. But it's in those moments that we discover our true strength.",
  "Love, loss, hope, and redemption. These are the threads that weave together the tapestry of human experience.",
  
  // Neutral/Balanced
  "There are many perspectives to consider on this topic. Let's examine the evidence and draw our own conclusions.",
  "Both approaches have their merits and drawbacks. The best choice depends on your specific needs and circumstances.",
  "In conclusion, while there are challenges ahead, the opportunities are equally significant.",
];

/**
 * Get a random script from the collection
 */
export function getRandomScript(): string {
  const randomIndex = Math.floor(Math.random() * SAMPLE_SCRIPTS.length);
  return SAMPLE_SCRIPTS[randomIndex];
}

/**
 * Get multiple random scripts (without repetition)
 */
export function getRandomScripts(count: number): string[] {
  const shuffled = [...SAMPLE_SCRIPTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, SAMPLE_SCRIPTS.length));
}

/**
 * Get script by category (for future expansion)
 */
export type ScriptCategory = 
  | 'professional' 
  | 'conversational' 
  | 'educational' 
  | 'motivational' 
  | 'technical' 
  | 'storytelling' 
  | 'promotional' 
  | 'casual' 
  | 'dramatic' 
  | 'neutral';

export function getScriptsByCategory(category: ScriptCategory): string[] {
  const categoryMap: Record<ScriptCategory, number[]> = {
    professional: [0, 1, 2],
    conversational: [3, 4, 5],
    educational: [6, 7, 8],
    motivational: [9, 10, 11],
    technical: [12, 13, 14],
    storytelling: [15, 16, 17],
    promotional: [18, 19, 20],
    casual: [21, 22, 23],
    dramatic: [24, 25, 26],
    neutral: [27, 28, 29],
  };

  const indices = categoryMap[category] || [];
  return indices.map(i => SAMPLE_SCRIPTS[i]);
}
