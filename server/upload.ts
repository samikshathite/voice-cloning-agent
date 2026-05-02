import { Router, Request, Response } from 'express';
import multer from 'multer';
import { storagePut } from './storage';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * Audio upload endpoint
 * Handles file uploads and stores them in S3
 * Returns the storage URL and key for database storage
 */
router.post('/audio', upload.single('file'), async (req: Request & { file?: Express.Multer.File; user?: any }, res: Response) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.file;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate file type
    if (!file.mimetype.startsWith('audio/')) {
      return res.status(400).json({ error: 'File must be an audio file' });
    }

    // Create unique key for storage
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(7);
    const fileExtension = file.originalname.split('.').pop() || 'mp3';
    const storageKey = `audio/${userId}/${timestamp}-${randomId}.${fileExtension}`;

    // Upload to S3
    const { url, key } = await storagePut(
      storageKey,
      file.buffer,
      file.mimetype
    );

    return res.json({
      success: true,
      url,
      key,
      fileName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({
      error: 'Upload failed',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
