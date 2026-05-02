# Voice Cloning Agent - Deployment & Setup Guide

This guide covers deploying the Voice Cloning Agent locally and integrating it with TTS backends.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [TTS Backend Setup](#tts-backend-setup)
4. [Database Configuration](#database-configuration)
5. [Production Deployment](#production-deployment)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### System Requirements
- **OS**: Linux, macOS, or Windows (WSL2)
- **Node.js**: v22.0.0 or higher
- **pnpm**: v10.0.0 or higher
- **MySQL/TiDB**: v5.7 or higher
- **Python**: v3.8+ (for TTS backends)
- **RAM**: Minimum 8GB (16GB recommended for TTS)
- **Disk Space**: 20GB+ (for models and audio files)

### Required Services
- MySQL/TiDB database server
- S3-compatible storage (AWS S3, MinIO, or similar)
- Optional: Docker (for containerized deployment)

---

## Local Development Setup

### 1. Clone and Install

```bash
cd /home/ubuntu/voice-cloning-agent
pnpm install
```

### 2. Environment Configuration

The following environment variables are automatically injected by Manus:
```
DATABASE_URL=mysql://user:pass@localhost:3306/dbname
JWT_SECRET=your-secret-key
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
BUILT_IN_FORGE_API_URL=https://api.manus.im
```

For local development, create a `.env.local` file:
```bash
DATABASE_URL=mysql://root:password@localhost:3306/voice_cloning
JWT_SECRET=dev-secret-key-change-in-production
```

### 3. Database Setup

**Apply migrations:**
```bash
# Generate migration from schema
pnpm drizzle-kit generate

# Execute migration in Management UI or via MySQL client
mysql -u root -p voice_cloning < drizzle/0001_slow_juggernaut.sql
```

### 4. Start Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

---

## TTS Backend Setup

### Option 1: GPT-SoVITS (Recommended)

**Installation:**
```bash
# Clone repository
git clone https://github.com/RVC-Boss/GPT-SoVITS.git
cd GPT-SoVITS

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Download models (this may take a while)
python3 tools/download_models.py
```

**Start API Server:**
```bash
python3 api.py --port 5000 --host 0.0.0.0
```

The API will be available at `http://localhost:5000`

**Configuration in Voice Cloning Agent:**
1. Go to Voice Profiles
2. Create a new profile with reference audio (10-30 seconds)
3. Set TTS Backend URL: `http://localhost:5000`
4. Select Backend: "GPT-SoVITS"
5. Adjust temperature (0.0-1.0) and speed (0.5-2.0x)

### Option 2: Fish Speech

**Installation:**
```bash
# Clone repository
git clone https://github.com/fishaudio/fish-speech.git
cd fish-speech

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Download models
python3 tools/download_models.py
```

**Start API Server:**
```bash
python3 -m fish_speech.server --port 5000
```

The API will be available at `http://localhost:5000`

**Configuration in Voice Cloning Agent:**
1. Go to Voice Profiles
2. Create a new profile with reference audio (10-30 seconds)
3. Set TTS Backend URL: `http://localhost:5000`
4. Select Backend: "Fish Speech"
5. Adjust parameters as needed

---

## Database Configuration

### MySQL Setup

**Create database:**
```bash
mysql -u root -p
```

```sql
CREATE DATABASE voice_cloning CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'voice_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON voice_cloning.* TO 'voice_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Apply schema:**
```bash
mysql -u voice_user -p voice_cloning < drizzle/0001_slow_juggernaut.sql
```

### TiDB Setup (Cloud Alternative)

TiDB is a MySQL-compatible distributed database. Use the same connection string format:
```
DATABASE_URL=mysql://user:password@tidb-host:4000/dbname?sslMode=require
```

---

## Production Deployment

### Docker Deployment

**Build Docker image:**
```bash
docker build -t voice-cloning-agent:latest .
```

**Run container:**
```bash
docker run -d \
  --name voice-cloning-agent \
  -p 3000:3000 \
  -e DATABASE_URL="mysql://user:pass@db:3306/voice_cloning" \
  -e JWT_SECRET="production-secret-key" \
  -e BUILT_IN_FORGE_API_KEY="your-api-key" \
  voice-cloning-agent:latest
```

### Systemd Service (Linux)

**Create service file** `/etc/systemd/system/voice-cloning.service`:
```ini
[Unit]
Description=Voice Cloning Agent
After=network.target

[Service]
Type=simple
User=voice-cloning
WorkingDirectory=/opt/voice-cloning-agent
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
RestartSec=10
Environment="NODE_ENV=production"
Environment="DATABASE_URL=mysql://user:pass@localhost:3306/voice_cloning"

[Install]
WantedBy=multi-user.target
```

**Enable and start:**
```bash
sudo systemctl daemon-reload
sudo systemctl enable voice-cloning
sudo systemctl start voice-cloning
```

### Nginx Reverse Proxy

**Configuration** `/etc/nginx/sites-available/voice-cloning`:
```nginx
server {
    listen 80;
    server_name voice-cloning.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Enable site:**
```bash
sudo ln -s /etc/nginx/sites-available/voice-cloning /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### SSL/TLS (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d voice-cloning.example.com
```

---

## Troubleshooting

### Database Connection Issues

**Error**: `ER_ACCESS_DENIED_FOR_USER`
```bash
# Verify credentials
mysql -u voice_user -p voice_cloning

# Reset password if needed
mysql -u root -p
ALTER USER 'voice_user'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;
```

### TTS Backend Not Responding

**Check if backend is running:**
```bash
curl http://localhost:5000/api/health
```

**Common issues:**
- Port already in use: Change port in backend config
- Firewall blocking: Open port 5000 in firewall rules
- Out of memory: Increase system RAM or reduce model size

### Audio Upload Fails

**Check file size:**
- Maximum: 50MB
- Recommended: < 10MB

**Check audio duration:**
- Minimum: 10 seconds
- Maximum: 30 seconds

**Verify S3 credentials:**
```bash
# Test S3 connection
aws s3 ls s3://your-bucket/
```

### TTS Job Stuck in "Processing"

**Check job processor logs:**
```bash
tail -f .manus-logs/devserver.log | grep "TTS"
```

**Restart processor:**
```bash
# Restart dev server
pnpm dev
```

### High CPU/Memory Usage

**Optimize TTS backend:**
- Reduce batch size
- Use smaller models
- Enable GPU acceleration if available

**Monitor resources:**
```bash
# Linux
top -p $(pgrep -f "python3.*api.py")

# macOS
top -pid $(pgrep -f "python3.*api.py")
```

---

## Performance Optimization

### Database Optimization

**Add indexes:**
```sql
CREATE INDEX idx_user_voice_profiles ON voiceProfiles(userId);
CREATE INDEX idx_user_scripts ON scripts(userId);
CREATE INDEX idx_user_tts_jobs ON ttsJobs(userId, status);
```

### Caching Strategy

- Cache voice profiles in memory (5 minute TTL)
- Cache scripts after LLM generation
- Cache transcription results

### TTS Backend Optimization

**GPU Acceleration:**
```bash
# For GPT-SoVITS with CUDA
python3 api.py --port 5000 --device cuda

# For Fish Speech with GPU
python3 -m fish_speech.server --port 5000 --device cuda
```

**Model Quantization:**
- Use INT8 quantization to reduce model size
- Trade-off: Slight quality loss for faster inference

---

## Monitoring & Logging

### Application Logs

```bash
# Dev server logs
tail -f .manus-logs/devserver.log

# Browser console logs
tail -f .manus-logs/browserConsole.log

# Network requests
tail -f .manus-logs/networkRequests.log
```

### Health Check Endpoint

```bash
curl http://localhost:3000/api/health
```

### Metrics to Monitor

- TTS job completion rate
- Average synthesis time
- Database query performance
- Memory usage
- Error rate

---

## Security Considerations

### Environment Variables

- Never commit `.env` files to version control
- Use strong JWT_SECRET (minimum 32 characters)
- Rotate API keys regularly

### Database Security

- Use SSL/TLS for database connections
- Implement IP whitelisting
- Regular backups

### API Security

- Enable CORS restrictions
- Implement rate limiting
- Use HTTPS in production
- Validate all user inputs

### File Upload Security

- Validate file types (audio only)
- Scan for malware
- Limit file size
- Store files outside web root

---

## Backup & Recovery

### Database Backup

```bash
# Daily backup
mysqldump -u voice_user -p voice_cloning > backup_$(date +%Y%m%d).sql

# Restore from backup
mysql -u voice_user -p voice_cloning < backup_20260502.sql
```

### S3 Backup

```bash
# Sync S3 bucket to local
aws s3 sync s3://voice-cloning-bucket/ ./backups/
```

---

## Support & Resources

- **GitHub Issues**: https://github.com/RVC-Boss/GPT-SoVITS/issues
- **Documentation**: See README.md
- **API Docs**: Available at `/api/docs`
- **Community**: Discord/Forums (if available)

---

**Last Updated**: May 2, 2026
**Version**: 1.0.0
