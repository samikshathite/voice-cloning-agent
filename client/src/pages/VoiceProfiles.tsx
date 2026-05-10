import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Mic, Plus, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import AudioRecorder from "@/components/AudioRecorder";

export default function VoiceProfiles() {
  const { isAuthenticated } = useAuth();
  const voiceProfilesQuery = trpc.voiceProfiles.list.useQuery(undefined, { enabled: isAuthenticated });
  const createMutation = trpc.voiceProfiles.create.useMutation();
  const deleteMutation = trpc.voiceProfiles.delete.useMutation();

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    referenceAudioUrl: '',
    referenceAudioKey: '',
    durationSeconds: 15,
    language: 'en',
    ttsBackend: 'gpt-sovits' as const,
    temperature: 0.7,
    speed: 1.0,
  });

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync(formData);
      toast.success('Voice profile created');
      setOpen(false);
      setFormData({
        name: '',
        description: '',
        referenceAudioUrl: '',
        referenceAudioKey: '',
        durationSeconds: 15,
        language: 'en',
        ttsBackend: 'gpt-sovits',
        temperature: 0.7,
        speed: 1.0,
      });
      voiceProfilesQuery.refetch();
    } catch (error) {
      toast.error('Failed to create voice profile');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success('Voice profile deleted');
      voiceProfilesQuery.refetch();
    } catch (error) {
      toast.error('Failed to delete voice profile');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 w-64 h-screen bg-card border-r border-border p-6 flex flex-col">
        <h1 className="heading-lg mb-8 neon-pink">VOICE STUDIO</h1>
        
        <nav className="flex-1 space-y-4">
          <Link href="/" className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
            <span>Dashboard</span>
          </Link>
          
          <Link href="/voice-profiles" className="flex items-center gap-3 px-4 py-2 rounded bg-accent/20 transition hud-border">
            <Mic className="w-5 h-5 neon-cyan" />
            <span>Voice Profiles</span>
          </Link>
          
          <Link href="/script-generator" className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
            <span>Script Generator</span>
          </Link>
          
          <Link href="/tts-jobs" className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
            <span>TTS Jobs</span>
          </Link>
          
          <Link href="/transcriptions" className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
            <span>Transcriptions</span>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="heading-xl mb-2">VOICE PROFILES</h2>
            <p className="text-muted-foreground">Manage your voice cloning profiles</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/80">
                <Plus className="w-4 h-4 mr-2" />
                New Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="heading-md neon-pink">Create Voice Profile</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="text-foreground">Profile Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-background border-border text-foreground"
                    placeholder="e.g., Professional Narrator"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Description</Label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-background border-border text-foreground"
                    placeholder="Optional description"
                  />
                </div>

                <div>
                  <Label className="text-foreground mb-2 block">Reference Audio</Label>
                  <AudioRecorder
                    onRecordingComplete={(data) => {
                      setFormData({
                        ...formData,
                        referenceAudioUrl: data.audioUrl,
                        referenceAudioKey: data.audioKey,
                        durationSeconds: data.durationSeconds,
                      });
                      toast.success('Audio recorded and uploaded!');
                    }}
                  />
                </div>

                <div>
                  <Label className="text-foreground text-xs text-muted-foreground">Or paste URL manually</Label>
                  <Input
                    value={formData.referenceAudioUrl}
                    onChange={(e) => setFormData({ ...formData, referenceAudioUrl: e.target.value })}
                    className="bg-background border-border text-foreground text-sm"
                    placeholder="https://... (optional)"
                  />
                </div>

                <div>
                  <Label className="text-foreground text-xs text-muted-foreground">S3 Key</Label>
                  <Input
                    value={formData.referenceAudioKey}
                    onChange={(e) => setFormData({ ...formData, referenceAudioKey: e.target.value })}
                    className="bg-background border-border text-foreground text-sm"
                    placeholder="S3 key (auto-filled from recording)"
                  />
                </div>

                <div>
                  <Label className="text-foreground text-xs text-muted-foreground">Duration (seconds)</Label>
                  <Input
                    type="number"
                    min={10}
                    max={30}
                    value={formData.durationSeconds}
                    onChange={(e) => setFormData({ ...formData, durationSeconds: parseInt(e.target.value) })}
                    className="bg-background border-border text-foreground text-sm"
                  />
                </div>

                <div>
                  <Label className="text-foreground">TTS Backend</Label>
                  <Select value={formData.ttsBackend} onValueChange={(v: any) => setFormData({ ...formData, ttsBackend: v })}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="gpt-sovits">GPT-SoVITS</SelectItem>
                      <SelectItem value="fish-speech">Fish Speech</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground">Temperature</Label>
                  <Input
                    type="number"
                    min={0}
                    max={1}
                    step={0.1}
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                    className="bg-background border-border text-foreground"
                  />
                </div>

                <div>
                  <Label className="text-foreground">Speed</Label>
                  <Input
                    type="number"
                    min={0.5}
                    max={2}
                    step={0.1}
                    value={formData.speed}
                    onChange={(e) => setFormData({ ...formData, speed: parseFloat(e.target.value) })}
                    className="bg-background border-border text-foreground"
                  />
                </div>

                <Button 
                  onClick={handleCreate}
                  disabled={createMutation.isPending || !formData.name || !formData.referenceAudioUrl}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/80"
                >
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Create Profile
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Voice Profiles Grid */}
        {voiceProfilesQuery.isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin neon-cyan" />
          </div>
        ) : voiceProfilesQuery.data && voiceProfilesQuery.data.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {voiceProfilesQuery.data.map(profile => (
              <Card key={profile.id} className="bg-card border-border p-6 hud-border">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="heading-md neon-pink">{profile.name}</h3>
                    {profile.description && (
                      <p className="text-sm text-muted-foreground mt-1">{profile.description}</p>
                    )}
                  </div>
                  <Button
                    onClick={() => handleDelete(profile.id)}
                    disabled={deleteMutation.isPending}
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Backend:</span>
                    <span className="neon-cyan">{profile.ttsBackend}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration:</span>
                    <span>{profile.durationSeconds}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Language:</span>
                    <span>{profile.language}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Temperature:</span>
                    <span>{profile.temperature}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Speed:</span>
                    <span>{profile.speed}x</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-card border-border p-12 hud-border text-center">
            <Mic className="w-12 h-12 mx-auto mb-4 neon-cyan opacity-50" />
            <p className="text-muted-foreground mb-4">No voice profiles yet</p>
            <p className="text-sm text-muted-foreground">Create your first voice profile to get started</p>
          </Card>
        )}
      </div>
    </div>
  );
}
