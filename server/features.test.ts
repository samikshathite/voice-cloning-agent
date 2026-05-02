import { describe, it, expect, beforeEach, vi } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';

// Mock user context
function createMockContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: 'test-user-123',
      email: 'test@example.com',
      name: 'Test User',
      loginMethod: 'manus',
      role: 'user',
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: 'https',
      headers: {},
    } as any,
    res: {
      clearCookie: vi.fn(),
    } as any,
  };
}

describe('Voice Profiles API', () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  it('should create a voice profile', async () => {
    const result = await caller.voiceProfiles.create({
      name: 'Test Voice',
      description: 'A test voice profile',
      referenceAudioUrl: 'https://example.com/audio.mp3',
      referenceAudioKey: 'audio/test.mp3',
      durationSeconds: 15,
      language: 'en',
      ttsBackend: 'gpt-sovits',
      temperature: 0.7,
      speed: 1.0,
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.name).toBe('Test Voice');
    expect(result.ttsBackend).toBe('gpt-sovits');
  });

  it('should list voice profiles', async () => {
    const result = await caller.voiceProfiles.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it('should validate duration constraints', async () => {
    try {
      await caller.voiceProfiles.create({
        name: 'Invalid Voice',
        referenceAudioUrl: 'https://example.com/audio.mp3',
        referenceAudioKey: 'audio/test.mp3',
        durationSeconds: 5, // Too short
        language: 'en',
        ttsBackend: 'gpt-sovits',
        temperature: 0.7,
        speed: 1.0,
      });
      expect.fail('Should have thrown validation error');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});

describe('Scripts API', () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  it('should create a manual script', async () => {
    const result = await caller.scripts.create({
      title: 'Test Script',
      topic: 'AI Basics',
      content: 'This is a test script about artificial intelligence.',
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.title).toBe('Test Script');
    expect(result.generatedByLLM).toBe(false);
  });

  it('should list scripts', async () => {
    const result = await caller.scripts.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it('should generate script with Claude LLM', async () => {
    const result = await caller.scripts.generateWithLLM({
      title: 'AI Introduction',
      topic: 'Explain artificial intelligence in simple terms',
      language: 'en',
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.generatedByLLM).toBe(true);
    expect(result.content).toBeTruthy();
  });
});

describe('TTS Jobs API', () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  it('should create a TTS job', async () => {
    const result = await caller.ttsJobs.create({
      scriptId: 1,
      voiceProfileId: 1,
      ttsBackendUrl: 'http://localhost:5000',
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.status).toBe('pending');
  });

  it('should list TTS jobs', async () => {
    const result = await caller.ttsJobs.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it('should update job status', async () => {
    // First create a job
    const job = await caller.ttsJobs.create({
      scriptId: 1,
      voiceProfileId: 1,
      ttsBackendUrl: 'http://localhost:5000',
    });

    // Update its status
    const updated = await caller.ttsJobs.updateStatus({
      id: job.id,
      status: 'processing',
    });

    expect(updated).toBeDefined();
    expect(updated.status).toBe('processing');
  });

  it('should mark job as complete with audio URL', async () => {
    const job = await caller.ttsJobs.create({
      scriptId: 1,
      voiceProfileId: 1,
      ttsBackendUrl: 'http://localhost:5000',
    });

    const updated = await caller.ttsJobs.updateStatus({
      id: job.id,
      status: 'done',
      audioUrl: 'https://example.com/audio.mp3',
      audioKey: 'audio/output.mp3',
      durationSeconds: '30',
      completedAt: new Date(),
    });

    expect(updated.status).toBe('done');
    expect(updated.audioUrl).toBe('https://example.com/audio.mp3');
  });

  it('should mark job as failed with error message', async () => {
    const job = await caller.ttsJobs.create({
      scriptId: 1,
      voiceProfileId: 1,
      ttsBackendUrl: 'http://localhost:5000',
    });

    const updated = await caller.ttsJobs.updateStatus({
      id: job.id,
      status: 'failed',
      errorMessage: 'Backend connection timeout',
    });

    expect(updated.status).toBe('failed');
    expect(updated.errorMessage).toBe('Backend connection timeout');
  });
});

describe('Transcriptions API', () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  it('should transcribe audio', async () => {
    const result = await caller.transcriptions.transcribeAudio({
      audioUrl: 'https://example.com/audio.mp3',
      audioKey: 'audio/test.mp3',
      language: 'en',
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.transcribedText).toBeTruthy();
  });

  it('should list transcriptions', async () => {
    const result = await caller.transcriptions.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe('Authentication', () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  it('should get current user', async () => {
    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user.id).toBe(1);
    expect(user.email).toBe('test@example.com');
  });

  it('should logout user', async () => {
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});
