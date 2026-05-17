import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";
import { transcribeAudio } from "./_core/voiceTranscription";
import { storagePut, storageGet } from "./storage";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Voice Profile routes
  voiceProfiles: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getVoiceProfiles(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getVoiceProfile(input.id, ctx.user.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        referenceAudioUrl: z.string(),
        referenceAudioKey: z.string(),
        durationSeconds: z.number().min(10).max(30),
        language: z.string().default("en"),
        ttsBackend: z.enum(["gpt-sovits", "fish-speech"]).default("gpt-sovits"),
        temperature: z.number().min(0).max(1).default(0.7),
        speed: z.number().min(0.5).max(2).default(1.0),
      }))
      .mutation(async ({ ctx, input }) => {
        const { durationSeconds, temperature, speed, ...rest } = input;
        return db.createVoiceProfile(ctx.user.id, {
          ...rest,
          durationSeconds: durationSeconds.toString(),
          temperature: temperature.toString(),
          speed: speed.toString(),
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        language: z.string().optional(),
        ttsBackend: z.enum(["gpt-sovits", "fish-speech"]).optional(),
        temperature: z.number().min(0).max(1).optional(),
        speed: z.number().min(0.5).max(2).optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, temperature, speed, ...updates } = input;
        const updateData: any = updates;
        if (temperature !== undefined) {
          updateData.temperature = temperature.toString();
        }
        if (speed !== undefined) {
          updateData.speed = speed.toString();
        }
        return db.updateVoiceProfile(id, ctx.user.id, updateData);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.deleteVoiceProfile(input.id, ctx.user.id);
      }),
  }),

  // Script routes
  scripts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getScripts(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getScript(input.id, ctx.user.id);
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        topic: z.string().optional(),
        content: z.string().min(1),
        duration: z.number().optional(),
        language: z.string().default("en"),
        voiceProfileId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createScript(ctx.user.id, input);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        topic: z.string().optional(),
        content: z.string().optional(),
        duration: z.number().optional(),
        voiceProfileId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input;
        return db.updateScript(id, ctx.user.id, updates);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.deleteScript(input.id, ctx.user.id);
      }),

    generateWithLLM: protectedProcedure
      .input(z.object({
        topic: z.string().min(1),
        title: z.string().min(1),
        language: z.string().default("en"),
      }))
      .mutation(async ({ ctx, input }) => {
        const prompt = `Generate a YouTube video script for the following:
Title: ${input.title}
Topic: ${input.topic}
Language: ${input.language}

Format the script with clear sections, speaking points, and estimated timing. Make it engaging and suitable for a ${input.language}-speaking audience.`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "You are a professional YouTube video script writer. Create engaging, well-structured scripts.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
        });

        const messageContent = response.choices[0]?.message.content;
        const scriptContent = typeof messageContent === 'string' ? messageContent : '';

        return db.createScript(ctx.user.id, {
          title: input.title,
          topic: input.topic,
          content: scriptContent,
          language: input.language,
          generatedByLLM: true,
        });
      }),
  }),

  // TTS Job routes
  ttsJobs: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getTTSJobs(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getTTSJob(input.id, ctx.user.id);
      }),

    create: protectedProcedure
      .input(z.object({
        scriptId: z.number(),
        voiceProfileId: z.number(),
        ttsBackendUrl: z.string().min(1).regex(/^https?:\/\/.+/),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createTTSJob(ctx.user.id, {
          scriptId: input.scriptId,
          voiceProfileId: input.voiceProfileId,
          ttsBackendUrl: input.ttsBackendUrl,
          status: "pending",
        });
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "processing", "done", "failed"]),
        audioUrl: z.string().optional(),
        audioKey: z.string().optional(),
        durationSeconds: z.string().optional(),
        errorMessage: z.string().optional(),
        completedAt: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input;
        return db.updateTTSJob(id, ctx.user.id, updates);
      }),
  }),

  // Transcription routes
  transcriptions: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getTranscriptions(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.getTranscription(input.id, ctx.user.id);
      }),

    transcribeAudio: protectedProcedure
      .input(z.object({
        audioUrl: z.string().min(1).regex(/^https?:\/\/.+/),
        audioKey: z.string(),
        language: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await transcribeAudio({
          audioUrl: input.audioUrl,
          language: input.language,
        });

        if ('error' in result) {
          throw new Error(`Transcription failed: ${result.error}`);
        }

        return db.createTranscription(ctx.user.id, {
          sourceAudioUrl: input.audioUrl,
          sourceAudioKey: input.audioKey,
          transcribedText: result.text || "",
          language: input.language || "en",
          confidence: undefined,
        });
      }),
  }),

  // Notification Preference routes
  notificationPreferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return db.getNotificationPreferences(ctx.user.id);
    }),

    update: protectedProcedure
      .input(z.object({
        inAppNotifications: z.boolean().optional(),
        emailNotifications: z.boolean().optional(),
        notifyOnCompletion: z.boolean().optional(),
        notifyOnFailure: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.upsertNotificationPreferences(ctx.user.id, input);
      }),
  }),

  // Notification routes
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getNotifications(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.markNotificationAsRead(input.id, ctx.user.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
