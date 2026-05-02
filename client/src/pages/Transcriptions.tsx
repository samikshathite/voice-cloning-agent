import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Bell, Plus, Trash2, Copy } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function Transcriptions() {
  const { isAuthenticated } = useAuth();
  const transcriptionsQuery = trpc.transcriptions.list.useQuery(undefined, { enabled: isAuthenticated });
  const transcribeMutation = trpc.transcriptions.transcribeAudio.useMutation();

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    audioUrl: '',
    audioKey: '',
    language: 'en',
  });

  const handleTranscribe = async () => {
    try {
      await transcribeMutation.mutateAsync(formData);
      toast.success('Audio transcribed successfully');
      setOpen(false);
      setFormData({ audioUrl: '', audioKey: '', language: 'en' });
      transcriptionsQuery.refetch();
    } catch (error) {
      toast.error('Failed to transcribe audio');
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 w-64 h-screen bg-card border-r border-border p-6 flex flex-col">
        <h1 className="heading-lg mb-8 neon-pink">VOICE STUDIO</h1>
        
        <nav className="flex-1 space-y-4">
          <Link href="/">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <span>Dashboard</span>
            </a>
          </Link>
          
          <Link href="/voice-profiles">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <span>Voice Profiles</span>
            </a>
          </Link>
          
          <Link href="/script-generator">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <span>Script Generator</span>
            </a>
          </Link>
          
          <Link href="/tts-jobs">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <span>TTS Jobs</span>
            </a>
          </Link>
          
          <Link href="/transcriptions">
            <a className="flex items-center gap-3 px-4 py-2 rounded bg-accent/20 transition hud-border">
              <Bell className="w-5 h-5 neon-cyan" />
              <span>Transcriptions</span>
            </a>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="heading-xl mb-2">TRANSCRIPTIONS</h2>
            <p className="text-muted-foreground">Convert audio to text with Whisper AI</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/80">
                <Plus className="w-4 h-4 mr-2" />
                Transcribe Audio
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="heading-md neon-pink">Transcribe Audio</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="text-foreground">Audio URL</Label>
                  <Input
                    value={formData.audioUrl}
                    onChange={(e) => setFormData({ ...formData, audioUrl: e.target.value })}
                    className="bg-background border-border text-foreground"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <Label className="text-foreground">Audio Key (S3)</Label>
                  <Input
                    value={formData.audioKey}
                    onChange={(e) => setFormData({ ...formData, audioKey: e.target.value })}
                    className="bg-background border-border text-foreground"
                    placeholder="S3 storage key"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Language</Label>
                  <Input
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="bg-background border-border text-foreground"
                    placeholder="en"
                  />
                </div>

                <Button 
                  onClick={handleTranscribe}
                  disabled={transcribeMutation.isPending}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/80"
                >
                  {transcribeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Transcribe
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Transcriptions List */}
        {transcriptionsQuery.isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin neon-cyan" />
          </div>
        ) : transcriptionsQuery.data && transcriptionsQuery.data.length > 0 ? (
          <div className="space-y-4">
            {transcriptionsQuery.data.map(transcription => (
              <Card key={transcription.id} className="bg-card border-border p-6 hud-border">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="heading-md neon-pink mb-2">Transcription #{transcription.id}</h3>
                    <div className="flex items-center gap-4 text-sm mb-4">
                      <span className="text-muted-foreground">Language: <span className="neon-cyan">{transcription.language}</span></span>
                      {transcription.confidence && (
                        <span className="text-muted-foreground">Confidence: <span className="neon-cyan">{(parseFloat(transcription.confidence) * 100).toFixed(1)}%</span></span>
                      )}
                      <span className="text-muted-foreground">{new Date(transcription.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleCopyText(transcription.transcribedText)}
                    variant="ghost"
                    size="sm"
                    className="text-accent hover:bg-accent/20"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>

                <div className="bg-background/50 p-4 rounded border border-border/50 max-h-48 overflow-y-auto">
                  <p className="text-sm text-foreground whitespace-pre-wrap">{transcription.transcribedText}</p>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary/80 text-sm">
                    Use as Script
                  </Button>
                  <Button variant="outline" className="flex-1 text-sm">
                    Edit
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-card border-border p-12 hud-border text-center">
            <Bell className="w-12 h-12 mx-auto mb-4 neon-cyan opacity-50" />
            <p className="text-muted-foreground mb-4">No transcriptions yet</p>
            <p className="text-sm text-muted-foreground">Upload audio files to transcribe them with Whisper AI</p>
          </Card>
        )}
      </div>
    </div>
  );
}
