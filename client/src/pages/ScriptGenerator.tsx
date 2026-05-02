import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, FileText, Plus, Edit2, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function ScriptGenerator() {
  const { isAuthenticated } = useAuth();
  const scriptsQuery = trpc.scripts.list.useQuery(undefined, { enabled: isAuthenticated });
  const generateMutation = trpc.scripts.generateWithLLM.useMutation();
  const createMutation = trpc.scripts.create.useMutation();
  const deleteMutation = trpc.scripts.delete.useMutation();

  const [openGenerate, setOpenGenerate] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);
  const [generateForm, setGenerateForm] = useState({
    title: '',
    topic: '',
    language: 'en',
  });
  const [createForm, setCreateForm] = useState({
    title: '',
    topic: '',
    content: '',
  });

  const handleGenerate = async () => {
    try {
      await generateMutation.mutateAsync(generateForm);
      toast.success('Script generated with Claude');
      setOpenGenerate(false);
      setGenerateForm({ title: '', topic: '', language: 'en' });
      scriptsQuery.refetch();
    } catch (error) {
      toast.error('Failed to generate script');
    }
  };

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync(createForm);
      toast.success('Script created');
      setOpenCreate(false);
      setCreateForm({ title: '', topic: '', content: '' });
      scriptsQuery.refetch();
    } catch (error) {
      toast.error('Failed to create script');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success('Script deleted');
      scriptsQuery.refetch();
    } catch (error) {
      toast.error('Failed to delete script');
    }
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
            <a className="flex items-center gap-3 px-4 py-2 rounded bg-accent/20 transition hud-border">
              <FileText className="w-5 h-5 neon-cyan" />
              <span>Script Generator</span>
            </a>
          </Link>
          
          <Link href="/tts-jobs">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <span>TTS Jobs</span>
            </a>
          </Link>
          
          <Link href="/transcriptions">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <span>Transcriptions</span>
            </a>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="heading-xl mb-2">SCRIPT GENERATOR</h2>
            <p className="text-muted-foreground">Create YouTube scripts with Claude AI</p>
          </div>
          
          <div className="flex gap-2">
            <Dialog open={openGenerate} onOpenChange={setOpenGenerate}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/80">
                  <Plus className="w-4 h-4 mr-2" />
                  Generate with AI
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="heading-md neon-pink">Generate Script with Claude</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label className="text-foreground">Video Title</Label>
                    <Input
                      value={generateForm.title}
                      onChange={(e) => setGenerateForm({ ...generateForm, title: e.target.value })}
                      className="bg-background border-border text-foreground"
                      placeholder="e.g., Introduction to AI"
                    />
                  </div>

                  <div>
                    <Label className="text-foreground">Topic / Description</Label>
                    <Textarea
                      value={generateForm.topic}
                      onChange={(e) => setGenerateForm({ ...generateForm, topic: e.target.value })}
                      className="bg-background border-border text-foreground"
                      placeholder="Describe what your video should cover..."
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label className="text-foreground">Language</Label>
                    <Input
                      value={generateForm.language}
                      onChange={(e) => setGenerateForm({ ...generateForm, language: e.target.value })}
                      className="bg-background border-border text-foreground"
                      placeholder="en"
                    />
                  </div>

                  <Button 
                    onClick={handleGenerate}
                    disabled={generateMutation.isPending}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/80"
                  >
                    {generateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Generate Script
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
              <DialogTrigger asChild>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/80">
                  <Plus className="w-4 h-4 mr-2" />
                  Manual Script
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="heading-md neon-pink">Create Manual Script</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label className="text-foreground">Title</Label>
                    <Input
                      value={createForm.title}
                      onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                      className="bg-background border-border text-foreground"
                      placeholder="Script title"
                    />
                  </div>

                  <div>
                    <Label className="text-foreground">Topic (Optional)</Label>
                    <Input
                      value={createForm.topic}
                      onChange={(e) => setCreateForm({ ...createForm, topic: e.target.value })}
                      className="bg-background border-border text-foreground"
                      placeholder="Topic"
                    />
                  </div>

                  <div>
                    <Label className="text-foreground">Script Content</Label>
                    <Textarea
                      value={createForm.content}
                      onChange={(e) => setCreateForm({ ...createForm, content: e.target.value })}
                      className="bg-background border-border text-foreground"
                      placeholder="Enter your script here..."
                      rows={6}
                    />
                  </div>

                  <Button 
                    onClick={handleCreate}
                    disabled={createMutation.isPending}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/80"
                  >
                    {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Create Script
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Scripts List */}
        {scriptsQuery.isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin neon-cyan" />
          </div>
        ) : scriptsQuery.data && scriptsQuery.data.length > 0 ? (
          <div className="space-y-4">
            {scriptsQuery.data.map(script => (
              <Card key={script.id} className="bg-card border-border p-6 hud-border">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="heading-md neon-pink">{script.title}</h3>
                      {script.generatedByLLM && (
                        <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">AI Generated</span>
                      )}
                    </div>
                    {script.topic && (
                      <p className="text-sm text-muted-foreground mb-2">{script.topic}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="text-accent hover:bg-accent/20">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleDelete(script.id)}
                      disabled={deleteMutation.isPending}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="bg-background/50 p-4 rounded border border-border/50 max-h-32 overflow-y-auto">
                  <p className="text-sm text-foreground whitespace-pre-wrap">{script.content}</p>
                </div>

                <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
                  <span>{script.language}</span>
                  <span>{new Date(script.createdAt).toLocaleDateString()}</span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-card border-border p-12 hud-border text-center">
            <FileText className="w-12 h-12 mx-auto mb-4 neon-cyan opacity-50" />
            <p className="text-muted-foreground mb-4">No scripts yet</p>
            <p className="text-sm text-muted-foreground">Generate your first script with Claude AI or create one manually</p>
          </Card>
        )}
      </div>
    </div>
  );
}
