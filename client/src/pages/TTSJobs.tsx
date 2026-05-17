import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Zap, Plus, Download, Play } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function TTSJobs() {
  const { isAuthenticated } = useAuth();
  const ttsJobsQuery = trpc.ttsJobs.list.useQuery(undefined, { enabled: isAuthenticated });
  const scriptsQuery = trpc.scripts.list.useQuery(undefined, { enabled: isAuthenticated });
  const voiceProfilesQuery = trpc.voiceProfiles.list.useQuery(undefined, { enabled: isAuthenticated });
  const createMutation = trpc.ttsJobs.create.useMutation();

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    scriptId: '',
    voiceProfileId: '',
    ttsBackendUrl: '',
  });

  const handleCreate = async () => {
    // Validate form
    if (!formData.scriptId) {
      toast.error('Please select a script');
      return;
    }
    if (!formData.voiceProfileId) {
      toast.error('Please select a voice profile');
      return;
    }
    if (!formData.ttsBackendUrl) {
      toast.error('Please enter TTS Backend URL (e.g., http://localhost:5000)');
      return;
    }
    if (!formData.ttsBackendUrl.match(/^https?:\/\/.+/)) {
      toast.error('TTS Backend URL must start with http:// or https://');
      return;
    }

    try {
      await createMutation.mutateAsync({
        scriptId: parseInt(formData.scriptId),
        voiceProfileId: parseInt(formData.voiceProfileId),
        ttsBackendUrl: formData.ttsBackendUrl,
      });
      toast.success('TTS job submitted');
      setOpen(false);
      setFormData({ scriptId: '', voiceProfileId: '', ttsBackendUrl: '' });
      ttsJobsQuery.refetch();
    } catch (error) {
      toast.error('Failed to create TTS job');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done':
        return 'bg-green-500/20 text-green-400';
      case 'failed':
        return 'bg-red-500/20 text-red-400';
      case 'processing':
        return 'bg-yellow-500/20 text-yellow-400';
      default:
        return 'bg-blue-500/20 text-blue-400';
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
          
          <Link href="/voice-profiles" className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
            <span>Voice Profiles</span>
          </Link>
          
          <Link href="/script-generator" className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
            <span>Script Generator</span>
          </Link>
          
          <Link href="/tts-jobs" className="flex items-center gap-3 px-4 py-2 rounded bg-accent/20 transition hud-border">
            <Zap className="w-5 h-5 neon-cyan" />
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
            <h2 className="heading-xl mb-2">TTS JOBS</h2>
            <p className="text-muted-foreground">Manage text-to-speech synthesis jobs</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/80">
                <Plus className="w-4 h-4 mr-2" />
                New Job
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="heading-md neon-pink">Create TTS Job</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="text-foreground">Script</Label>
                  <Select value={formData.scriptId} onValueChange={(v: any) => setFormData({ ...formData, scriptId: v })}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue placeholder="Select a script" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {scriptsQuery.data?.map(script => (
                        <SelectItem key={script.id} value={script.id.toString()}>
                          {script.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground">Voice Profile</Label>
                  <Select value={formData.voiceProfileId} onValueChange={(v: any) => setFormData({ ...formData, voiceProfileId: v })}>
                    <SelectTrigger className="bg-background border-border text-foreground">
                      <SelectValue placeholder="Select a voice profile" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {voiceProfilesQuery.data?.map(profile => (
                        <SelectItem key={profile.id} value={profile.id.toString()}>
                          {profile.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-foreground">TTS Backend URL</Label>
                  <Input
                    value={formData.ttsBackendUrl}
                    onChange={(e) => setFormData({ ...formData, ttsBackendUrl: e.target.value })}
                    className="bg-background border-border text-foreground"
                    placeholder="http://localhost:5000"
                  />
                </div>

                <Button 
                  onClick={handleCreate}
                  disabled={createMutation.isPending || !formData.scriptId || !formData.voiceProfileId || !formData.ttsBackendUrl}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/80"
                >
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Submit Job
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Jobs Table */}
        {ttsJobsQuery.isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin neon-cyan" />
          </div>
        ) : ttsJobsQuery.data && ttsJobsQuery.data.length > 0 ? (
          <div className="space-y-4">
            {ttsJobsQuery.data.map(job => (
              <Card key={job.id} className="bg-card border-border p-6 hud-border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="heading-md neon-pink">Job #{job.id}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${getStatusColor(job.status)}`}>
                        {job.status.toUpperCase()}
                      </span>
                      {job.status === 'processing' && (
                        <Loader2 className="w-4 h-4 animate-spin neon-cyan" />
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Script ID:</span>
                        <p className="neon-cyan">#{job.scriptId}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Voice Profile ID:</span>
                        <p className="neon-cyan">#{job.voiceProfileId}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Backend:</span>
                        <p>{job.ttsBackendUrl}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Format:</span>
                        <p>{job.audioFormat}</p>
                      </div>
                      {job.durationSeconds && (
                        <div>
                          <span className="text-muted-foreground">Duration:</span>
                          <p>{job.durationSeconds}s</p>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">Created:</span>
                        <p>{new Date(job.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {job.errorMessage && (
                      <div className="mt-3 p-2 bg-red-500/10 border border-red-500/30 rounded text-sm text-red-400">
                        {job.errorMessage}
                      </div>
                    )}
                  </div>

                  {job.status === 'done' && job.audioUrl && (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="text-accent hover:bg-accent/20">
                        <Play className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/20">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-card border-border p-12 hud-border text-center">
            <Zap className="w-12 h-12 mx-auto mb-4 neon-cyan opacity-50" />
            <p className="text-muted-foreground mb-4">No TTS jobs yet</p>
            <p className="text-sm text-muted-foreground">Create a new job to start synthesizing audio</p>
          </Card>
        )}
      </div>
    </div>
  );
}
