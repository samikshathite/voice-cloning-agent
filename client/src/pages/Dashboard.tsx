import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Mic, FileText, Zap, Bell } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { user, isAuthenticated, logout } = useAuth();
  const voiceProfilesQuery = trpc.voiceProfiles.list.useQuery(undefined, { enabled: isAuthenticated });
  const scriptsQuery = trpc.scripts.list.useQuery(undefined, { enabled: isAuthenticated });
  const ttsJobsQuery = trpc.ttsJobs.list.useQuery(undefined, { enabled: isAuthenticated });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="heading-xl mb-4">VOICE CLONING STUDIO</h1>
          <p className="neon-cyan mb-8 text-lg">Enter the cyberpunk realm of AI voice synthesis</p>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/80">
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const voiceCount = voiceProfilesQuery.data?.length || 0;
  const scriptCount = scriptsQuery.data?.length || 0;
  const jobCount = ttsJobsQuery.data?.length || 0;
  const pendingJobs = ttsJobsQuery.data?.filter(j => j.status === 'pending').length || 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 w-64 h-screen bg-card border-r border-border p-6 flex flex-col">
        <h1 className="heading-lg mb-8 neon-pink">VOICE STUDIO</h1>
        
        <nav className="flex-1 space-y-4">
          <Link href="/">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <Zap className="w-5 h-5 neon-cyan" />
              <span>Dashboard</span>
            </a>
          </Link>
          
          <Link href="/voice-profiles">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <Mic className="w-5 h-5 neon-cyan" />
              <span>Voice Profiles</span>
            </a>
          </Link>
          
          <Link href="/script-generator">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <FileText className="w-5 h-5 neon-cyan" />
              <span>Script Generator</span>
            </a>
          </Link>
          
          <Link href="/tts-jobs">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <Zap className="w-5 h-5 neon-cyan" />
              <span>TTS Jobs</span>
              {pendingJobs > 0 && (
                <span className="ml-auto bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded">
                  {pendingJobs}
                </span>
              )}
            </a>
          </Link>
          
          <Link href="/transcriptions">
            <a className="flex items-center gap-3 px-4 py-2 rounded hover:bg-accent/20 transition hud-border">
              <Bell className="w-5 h-5 neon-cyan" />
              <span>Transcriptions</span>
            </a>
          </Link>
        </nav>

        <div className="border-t border-border pt-4 space-y-2">
          <div className="text-sm text-muted-foreground">
            <p className="font-semibold">{user?.name || 'User'}</p>
            <p className="text-xs">{user?.email}</p>
          </div>
          <Button 
            onClick={() => logout()} 
            variant="outline" 
            className="w-full text-sm"
          >
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        <div className="mb-8">
          <h2 className="heading-xl mb-2">DASHBOARD</h2>
          <p className="text-muted-foreground">System Status & Quick Stats</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card border-border p-6 hud-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">VOICE PROFILES</p>
                <p className="heading-lg neon-pink">{voiceCount}</p>
              </div>
              <Mic className="w-8 h-8 neon-cyan opacity-50" />
            </div>
          </Card>

          <Card className="bg-card border-border p-6 hud-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">SCRIPTS</p>
                <p className="heading-lg neon-pink">{scriptCount}</p>
              </div>
              <FileText className="w-8 h-8 neon-cyan opacity-50" />
            </div>
          </Card>

          <Card className="bg-card border-border p-6 hud-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">TTS JOBS</p>
                <p className="heading-lg neon-pink">{jobCount}</p>
              </div>
              <Zap className="w-8 h-8 neon-cyan opacity-50" />
            </div>
          </Card>

          <Card className="bg-card border-border p-6 hud-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">PENDING</p>
                <p className="heading-lg neon-pink">{pendingJobs}</p>
              </div>
              <Bell className="w-8 h-8 neon-cyan opacity-50" />
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="bg-card border-border p-6 hud-border">
          <h3 className="heading-md mb-4">QUICK ACTIONS</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/voice-profiles">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/80">
                Create Voice Profile
              </Button>
            </Link>
            <Link href="/script-generator">
              <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/80">
                Generate Script
              </Button>
            </Link>
          </div>
        </Card>

        {/* Recent Activity */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-card border-border p-6 hud-border">
            <h3 className="heading-md mb-4">RECENT SCRIPTS</h3>
            {scriptsQuery.isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin neon-cyan" />
              </div>
            ) : scriptsQuery.data && scriptsQuery.data.length > 0 ? (
              <div className="space-y-2">
                {scriptsQuery.data.slice(0, 5).map(script => (
                  <div key={script.id} className="text-sm p-2 border-l-2 border-primary pl-3">
                    <p className="font-semibold neon-pink">{script.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(script.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No scripts yet</p>
            )}
          </Card>

          <Card className="bg-card border-border p-6 hud-border">
            <h3 className="heading-md mb-4">JOB STATUS</h3>
            {ttsJobsQuery.isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin neon-cyan" />
              </div>
            ) : ttsJobsQuery.data && ttsJobsQuery.data.length > 0 ? (
              <div className="space-y-2">
                {ttsJobsQuery.data.slice(0, 5).map(job => (
                  <div key={job.id} className="text-sm p-2 border-l-2 border-accent pl-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Job #{job.id}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        job.status === 'done' ? 'bg-green-500/20 text-green-400' :
                        job.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                        job.status === 'processing' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {job.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No jobs yet</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
