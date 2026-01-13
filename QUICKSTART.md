# Quick Start Guide

Get up and running with BPM Audio Organizer in 5 minutes.

## Prerequisites Check

Before starting, ensure you have these installed:

```bash
# Check Node.js (need v16+)
node --version

# Check FFmpeg
ffmpeg -version
```

If either is missing:
- **Node.js**: Download from [nodejs.org](https://nodejs.org/)
- **FFmpeg**:
  - macOS: `brew install ffmpeg`
  - Ubuntu: `sudo apt-get install ffmpeg`
  - Windows: Download from [ffmpeg.org](https://ffmpeg.org/download.html)

## Installation

```bash
# Navigate to project folder
cd bpm-organizer

# Install dependencies (one-time setup)
npm install
```

## Usage - Web Interface

### 1. Start the Server

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║   BPM Audio Organizer Server Started  ║
╚════════════════════════════════════════╝

🎵 Server running on http://localhost:3000
```

### 2. Open Browser

Navigate to: `http://localhost:3000`

### 3. Select Music Folder

1. Click **"Select Folder"**
2. Choose a folder containing audio files (MP3, WAV, FLAC, etc.)
3. You'll see: "Audio files found: X"

### 4. Choose Operation

- **Copy** (recommended): Keeps original files, creates organized copies
- **Move**: Reorganizes files in place (careful!)

### 5. Process

Click **"Analyze & Organize Files"** and wait for processing to complete.

### 6. View Results

See BPM, confidence, genre, and status for each file.

## Usage - Command Line

For direct command-line usage without the web interface:

```bash
# Copy files to genre folders
node server/cli.js /path/to/music

# Move files (careful!)
node server/cli.js /path/to/music --move

# Verbose output
node server/cli.js /path/to/music --verbose
```

## Expected Output

Before:
```
/Music/Unsorted/
├── track1.mp3
├── track2.wav
└── track3.flac
```

After processing:
```
/Music/Unsorted/
├── House/
│   └── track1.mp3  (120 BPM)
├── Techno/
│   └── track2.wav  (135 BPM)
├── Trance/
│   └── track3.flac (140 BPM)
└── Unknown_BPM/
    └── (low confidence files)
```

## Genre Classification Reference

| BPM Range | Genre |
|-----------|-------|
| 60-90 | Downtempo / Chillout |
| 90-110 | Hip-Hop / Lo-Fi |
| 110-125 | House |
| 125-130 | Tech House |
| 130-138 | Techno |
| 138-145 | Trance |
| 145-155 | Hard Trance |
| 155+ | Hardcore / Gabber |

## Common Issues

### "ffmpeg: command not found"
**Solution**: Install FFmpeg (see Prerequisites above)

### "No audio files found"
**Solution**: Check that your folder contains MP3, WAV, FLAC, M4A, AAC, or OGG files

### "Permission denied"
**Solution**: Ensure the app has read/write permissions for the target folder

### Many files in "Unknown_BPM"
**Reasons**:
- Low quality audio
- Complex rhythms (breakbeat, experimental)
- Ambient music without clear beats
- Unusual time signatures

**Solution**: Check these files manually and move them to appropriate genre folders

## Performance Expectations

Processing time per file:
- **MP3 (5 MB)**: 2-4 seconds
- **WAV (40 MB)**: 3-6 seconds
- **FLAC (25 MB)**: 3-5 seconds

For 100 files: Expect 5-10 minutes total

## Tips for Best Results

1. **Use high-quality audio files** for better BPM detection
2. **Start with Copy mode** until you trust the classification
3. **Review Unknown_BPM folder** for files that need manual classification
4. **Check edge cases** (files at genre boundaries like 125 BPM)
5. **Customize genre ranges** in `server/config.js` if needed

## Customization

Edit `server/config.js` to customize:

```javascript
// Add your own genre ranges
export const genreRanges = [
  { min: 60, max: 90, name: 'Downtempo_Chillout' },
  { min: 165, max: 180, name: 'Drum_and_Bass' }, // Add new
  // ... more genres
];

// Adjust settings
export const config = {
  port: 3000,                // Change server port
  bpmTimeout: 30000,         // Increase for large files
  confidenceThreshold: 0.5,  // Lower = more permissive
};
```

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Learn about [BPM detection limitations](README.md#limitations-of-bpm-detection)
- Understand the [API endpoints](README.md#api-endpoints)
- Customize [genre classifications](README.md#configuration)

## Need Help?

1. Check [README.md](README.md) for detailed documentation
2. Review the Troubleshooting section
3. Check that FFmpeg is installed correctly
4. Ensure you have proper file permissions

---

Enjoy organizing your music collection! 🎵
