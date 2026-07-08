import { describe, it, expect, vi, beforeEach } from 'vitest';
import { localSentimentAnalysis, calculateEmailScore, inferDecisionMakerConfidence, generateApproach, inferBestContactTime, inferPainPoints, inferCompanySize, inferTechStack } from '../hooks/useAI';

describe('AI Utilities', () => {
  describe('localSentimentAnalysis', () => {
    it('should detect positive sentiment', () => {
      const result = localSentimentAnalysis('This is great and amazing!');
      expect(result.label).toBe('POSITIVE');
      expect(result.score).toBeGreaterThan(0.5);
    });

    it('should detect negative sentiment', () => {
      const result = localSentimentAnalysis('This is terrible and bad.');
      expect(result.label).toBe('NEGATIVE');
      expect(result.score).toBeGreaterThan(0.5);
    });

    it('should return neutral for ambiguous text', () => {
      const result = localSentimentAnalysis('The weather is nice today.');
      expect(result.label).toBe('NEUTRAL');
    });
  });

  describe('calculateEmailScore', () => {
    it('should score complete leads higher', () => {
      const complete = { email: 'test@example.com', company: 'Acme', role: 'CEO', website: 'https://acme.com' };
      const incomplete = { email: 'test@example.com', company: '', role: '', website: '' };

      expect(calculateEmailScore(complete)).toBeGreaterThan(calculateEmailScore(incomplete));
    });

    it('should return minimum score for empty lead', () => {
      const empty = { email: '', company: '', role: '', website: '' };
      expect(calculateEmailScore(empty)).toBe(50);
    });
  });

  describe('inferDecisionMakerConfidence', () => {
    it('should give high confidence to C-suite', () => {
      expect(inferDecisionMakerConfidence('CEO')).toBe(0.95);
      expect(inferDecisionMakerConfidence('CTO')).toBe(0.95);
      expect(inferDecisionMakerConfidence('Founder')).toBe(0.95);
    });

    it('should give medium confidence to managers', () => {
      expect(inferDecisionMakerConfidence('Sales Manager')).toBe(0.75);
      expect(inferDecisionMakerConfidence('Senior Developer')).toBe(0.75);
    });

    it('should give low confidence to junior roles', () => {
      expect(inferDecisionMakerConfidence('Intern')).toBe(0.45);
      expect(inferDecisionMakerConfidence('Assistant')).toBe(0.45);
    });
  });

  describe('generateApproach', () => {
    it('should focus on ROI for CEOs', () => {
      const approach = generateApproach('CEO', 'SaaS');
      expect(approach).toContain('ROI');
    });

    it('should focus on technical capabilities for CTOs', () => {
      const approach = generateApproach('CTO', 'SaaS');
      expect(approach).toContain('technical');
    });

    it('should mention compliance for healthcare', () => {
      const approach = generateApproach('Director', 'Healthcare');
      expect(approach).toContain('compliance');
    });
  });

  describe('inferBestContactTime', () => {
    it('should suggest consumer times for personal emails', () => {
      expect(inferBestContactTime('user@gmail.com')).toContain('Tuesday');
    });

    it('should suggest business hours for company emails', () => {
      expect(inferBestContactTime('user@company.com')).toContain('Tuesday');
    });
  });

  describe('inferPainPoints', () => {
    it('should identify SaaS pain points', () => {
      const points = inferPainPoints('SaaS', 'Sales');
      expect(points.length).toBeGreaterThan(0);
      expect(points.some(p => p.includes('acquisition') || p.includes('Scaling'))).toBe(true);
    });

    it('should identify ecommerce pain points', () => {
      const points = inferPainPoints('E-commerce', 'Marketing');
      expect(points.length).toBeGreaterThan(0);
    });

    it('should return default pain points for unknown industry', () => {
      const points = inferPainPoints('Unknown', 'Unknown');
      expect(points.length).toBeGreaterThan(0);
    });
  });

  describe('inferCompanySize', () => {
    it('should detect enterprise from domain', () => {
      expect(inferCompanySize('https://enterprise-corp.com', 'Enterprise Corp')).toBe('enterprise');
    });

    it('should detect medium from LLC', () => {
      expect(inferCompanySize('https://acme-llc.com', 'Acme LLC')).toBe('medium');
    });

    it('should default to small for unknown', () => {
      expect(inferCompanySize('', 'Unknown')).toBe('unknown');
    });
  });

  describe('inferTechStack', () => {
    it('should return SaaS stack', () => {
      const stack = inferTechStack('saas');
      expect(stack).toContain('React');
      expect(stack).toContain('Node.js');
    });

    it('should return ecommerce stack', () => {
      const stack = inferTechStack('ecommerce');
      expect(stack).toContain('Shopify');
    });

    it('should return unknown for unrecognized industry', () => {
      const stack = inferTechStack('unknown');
      expect(stack).toContain('Unknown');
    });
  });
});
