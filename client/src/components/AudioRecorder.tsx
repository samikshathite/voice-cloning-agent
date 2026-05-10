import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, Play, Trash2, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AudioRecorderProps {
  onRecordingComplete: (data: {
    audioUrl: string;
    audioKey: string;
    durationSeconds: number;
  }) => void;
}

export default function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        chunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration(prev => {
          if (prev >= 30) {
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);

      toast.success('Recording started...');
    } catch (error) {
      toast.error('Failed to access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);

      if (duration < 10) {
        toast.error('Recording must be at least 10 seconds');
        setRecordedBlob(null);
        setDuration(0);
      } else {
        toast.success(`Recording saved (${duration}s)`);
      }
    }
  };

  const playRecording = () => {
    if (recordedBlob && audioRef.current) {
      const url = URL.createObjectURL(recordedBlob);
      audioRef.current.src = url;
      audioRef.current.play();
    }
  };

  const clearRecording = () => {
    setRecordedBlob(null);
    setDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
  };

  const uploadRecording = async () => {
    if (!recordedBlob || duration < 10 || duration > 30) {
      toast.error('Recording must be between 10-30 seconds');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', recordedBlob, `recording-${Date.now()}.webm`);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      onRecordingComplete({
        audioUrl: data.url,
        audioKey: data.key,
        durationSeconds: duration,
      });

      toast.success('Audio uploaded successfully');
      clearRecording();
    } catch (error) {
      toast.error('Failed to upload audio');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4 p-4 bg-card border border-border rounded-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Record Reference Audio</h3>
        <span className="text-xs text-muted-foreground">
          {isRecording ? (
            <span className="animate-pulse text-destructive">● Recording... {duration}s</span>
          ) : recordedBlob ? (
            <span className="text-green-400">✓ Ready ({duration}s)</span>
          ) : (
            <span>10-30 seconds required</span>
          )}
        </span>
      </div>

      <div className="flex gap-2">
        {!isRecording && !recordedBlob && (
          <Button
            onClick={startRecording}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/80"
          >
            <Mic className="w-4 h-4 mr-2" />
            Start Recording
          </Button>
        )}

        {isRecording && (
          <Button
            onClick={stopRecording}
            className="flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/80"
          >
            <Square className="w-4 h-4 mr-2" />
            Stop Recording
          </Button>
        )}

        {recordedBlob && !isRecording && (
          <>
            <Button
              onClick={playRecording}
              variant="outline"
              className="flex-1"
            >
              <Play className="w-4 h-4 mr-2" />
              Play
            </Button>

            <Button
              onClick={clearRecording}
              variant="outline"
              className="flex-1"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>

            <Button
              onClick={uploadRecording}
              disabled={isUploading || duration < 10 || duration > 30}
              className="flex-1 bg-green-600 text-white hover:bg-green-700"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </>
              )}
            </Button>
          </>
        )}
      </div>

      <audio ref={audioRef} className="w-full" />

      {duration > 30 && (
        <p className="text-xs text-destructive">Recording exceeds 30 seconds maximum</p>
      )}
      {duration < 10 && recordedBlob && (
        <p className="text-xs text-yellow-400">Recording is too short (minimum 10 seconds)</p>
      )}
    </div>
  );
}
