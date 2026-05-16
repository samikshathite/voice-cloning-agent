import { describe, it, expect } from 'vitest';
import { getRandomScript, getRandomScripts, getScriptsByCategory } from './scriptGenerator';

describe('scriptGenerator', () => {
  describe('getRandomScript', () => {
    it('should return a string', () => {
      const script = getRandomScript();
      expect(typeof script).toBe('string');
    });

    it('should return a non-empty string', () => {
      const script = getRandomScript();
      expect(script.length).toBeGreaterThan(0);
    });

    it('should return different scripts on multiple calls', () => {
      const scripts = new Set();
      for (let i = 0; i < 10; i++) {
        scripts.add(getRandomScript());
      }
      // With 30 scripts, we should get at least 2 different ones in 10 tries
      expect(scripts.size).toBeGreaterThan(1);
    });
  });

  describe('getRandomScripts', () => {
    it('should return an array', () => {
      const scripts = getRandomScripts(5);
      expect(Array.isArray(scripts)).toBe(true);
    });

    it('should return the requested number of scripts', () => {
      const scripts = getRandomScripts(5);
      expect(scripts.length).toBe(5);
    });

    it('should not exceed available scripts', () => {
      const scripts = getRandomScripts(100);
      expect(scripts.length).toBeLessThanOrEqual(30);
    });

    it('should return unique scripts', () => {
      const scripts = getRandomScripts(10);
      const uniqueScripts = new Set(scripts);
      expect(uniqueScripts.size).toBe(scripts.length);
    });

    it('should return non-empty strings', () => {
      const scripts = getRandomScripts(5);
      scripts.forEach(script => {
        expect(typeof script).toBe('string');
        expect(script.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getScriptsByCategory', () => {
    it('should return scripts for professional category', () => {
      const scripts = getScriptsByCategory('professional');
      expect(Array.isArray(scripts)).toBe(true);
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for conversational category', () => {
      const scripts = getScriptsByCategory('conversational');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for educational category', () => {
      const scripts = getScriptsByCategory('educational');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for motivational category', () => {
      const scripts = getScriptsByCategory('motivational');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for technical category', () => {
      const scripts = getScriptsByCategory('technical');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for storytelling category', () => {
      const scripts = getScriptsByCategory('storytelling');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for promotional category', () => {
      const scripts = getScriptsByCategory('promotional');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for casual category', () => {
      const scripts = getScriptsByCategory('casual');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for dramatic category', () => {
      const scripts = getScriptsByCategory('dramatic');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return scripts for neutral category', () => {
      const scripts = getScriptsByCategory('neutral');
      expect(scripts.length).toBeGreaterThan(0);
    });

    it('should return non-empty strings for all categories', () => {
      const categories = ['professional', 'conversational', 'educational', 'motivational', 'technical', 'storytelling', 'promotional', 'casual', 'dramatic', 'neutral'] as const;
      categories.forEach(category => {
        const scripts = getScriptsByCategory(category);
        scripts.forEach(script => {
          expect(typeof script).toBe('string');
          expect(script.length).toBeGreaterThan(0);
        });
      });
    });
  });
});
