import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AudioUploaderProps {
  onUpload: (data: {
    audioUrl: string;
    audioKey: string;
    durationSeconds: number;
  }) => void;
  minDuration?: number;
  maxDuration?: number;
  disabled?: boolean;
}

export function AudioUploader({
  onUpload,
  minDuration = 10,
  maxDuration = 30,
  disabled = false,
}: AudioUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleFileSelect = async (file: File) => {
    setError(null);
    setAudioFile(file);

    // Validate file type
    if (!file.type.startsWith('audio/')) {
      setError('Please select an audio file');
      return;
    }

    // Create audio element to get duration
    const audio = new Audio();
    audio.onloadedmetadata = () => {
      const durationSeconds = Math.round(audio.duration);
      setDuration(durationSeconds);

      // Validate duration
      if (durationSeconds < minDuration) {
        setError(`Audio must be at least ${minDuration} seconds long (current: ${durationSeconds}s)`);
        return;
      }
      if (durationSeconds > maxDuration) {
        setError(`Audio must be at most ${maxDuration} seconds long (current: ${durationSeconds}s)`);
        return;
      }

      setError(null);
    };
    audio.onerror = () => {
      setError('Failed to load audio file');
    };
    audio.src = URL.createObjectURL(file);
  };

  const handleUpload = async () => {
    if (!audioFile || duration === null) {
      setError('Please select a valid audio file');
      return;
    }

    if (duration < minDuration || duration > maxDuration) {
      setError(`Audio duration must be between ${minDuration} and ${maxDuration} seconds`);
      return;
    }

    setUploading(true);
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', audioFile);

      // Upload to backend (which will store in S3)
      const response = await fetch('/api/upload/audio', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      
      onUpload({
        audioUrl: data.url,
        audioKey: data.key,
        durationSeconds: duration,
      });

      toast.success('Audio uploaded successfully');
      setAudioFile(null);
      setDuration(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-foreground">Select Audio File</Label>
        <div className="mt-2 border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition">
          <Input
            type="file"
            accept="audio/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            disabled={uploading || disabled}
            className="hidden"
            id="audio-input"
          />
          <label
            htmlFor="audio-input"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <Upload className="w-8 h-8 neon-cyan opacity-50" />
            <span className="text-sm text-muted-foreground">
              Click to select audio or drag and drop
            </span>
            <span className="text-xs text-muted-foreground">
              {minDuration}-{maxDuration} seconds, MP3/WAV/OGG
            </span>
          </label>
        </div>
      </div>

      {audioFile && (
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-foreground">{audioFile.name}</p>
              {duration !== null && (
                <p className="text-sm text-muted-foreground">
                  Duration: {duration}s
                </p>
              )}
            </div>
            {duration !== null && duration >= minDuration && duration <= maxDuration && (
              <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">
                Valid
              </span>
            )}
          </div>

          {audioFile && (
            <audio
              ref={audioRef}
              controls
              className="w-full mb-3"
              src={URL.createObjectURL(audioFile)}
            />
          )}

          <Button
            onClick={handleUpload}
            disabled={uploading || !duration || duration < minDuration || duration > maxDuration}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/80"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Upload Audio
          </Button>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}
