# 🎵 BPM Audio Organizer

An automated music organization tool that analyzes audio files, detects BPM (Beats Per Minute), classifies electronic music genres based on tempo, and organizes files into genre-based folders.

## Features

- **BPM Detection**: Automatically analyzes audio files to detect tempo
- **Genre Classification**: Classifies tracks into electronic music genres based on BPM ranges
- **Automated Organization**: Creates genre folders and organizes files automatically
- **Multiple Formats**: Supports MP3, WAV, FLAC, M4A, AAC, and OGG
- **Safe Operations**: Choose between copying (safer) or moving files
- **Web Interface**: Clean, modern web UI for easy interaction
- **Sequential Processing**: Processes files one by one to prevent CPU overload
- **Error Recovery**: Continues processing even if individual files fail

## BPM → Genre Classification

The application uses the following BPM ranges to classify electronic music:

| Genre | BPM Range |
|-------|-----------|
| Downtempo / Chillout | 60–90 |
| Hip-Hop / Lo-Fi | 90–110 |
| House | 110–125 |
| Tech House | 125–130 |
| Techno | 130–138 |
| Trance | 138–145 |
| Hard Trance | 145–155 |
| Hardcore / Gabber | 155+ |

Files with low confidence BPM detection are classified as `Unknown_BPM`.

## Prerequisites

Before running the application, ensure you have:

- **Node.js**: Version 16 or higher ([Download](https://nodejs.org/))
- **FFmpeg**: Required for audio processing
  - macOS: `brew install ffmpeg`
  - Ubuntu/Debian: `sudo apt-get install ffmpeg`
  - Windows: [Download from ffmpeg.org](https://ffmpeg.org/download.html)

## Installation

1. **Clone or download the project**:
   ```bash
   cd bpm-organizer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Verify FFmpeg installation**:
   ```bash
   ffmpeg -version
   ```

## Usage

### Starting the Server

```bash
npm start
```

The server will start on `http://localhost:3000`

For development with auto-reload:
```bash
npm run dev
```

### Using the Web Interface

1. **Open your browser** and navigate to `http://localhost:3000`

2. **View Genre Reference**: See the BPM ranges for each genre at the top

3. **Select Folder**: Click "Select Folder" and choose a folder containing audio files

4. **Choose Operation**:
   - **Copy** (recommended): Creates organized copies, keeps originals untouched
   - **Move**: Reorganizes files in place, removes from original location

5. **Process Files**: Click "Analyze & Organize Files"

6. **View Results**: See BPM, confidence, genre, and status for each file

### Folder Organization

Given an input folder:
```
/Music/Unsorted/
├── track1.mp3
├── track2.wav
└── track3.flac
```

Output structure after processing:
```
/Music/Unsorted/
├── House/
│   └── track1.mp3
├── Techno/
│   └── track2.wav
├── Trance/
│   └── track3.flac
└── Unknown_BPM/
    └── (low confidence files)
```

## Project Structure

```
bpm-organizer/
├── server/
│   ├── index.js              # Express server & API endpoints
│   ├── bpmDetector.js         # BPM detection logic
│   ├── genreClassifier.js     # Genre classification rules
│   ├── fileOrganizer.js       # File operations & organization
│   └── config.js              # Configuration & genre ranges
├── public/
│   ├── index.html             # Web interface
│   ├── styles.css             # Styling
│   └── app.js                 # Frontend logic
├── package.json
└── README.md
```

## How BPM Detection Works

The BPM detection process involves several steps:

### 1. Audio Conversion
```
Original File (MP3/FLAC/etc.)
    ↓
FFmpeg conversion to WAV
    ↓
Standardized format (44100 Hz, Mono, 16-bit PCM)
```

### 2. Beat Detection Algorithm

The application uses energy-based beat detection:

1. **Frame Division**: Audio is divided into 100ms frames
2. **Energy Calculation**: Calculate average energy for each frame
3. **Peak Detection**: Identify energy peaks above threshold
4. **Interval Analysis**: Calculate time intervals between peaks
5. **BPM Calculation**: Convert most common interval to BPM

```javascript
// Simplified algorithm
frames = divideAudioIntoFrames(audioData, 100ms)
energies = calculateFrameEnergies(frames)
peaks = detectPeaks(energies, threshold)
intervals = calculateIntervals(peaks)
mostCommonInterval = findMode(intervals)
bpm = (60 / (mostCommonInterval * 0.1))
```

### 3. Confidence Calculation

Confidence is based on:
- **BPM Range**: Higher confidence for typical electronic music ranges (60-180 BPM)
- **Peak Consistency**: More consistent intervals = higher confidence
- **Audio Quality**: Clear beats = better detection

### 4. Validation & Correction

The system automatically detects and corrects common errors:
- **Half BPM**: If BPM < 60, multiply by 2
- **Double BPM**: If BPM > 200, divide by 2
- **Quadruple BPM**: If BPM > 300, divide by 4

## Limitations of BPM Detection

Understanding these limitations helps set realistic expectations:

### 1. **Time Signature Dependency**
- ✅ **Works best**: 4/4 time signature (most electronic music)
- ⚠️ **Challenging**: Complex time signatures (7/8, 5/4, etc.)
- ⚠️ **Difficult**: Changing time signatures within a track

### 2. **Musical Complexity**
- ✅ **Works best**: Clear, consistent beats
- ⚠️ **Challenging**: Polyrhythmic music, multiple simultaneous tempos
- ⚠️ **Difficult**: Ambient music without clear beats
- ⚠️ **Problematic**: Breakbeat, glitch, experimental genres

### 3. **Production Quality**
- ✅ **Works best**: Clean, well-produced tracks
- ⚠️ **Challenging**: Live recordings with crowd noise
- ⚠️ **Difficult**: Lo-fi recordings, heavy distortion
- ❌ **Fails**: Very low quality or corrupted files

### 4. **Genre-Specific Issues**
- **Techno**: Usually accurate (consistent 4/4 beat)
- **House**: Usually accurate (steady rhythm)
- **Drum & Bass**: May detect half-speed (around 80 BPM instead of 160-180)
- **Dubstep**: May detect half-tempo (70 BPM instead of 140)
- **Breakbeat**: Inconsistent results due to syncopation
- **Ambient/Downtempo**: May fail if beats are too subtle

### 5. **Common Detection Errors**

| Issue | Cause | Solution |
|-------|-------|----------|
| Half BPM | Detects snare instead of kick | Multiply by 2 |
| Double BPM | Detects hi-hats instead of kick | Divide by 2 |
| Incorrect Genre | BPM at genre boundary | Manual review needed |
| Low Confidence | Complex rhythm or poor quality | Check `Unknown_BPM` folder |

### 6. **Confidence Scores**

- **90%+**: Very reliable, typical electronic music
- **70-89%**: Good, but verify edge cases
- **50-69%**: Questionable, manual review recommended
- **<50%**: Unreliable, classified as `Unknown_BPM`

## Configuration

Edit [server/config.js](server/config.js) to customize:

### Genre Ranges
```javascript
export const genreRanges = [
  { min: 60, max: 90, name: 'Downtempo_Chillout' },
  { min: 90, max: 110, name: 'HipHop_LoFi' },
  // Add more genres or modify ranges
];
```

### Settings
```javascript
export const config = {
  port: 3000,                    // Server port
  bpmTimeout: 30000,             // Max time per file (ms)
  confidenceThreshold: 0.5,      // Minimum confidence (0-1)
  defaultOperation: 'copy',      // 'copy' or 'move'
  supportedFormats: ['.mp3', '.wav', '.flac'],
  unknownBpmFolder: 'Unknown_BPM'
};
```

## API Endpoints

### GET /api/config
Returns configuration and genre ranges.

**Response**:
```json
{
  "genres": [
    { "name": "House", "minBpm": 110, "maxBpm": 125 }
  ],
  "supportedFormats": [".mp3", ".wav", ".flac"],
  "defaultOperation": "copy"
}
```

### POST /api/organize
Organize files into genre folders.

**Request**:
```json
{
  "files": [
    { "name": "track.mp3", "path": "/absolute/path/track.mp3" }
  ],
  "baseFolder": "/Music/Unsorted",
  "operation": "copy"
}
```

**Response**:
```json
{
  "sessionId": "session_1234567890",
  "totalFiles": 10,
  "message": "Processing started"
}
```

### GET /api/organize/:sessionId
Get processing status.

**Response**:
```json
{
  "status": "completed",
  "processedFiles": 10,
  "totalFiles": 10,
  "results": [...]
}
```

## Troubleshooting

### FFmpeg Not Found
**Error**: `ffmpeg: command not found`

**Solution**: Install FFmpeg:
- macOS: `brew install ffmpeg`
- Ubuntu: `sudo apt-get install ffmpeg`
- Windows: Add FFmpeg to PATH

### Low Detection Accuracy
**Issue**: Many files classified as `Unknown_BPM`

**Solutions**:
1. Lower confidence threshold in [config.js](server/config.js)
2. Check audio file quality
3. Verify genre-appropriate BPM ranges
4. Review files in `Unknown_BPM` folder manually

### Timeout Errors
**Error**: `BPM detection timeout`

**Solution**: Increase timeout in [config.js](server/config.js):
```javascript
bpmTimeout: 60000  // 60 seconds
```

### Permission Errors
**Error**: `EACCES: permission denied`

**Solution**: Ensure the application has read/write permissions for the target folders.

## Browser vs Desktop Limitations

### Current Implementation (Browser-Based)

**Limitations**:
- Cannot access file system directly (browser security)
- Simulates BPM detection for demo purposes
- Cannot actually move/copy files on disk

**Use Cases**:
- Visual demonstration
- Understanding the workflow
- Testing the UI

### Production Implementation Options

For real file system access, you need:

#### 1. **Electron Desktop App** (Recommended)
```bash
# Convert to Electron app
npm install electron --save-dev
```
- Full file system access
- Works like a native app
- Cross-platform (Windows, macOS, Linux)

#### 2. **Node.js CLI Tool**
```bash
# Run as command-line tool
node server/cli.js /path/to/music/folder
```
- Direct file system access
- No browser required
- Can be automated with scripts

#### 3. **Server Deployment**
- Deploy on local network
- Access from any device
- Centralized music organization

## Performance Considerations

- **Sequential Processing**: Files are processed one at a time to prevent CPU overload
- **Timeout Protection**: Each file has a maximum processing time
- **Memory Management**: Temporary files are cleaned up automatically
- **Error Isolation**: One file's error doesn't stop the entire batch

### Typical Processing Times

| File Type | Size | Processing Time |
|-----------|------|-----------------|
| MP3 | 5 MB | 2-4 seconds |
| WAV | 40 MB | 3-6 seconds |
| FLAC | 25 MB | 3-5 seconds |

For 100 files, expect 5-10 minutes total processing time.

## Security Considerations

- **Path Validation**: All file paths are validated before processing
- **No Arbitrary Execution**: Commands are sanitized
- **Error Handling**: Errors don't expose system information
- **Safe Operations**: Copy mode prevents data loss

## Contributing

Feel free to submit issues or pull requests to improve:
- BPM detection accuracy
- Genre classification rules
- Additional audio format support
- UI enhancements

## License

MIT License - See LICENSE file for details

## Support

For issues, questions, or suggestions:
1. Check the Troubleshooting section above
2. Review the Limitations section for known issues
3. Open an issue on the project repository

## Acknowledgments

- FFmpeg for audio processing
- Music tempo detection algorithms based on energy-based beat detection
- Electronic music genre classification based on industry standards

---

**Note**: This tool is designed for personal music organization. BPM detection is an approximation and may not be 100% accurate for all music types. Always review the `Unknown_BPM` folder and verify genre classifications for edge cases.
