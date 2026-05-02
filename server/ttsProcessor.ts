import { getDb } from './db';
import { eq } from 'drizzle-orm';
import { ttsJobs } from '../drizzle/schema';
import { notifyOwner } from './_core/notification';

/**
 * TTS Job Processor
 * Polls pending TTS jobs and sends them to the backend for processing
 * Updates job status as they complete or fail
 */

interface TTSJobRequest {
  scriptId: number;
  voiceProfileId: number;
  scriptContent: string;
  referenceAudioUrl: string;
  ttsBackendUrl: string;
  temperature: number;
  speed: number;
  language: string;
}

/**
 * Submit a TTS job to the backend
 */
export async function submitTTSJob(
  jobId: number,
  request: TTSJobRequest
): Promise<{ jobId: string; status: string }> {
  try {
    const response = await fetch(`${request.ttsBackendUrl}/api/synthesize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: request.scriptContent,
        reference_audio_url: request.referenceAudioUrl,
        temperature: request.temperature,
        speed: request.speed,
        language: request.language,
        format: 'mp3',
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    return {
      jobId: result.job_id || result.id,
      status: result.status || 'processing',
    };
  } catch (error) {
    console.error('Failed to submit TTS job:', error);
    throw error;
  }
}

/**
 * Poll a TTS job status from the backend
 */
export async function pollTTSJobStatus(
  backendUrl: string,
  jobId: string
): Promise<{
  status: 'pending' | 'processing' | 'done' | 'failed';
  audioUrl?: string;
  durationSeconds?: number;
  errorMessage?: string;
}> {
  try {
    const response = await fetch(`${backendUrl}/api/status/${jobId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}`);
    }

    const result = await response.json();

    return {
      status: result.status || 'processing',
      audioUrl: result.audio_url,
      durationSeconds: result.duration_seconds,
      errorMessage: result.error_message,
    };
  } catch (error) {
    console.error('Failed to poll TTS job status:', error);
    throw error;
  }
}

/**
 * Process pending TTS jobs
 * This should be called periodically (e.g., every 30 seconds)
 */
export async function processPendingTTSJobs() {
  const db = await getDb();
  if (!db) {
    console.warn('Database not available for TTS processing');
    return;
  }

  try {
    // Get all pending and processing jobs
    const pendingJobs = await db
      .select()
      .from(ttsJobs)
      .where(
        eq(ttsJobs.status, 'pending') || eq(ttsJobs.status, 'processing')
      );

    for (const job of pendingJobs) {
      try {
        // If job doesn't have a backend job ID yet, submit it
        if (!job.jobId && job.ttsBackendUrl) {
          // Get script content
          const scripts = await db
            .select()
            .from(require('../drizzle/schema').scripts)
            .where(eq(require('../drizzle/schema').scripts.id, job.scriptId));

          if (!scripts.length) {
            console.error(`Script ${job.scriptId} not found`);
            continue;
          }

          const script = scripts[0];

          // Get voice profile
          const profiles = await db
            .select()
            .from(require('../drizzle/schema').voiceProfiles)
            .where(eq(require('../drizzle/schema').voiceProfiles.id, job.voiceProfileId));

          if (!profiles.length) {
            console.error(`Voice profile ${job.voiceProfileId} not found`);
            continue;
          }

          const profile = profiles[0];

          // Submit to backend
          const submitResult = await submitTTSJob(job.id, {
            scriptId: job.scriptId,
            voiceProfileId: job.voiceProfileId,
            scriptContent: script.content,
            referenceAudioUrl: profile.referenceAudioUrl,
            ttsBackendUrl: job.ttsBackendUrl,
            temperature: Number(profile.temperature),
            speed: Number(profile.speed),
            language: profile.language,
          });

          // Update job with backend job ID
          await db
            .update(ttsJobs)
            .set({
              jobId: submitResult.jobId,
              status: 'processing',
              updatedAt: new Date(),
            })
            .where(eq(ttsJobs.id, job.id));

          console.log(`Submitted TTS job ${job.id} to backend with ID ${submitResult.jobId}`);
        }

        // Poll job status if it has a backend job ID
        if (job.jobId && job.ttsBackendUrl) {
          const statusResult = await pollTTSJobStatus(job.ttsBackendUrl, job.jobId);

          if (statusResult.status === 'done' && statusResult.audioUrl) {
            // Job completed successfully
            await db
              .update(ttsJobs)
              .set({
                status: 'done',
                audioUrl: statusResult.audioUrl,
                durationSeconds: statusResult.durationSeconds?.toString(),
                completedAt: new Date(),
                updatedAt: new Date(),
              })
              .where(eq(ttsJobs.id, job.id));

            console.log(`TTS job ${job.id} completed`);

            // Send notification
            await notifyOwner({
              title: 'TTS Synthesis Complete',
              content: `Your audio synthesis job has completed successfully.`,
            });
          } else if (statusResult.status === 'failed') {
            // Job failed
            await db
              .update(ttsJobs)
              .set({
                status: 'failed',
                errorMessage: statusResult.errorMessage || 'Unknown error',
                updatedAt: new Date(),
              })
              .where(eq(ttsJobs.id, job.id));

            console.error(`TTS job ${job.id} failed: ${statusResult.errorMessage}`);

            // Send notification
            await notifyOwner({
              title: 'TTS Synthesis Failed',
              content: `Your audio synthesis job failed: ${statusResult.errorMessage}`,
            });
          }
        }
      } catch (error) {
        console.error(`Error processing TTS job ${job.id}:`, error);

        // Mark job as failed
        await db
          .update(ttsJobs)
          .set({
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            updatedAt: new Date(),
          })
          .where(eq(ttsJobs.id, job.id));
      }
    }
  } catch (error) {
    console.error('Error in TTS job processor:', error);
  }
}

/**
 * Start the TTS job processor
 * Runs every 30 seconds to check and process pending jobs
 */
export function startTTSProcessor() {
  console.log('Starting TTS job processor...');

  // Run immediately
  processPendingTTSJobs().catch(console.error);

  // Then run every 30 seconds
  setInterval(() => {
    processPendingTTSJobs().catch(console.error);
  }, 30000);
}
