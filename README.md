# Voice Cloning Agent - AI-Powered YouTube Script & Audio Studio

A futuristic cyberpunk-styled web application for creating YouTube scripts with Claude AI, managing voice profiles, and synthesizing audio using local TTS backends (GPT-SoVITS or Fish Speech).

## 🎨 Features

### Core Functionality
- **Voice Profile Management**: Upload reference audio samples (10-30 seconds) and store cloned voice profiles
- **Claude AI Script Generator**: Generate structured YouTube video scripts from topics
- **Text-to-Speech Pipeline**: Synthesize audio using local TTS backends
- **Audio Transcription**: Convert audio files to text using Whisper AI
- **Job Queue System**: Track TTS synthesis jobs with real-time status updates
- **Audio Playback & Download**: Play and download generated audio directly from the dashboard
- **Notification System**: In-app and email notifications for job completion/failure

### Design
- **Cyberpunk Aesthetic**: Deep black background with neon pink (#E91E63) and electric cyan (#00BCD4)
- **HUD-Style UI**: Technical lines, corner brackets, and neon glow effects
- **Responsive Layout**: Sidebar navigation with collapsible menus
- **Dark Theme**: Optimized for extended use with eye-friendly dark colors

## 🚀 Quick Start

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database
- S3-compatible storage (AWS S3, MinIO, etc.)

### Installation

1. **Clone the project** (already initialized)
   ```bash
   cd /home/ubuntu/voice-cloning-agent
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   - The following are automatically injected:
     - `DATABASE_URL`: MySQL connection string
     - `JWT_SECRET`: Session signing secret
     - `VITE_APP_ID`: OAuth application ID
     - `OAUTH_SERVER_URL`: OAuth backend URL
     - `BUILT_IN_FORGE_API_KEY`: API key for Manus services
     - `BUILT_IN_FORGE_API_URL`: Manus API URL

4. **Apply database migration**
   - Open the Management UI → Database tab
   - Execute the SQL from `drizzle/0001_slow_juggernaut.sql`
   - This creates all required tables

5. **Start the development server**
   ```bash
   pnpm dev
   ```

6. **Access the application**
   - Dashboard: `https://3000-[project-id].manus.computer`
   - Sign in with your Manus account

## 📁 Project Structure

```
voice-cloning-agent/
├── client/                    # React frontend
│   ├── src/
│   │   ├── pages/            # Page components (Dashboard, VoiceProfiles, etc.)
│   │   ├── components/       # Reusable UI components
│   │   ├── lib/              # tRPC client setup
│   │   ├── App.tsx           # Main router
│   │   └── index.css         # Global styles with cyberpunk theme
│   └── public/               # Static assets
├── server/                    # Express backend
│   ├── routers.ts            # tRPC procedure definitions
│   ├── db.ts                 # Database query helpers
│   ├── upload.ts             # File upload endpoint
│   └── _core/                # Framework internals
├── drizzle/                   # Database schema & migrations
│   ├── schema.ts             # Table definitions
│   └── 0001_slow_juggernaut.sql  # Migration SQL
├── storage/                   # S3 storage helpers
└── shared/                    # Shared types & constants
```

## 🔧 API Routes

### Voice Profiles
- `POST /api/trpc/voiceProfiles.create` - Create a new voice profile
- `GET /api/trpc/voiceProfiles.list` - List all voice profiles
- `GET /api/trpc/voiceProfiles.get` - Get a specific profile
- `PATCH /api/trpc/voiceProfiles.update` - Update profile settings
- `DELETE /api/trpc/voiceProfiles.delete` - Delete a profile

### Scripts
- `POST /api/trpc/scripts.create` - Create a manual script
- `POST /api/trpc/scripts.generateWithLLM` - Generate script with Claude
- `GET /api/trpc/scripts.list` - List all scripts
- `GET /api/trpc/scripts.get` - Get a specific script
- `DELETE /api/trpc/scripts.delete` - Delete a script

### TTS Jobs
- `POST /api/trpc/ttsJobs.create` - Submit a TTS synthesis job
- `GET /api/trpc/ttsJobs.list` - List all jobs
- `GET /api/trpc/ttsJobs.get` - Get job details
- `PATCH /api/trpc/ttsJobs.updateStatus` - Update job status
- `DELETE /api/trpc/ttsJobs.delete` - Delete a job

### Transcriptions
- `POST /api/trpc/transcriptions.transcribeAudio` - Transcribe audio file
- `GET /api/trpc/transcriptions.list` - List all transcriptions
- `DELETE /api/trpc/transcriptions.delete` - Delete transcription

### File Upload
- `POST /api/upload/audio` - Upload audio file to S3

## 🎤 TTS Backend Integration

### Supported Backends
1. **GPT-SoVITS** - High-quality voice cloning with speaker embedding
2. **Fish Speech** - Fast, efficient voice synthesis

### Configuration

In Voice Profile settings, specify:
- **TTS Backend URL**: `http://localhost:5000` (or your backend address)
- **Backend Type**: GPT-SoVITS or Fish Speech
- **Temperature**: 0.0-1.0 (controls randomness)
- **Speed**: 0.5-2.0x (playback speed multiplier)

### Example: GPT-SoVITS Setup

```bash
# Clone GPT-SoVITS repository
git clone https://github.com/RVC-Boss/GPT-SoVITS.git
cd GPT-SoVITS

# Install dependencies
pip install -r requirements.txt

# Start the API server
python api.py --port 5000
```

Then in the Voice Cloning Agent:
1. Create a voice profile with reference audio
2. Set TTS Backend URL to `http://localhost:5000`
3. Select "GPT-SoVITS" as backend
4. Submit TTS jobs to synthesize audio

## 📊 Database Schema

### voiceProfiles
- Stores voice cloning profiles with reference audio
- Fields: name, description, audioUrl, audioKey, duration, language, ttsBackend, temperature, speed

### scripts
- Stores YouTube scripts (manual or AI-generated)
- Fields: title, topic, content, duration, language, voiceProfileId, generatedByLLM

### ttsJobs
- Tracks text-to-speech synthesis jobs
- Fields: scriptId, voiceProfileId, status, audioUrl, audioKey, errorMessage, completedAt

### transcriptions
- Stores audio transcriptions
- Fields: sourceAudioUrl, sourceAudioKey, transcribedText, language, confidence

### notifications
- Stores user notifications
- Fields: userId, type, title, message, relatedJobId, read

## 🔐 Authentication

- Uses Manus OAuth for authentication
- Session cookies automatically managed
- Protected procedures require valid user context
- Role-based access control (admin/user)

## 🎨 Styling

### Color Palette
- **Background**: `oklch(0.05 0 0)` - Deep black
- **Primary (Neon Pink)**: `oklch(0.7 0.25 320)` - #E91E63
- **Accent (Electric Cyan)**: `oklch(0.75 0.28 190)` - #00BCD4
- **Text**: `oklch(0.9 0.3 320)` - Bright pink-tinted white

### Typography
- **Headings**: Orbitron (geometric sans-serif)
- **Body**: Space Mono (monospace)
- **Effects**: Neon text-shadow for glow

## 📝 Development Workflow

### Adding a New Feature

1. **Update database schema** in `drizzle/schema.ts`
2. **Generate migration**: `pnpm drizzle-kit generate`
3. **Add query helper** in `server/db.ts`
4. **Create tRPC procedure** in `server/routers.ts`
5. **Build UI component** in `client/src/pages/`
6. **Write tests** in `server/*.test.ts`
7. **Run tests**: `pnpm test`

### Testing

```bash
# Run all tests
pnpm test

# Watch mode
pnpm test --watch

# Coverage
pnpm test --coverage
```

### Building for Production

```bash
# Build frontend and backend
pnpm build

# Start production server
pnpm start
```

## 🚨 Troubleshooting

### Database Connection Issues
- Verify `DATABASE_URL` is correct
- Check MySQL server is running
- Ensure migration SQL has been executed

### TTS Backend Not Responding
- Verify backend URL in voice profile settings
- Check backend server is running on specified port
- Review backend logs for errors

### Audio Upload Fails
- Ensure file is valid audio format (MP3, WAV, OGG)
- Check audio duration is 10-30 seconds
- Verify S3 storage credentials are correct

### Script Generation Fails
- Check Claude API is accessible
- Verify `BUILT_IN_FORGE_API_KEY` is set
- Review server logs for API errors

## 📚 API Documentation

### Creating a Voice Profile

```typescript
const profile = await trpc.voiceProfiles.create.mutate({
  name: "Professional Narrator",
  description: "Deep, authoritative voice",
  referenceAudioUrl: "https://...",
  referenceAudioKey: "audio/user-123/ref.mp3",
  durationSeconds: 15,
  language: "en",
  ttsBackend: "gpt-sovits",
  temperature: 0.7,
  speed: 1.0,
});
```

### Generating a Script with Claude

```typescript
const script = await trpc.scripts.generateWithLLM.mutate({
  title: "Introduction to AI",
  topic: "Explain the basics of artificial intelligence",
  language: "en",
});
```

### Submitting a TTS Job

```typescript
const job = await trpc.ttsJobs.create.mutate({
  scriptId: 1,
  voiceProfileId: 1,
  ttsBackendUrl: "http://localhost:5000",
});
```

## 🤝 Contributing

Contributions are welcome! Please:
1. Create a feature branch
2. Make your changes
3. Write tests for new features
4. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 🔗 Resources

- [GPT-SoVITS GitHub](https://github.com/RVC-Boss/GPT-SoVITS)
- [Fish Speech GitHub](https://github.com/fishaudio/fish-speech)
- [Claude API Docs](https://docs.anthropic.com/claude/reference)
- [Whisper API Docs](https://platform.openai.com/docs/guides/speech-to-text)
- [tRPC Documentation](https://trpc.io)

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review server logs in `.manus-logs/`
3. Submit an issue on GitHub

---

**Built with ❤️ using React, Express, tRPC, and Tailwind CSS**
