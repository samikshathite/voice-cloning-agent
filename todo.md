# Voice Cloning Agent - Project TODO

## Phase 1: Architecture & Database Schema
- [x] Design database schema for voice profiles, scripts, TTS jobs, and audio files
- [x] Define tRPC API contracts for all features
- [x] Plan S3 storage structure for audio files
- [x] Document TTS backend integration points (GPT-SoVITS and Fish Speech)

## Phase 2: Backend API
- [x] Create voice profile table and CRUD operations
- [x] Create script table with LLM generation support
- [x] Create TTS job table with status tracking
- [x] Implement Claude LLM integration for script generation
- [x] Implement Whisper transcription integration
- [x] Build TTS job queue system with status management
- [ ] Create notification system (in-app + email)
- [ ] Write backend unit tests for all procedures

## Phase 3: Frontend UI - Cyberpunk Design
- [x] Set up cyberpunk color palette and typography (neon pink, cyan, black)
- [x] Create DashboardLayout with sidebar navigation
- [x] Build Home/Dashboard landing page
- [x] Create Voice Profile Manager page
- [x] Create Script Generator page
- [x] Create TTS Job Queue and History page
- [ ] Implement audio player component with neon styling
- [x] Add HUD-style UI elements (corner brackets, technical lines)

## Phase 4: TTS Pipeline & Audio Playback
- [ ] Implement TTS backend configuration panel (GPT-SoVITS/Fish Speech URL)
- [ ] Build TTS job submission and polling system
- [ ] Implement audio playback component
- [ ] Add audio download functionality (MP3/WAV)
- [ ] Create job status visualization with real-time updates

## Phase 5: Whisper Transcription & Notifications
- [ ] Implement audio upload and Whisper transcription
- [ ] Build editable script editor from transcription
- [ ] Implement in-app notification system
- [ ] Implement email notification delivery
- [ ] Add notification preferences panel

## Phase 6: Documentation
- [ ] Write setup and installation guide
- [ ] Document TTS backend integration (GPT-SoVITS, Fish Speech)
- [ ] Create API documentation
- [ ] Write deployment guide for local hosting
- [ ] Create user guide for all features

## Phase 7: Final Delivery
- [ ] Run comprehensive testing
- [ ] Create final checkpoint
- [ ] Deliver project to user

## CRITICAL: User Action Required
- [ ] Execute database migration SQL (0001_slow_juggernaut.sql) in Management UI > Database tab
- [ ] Test voice profile creation with audio upload
- [ ] Test script generation with Claude AI
- [ ] Set up local TTS backend (GPT-SoVITS or Fish Speech)
- [ ] Test TTS job submission and audio synthesis
