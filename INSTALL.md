# Installation Guide

Complete installation instructions for BPM Audio Organizer.

## System Requirements

- **Node.js**: Version 16.x or higher
- **npm**: Version 7.x or higher (comes with Node.js)
- **FFmpeg**: Latest stable version
- **Operating System**: macOS, Linux, or Windows
- **RAM**: Minimum 2 GB
- **Storage**: 100 MB for application + space for audio files

## Step-by-Step Installation

### 1. Install Node.js

#### macOS
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
# https://nodejs.org/
```

#### Ubuntu/Debian Linux
```bash
# Using apt
sudo apt update
sudo apt install nodejs npm
```

#### Windows
Download installer from [nodejs.org](https://nodejs.org/)

Verify installation:
```bash
node --version  # Should show v16.x or higher
npm --version   # Should show v7.x or higher
```

### 2. Install FFmpeg

FFmpeg is required for audio processing.

#### macOS
```bash
# Using Homebrew
brew install ffmpeg
```

#### Ubuntu/Debian Linux
```bash
sudo apt update
sudo apt install ffmpeg
```

#### Windows
1. Download from [ffmpeg.org](https://ffmpeg.org/download.html#build-windows)
2. Extract to `C:\ffmpeg`
3. Add to PATH:
   - Open System Properties → Environment Variables
   - Edit PATH variable
   - Add `C:\ffmpeg\bin`

Verify installation:
```bash
ffmpeg -version
```

You should see FFmpeg version information.

### 3. Install Project Dependencies

```bash
# Navigate to project directory
cd /path/to/bpm-organizer

# Install all dependencies
npm install
```

This will install:
- Express.js (web server)
- FFmpeg wrapper
- Audio processing libraries
- All other dependencies

Installation may take 1-2 minutes depending on your internet connection.

### 4. Verify Installation

```bash
# Check if all files are present
ls -la

# You should see:
# - server/ (backend code)
# - public/ (frontend code)
# - package.json
# - README.md
# - etc.
```

### 5. Test Run

```bash
# Start the server
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║   BPM Audio Organizer Server Started  ║
╚════════════════════════════════════════╝

🎵 Server running on http://localhost:3000
📁 Supported formats: .mp3, .wav, .flac, .m4a, .aac, .ogg, .aif, .aiff
⚙️  Default operation: copy

Press Ctrl+C to stop
```

### 6. Access Application

Open your browser and navigate to:
```
http://localhost:3000
```

You should see the BPM Audio Organizer interface.

## Troubleshooting Installation

### "node: command not found"

**Problem**: Node.js is not installed or not in PATH

**Solution**:
1. Install Node.js from [nodejs.org](https://nodejs.org/)
2. Restart your terminal
3. Verify: `node --version`

### "ffmpeg: command not found"

**Problem**: FFmpeg is not installed or not in PATH

**Solution**:

**macOS**:
```bash
brew install ffmpeg
```

**Ubuntu/Debian**:
```bash
sudo apt install ffmpeg
```

**Windows**:
1. Download FFmpeg
2. Add to PATH environment variable
3. Restart terminal

### "npm install" fails

**Problem**: Network issues or permission errors

**Solutions**:

**Network issues**:
```bash
# Clear npm cache
npm cache clean --force

# Try again
npm install
```

**Permission errors (Linux/macOS)**:
```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm
npm install
```

**Permission errors (Windows)**:
- Run terminal as Administrator
- Run `npm install`

### Port 3000 already in use

**Problem**: Another application is using port 3000

**Solution 1** - Stop other application:
```bash
# Find what's using port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill the process or stop the application
```

**Solution 2** - Change port:
Edit `server/config.js`:
```javascript
export const config = {
  port: 3001,  // Change to different port
  // ...
};
```

### Module not found errors

**Problem**: Dependencies not installed properly

**Solution**:
```bash
# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Advanced Installation

### Installing as Global CLI Tool

To use the CLI tool from anywhere:

```bash
# Add to package.json
{
  "bin": {
    "bpm-organizer": "./server/cli.js"
  }
}

# Install globally
npm install -g .

# Now run from anywhere
bpm-organizer /path/to/music
```

### Running as System Service

#### Linux (systemd)

Create `/etc/systemd/system/bpm-organizer.service`:
```ini
[Unit]
Description=BPM Audio Organizer
After=network.target

[Service]
Type=simple
User=youruser
WorkingDirectory=/path/to/bpm-organizer
ExecStart=/usr/bin/node server/index.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable bpm-organizer
sudo systemctl start bpm-organizer
```

#### macOS (launchd)

Create `~/Library/LaunchAgents/com.bpm-organizer.plist`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.bpm-organizer</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/node</string>
        <string>/path/to/bpm-organizer/server/index.js</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
</dict>
</plist>
```

Load:
```bash
launchctl load ~/Library/LaunchAgents/com.bpm-organizer.plist
```

### Docker Installation

Create `Dockerfile`:
```dockerfile
FROM node:16-alpine

# Install FFmpeg
RUN apk add --no-cache ffmpeg

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application files
COPY . .

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
```

Build and run:
```bash
# Build image
docker build -t bpm-organizer .

# Run container
docker run -p 3000:3000 -v /path/to/music:/music bpm-organizer
```

## Post-Installation

### Configuration

Edit `server/config.js` to customize:
- Port number
- BPM timeout
- Confidence threshold
- Genre ranges
- Supported formats

### Testing

Test with a small folder of audio files:
```bash
# Web interface
npm start
# Open http://localhost:3000

# CLI
node server/cli.js /path/to/test/folder
```

### Updates

To update dependencies:
```bash
npm update
```

To update Node.js:
- macOS: `brew upgrade node`
- Ubuntu: `sudo apt upgrade nodejs`
- Windows: Download new installer

To update FFmpeg:
- macOS: `brew upgrade ffmpeg`
- Ubuntu: `sudo apt upgrade ffmpeg`
- Windows: Download new version

## Uninstallation

To remove the application:

```bash
# Remove project folder
rm -rf /path/to/bpm-organizer

# If installed globally
npm uninstall -g bpm-organizer
```

FFmpeg and Node.js can remain installed for other applications.

## Getting Help

If you encounter issues:

1. Check [README.md](README.md) for documentation
2. Review [QUICKSTART.md](QUICKSTART.md) for basic usage
3. Check this troubleshooting section
4. Verify FFmpeg installation: `ffmpeg -version`
5. Verify Node.js installation: `node --version`
6. Check npm installation logs for errors

## Next Steps

After successful installation:
1. Read [QUICKSTART.md](QUICKSTART.md) for basic usage
2. Review [README.md](README.md) for full documentation
3. Test with a small folder of audio files
4. Customize `server/config.js` if needed
5. Start organizing your music collection!

---

Installation complete! Ready to organize your music. 🎵
