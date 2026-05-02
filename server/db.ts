import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  voiceProfiles, InsertVoiceProfile, VoiceProfile,
  scripts, InsertScript, Script,
  ttsJobs, InsertTTSJob, TTSJob,
  transcriptions, InsertTranscription, Transcription,
  notificationPreferences, InsertNotificationPreference, NotificationPreference,
  notifications, InsertNotification, Notification
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Voice Profile queries
export async function createVoiceProfile(userId: number, profile: Omit<InsertVoiceProfile, 'userId'>): Promise<VoiceProfile> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(voiceProfiles).values({ ...profile, userId });
  const inserted = await db.select().from(voiceProfiles).where(eq(voiceProfiles.id, result[0].insertId)).limit(1);
  return inserted[0];
}

export async function getVoiceProfiles(userId: number): Promise<VoiceProfile[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(voiceProfiles).where(eq(voiceProfiles.userId, userId));
}

export async function getVoiceProfile(id: number, userId: number): Promise<VoiceProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(voiceProfiles).where(and(eq(voiceProfiles.id, id), eq(voiceProfiles.userId, userId))).limit(1);
  return result[0];
}

export async function updateVoiceProfile(id: number, userId: number, updates: Partial<InsertVoiceProfile>): Promise<VoiceProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.update(voiceProfiles).set(updates).where(and(eq(voiceProfiles.id, id), eq(voiceProfiles.userId, userId)));
  return getVoiceProfile(id, userId);
}

export async function deleteVoiceProfile(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.delete(voiceProfiles).where(and(eq(voiceProfiles.id, id), eq(voiceProfiles.userId, userId)));
  return true;
}

// Script queries
export async function createScript(userId: number, script: Omit<InsertScript, 'userId'>): Promise<Script> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(scripts).values({ ...script, userId });
  const inserted = await db.select().from(scripts).where(eq(scripts.id, result[0].insertId)).limit(1);
  return inserted[0];
}

export async function getScripts(userId: number): Promise<Script[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(scripts).where(eq(scripts.userId, userId)).orderBy(desc(scripts.createdAt));
}

export async function getScript(id: number, userId: number): Promise<Script | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(scripts).where(and(eq(scripts.id, id), eq(scripts.userId, userId))).limit(1);
  return result[0];
}

export async function updateScript(id: number, userId: number, updates: Partial<InsertScript>): Promise<Script | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.update(scripts).set(updates).where(and(eq(scripts.id, id), eq(scripts.userId, userId)));
  return getScript(id, userId);
}

export async function deleteScript(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.delete(scripts).where(and(eq(scripts.id, id), eq(scripts.userId, userId)));
  return true;
}

// TTS Job queries
export async function createTTSJob(userId: number, job: Omit<InsertTTSJob, 'userId'>): Promise<TTSJob> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(ttsJobs).values({ ...job, userId });
  const inserted = await db.select().from(ttsJobs).where(eq(ttsJobs.id, result[0].insertId)).limit(1);
  return inserted[0];
}

export async function getTTSJobs(userId: number): Promise<TTSJob[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(ttsJobs).where(eq(ttsJobs.userId, userId)).orderBy(desc(ttsJobs.createdAt));
}

export async function getTTSJob(id: number, userId: number): Promise<TTSJob | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(ttsJobs).where(and(eq(ttsJobs.id, id), eq(ttsJobs.userId, userId))).limit(1);
  return result[0];
}

export async function updateTTSJob(id: number, userId: number, updates: Partial<InsertTTSJob>): Promise<TTSJob | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.update(ttsJobs).set(updates).where(and(eq(ttsJobs.id, id), eq(ttsJobs.userId, userId)));
  return getTTSJob(id, userId);
}

export async function getPendingTTSJobs(): Promise<TTSJob[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(ttsJobs).where(eq(ttsJobs.status, "pending"));
}

// Transcription queries
export async function createTranscription(userId: number, transcription: Omit<InsertTranscription, 'userId'>): Promise<Transcription> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(transcriptions).values({ ...transcription, userId });
  const inserted = await db.select().from(transcriptions).where(eq(transcriptions.id, result[0].insertId)).limit(1);
  return inserted[0];
}

export async function getTranscriptions(userId: number): Promise<Transcription[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(transcriptions).where(eq(transcriptions.userId, userId)).orderBy(desc(transcriptions.createdAt));
}

export async function getTranscription(id: number, userId: number): Promise<Transcription | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(transcriptions).where(and(eq(transcriptions.id, id), eq(transcriptions.userId, userId))).limit(1);
  return result[0];
}

// Notification Preference queries
export async function getNotificationPreferences(userId: number): Promise<NotificationPreference | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)).limit(1);
  return result[0];
}

export async function upsertNotificationPreferences(userId: number, prefs: Omit<InsertNotificationPreference, 'userId'>): Promise<NotificationPreference> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(notificationPreferences).values({ ...prefs, userId }).onDuplicateKeyUpdate({
    set: prefs,
  });
  
  const result = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)).limit(1);
  return result[0];
}

// Notification queries
export async function createNotification(userId: number, notification: Omit<InsertNotification, 'userId'>): Promise<Notification> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(notifications).values({ ...notification, userId });
  const inserted = await db.select().from(notifications).where(eq(notifications.id, result[0].insertId)).limit(1);
  return inserted[0];
}

export async function getNotifications(userId: number): Promise<Notification[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db.update(notifications).set({ read: true }).where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  return true;
}
