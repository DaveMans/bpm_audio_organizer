/**
 * BPM Audio Organizer - Main Server
 *
 * Express.js server that provides API endpoints for:
 * - Processing audio files
 * - Getting folder statistics
 * - Retrieving genre configuration
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  processFile,
  processFiles,
  filterAudioFiles,
  getFolderStats,
  isSupportedAudioFile
} from './fileOrganizer.js';
import { getAllGenres } from './genreClassifier.js';
import config from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// Store for active processing sessions
const activeSessions = new Map();

/**
 * GET /api/config
 * Returns configuration and genre ranges
 */
app.get('/api/config', (req, res) => {
  res.json({
    genres: getAllGenres(),
    supportedFormats: config.supportedFormats,
    defaultOperation: config.defaultOperation
  });
});

/**
 * POST /api/analyze
 * Analyze files and return BPM/genre without moving them
 *
 * Body: {
 *   files: [{ name: string, path: string }]
 * }
 */
app.post('/api/analyze', async (req, res) => {
  try {
    const { files } = req.body;

    if (!files || !Array.isArray(files)) {
      return res.status(400).json({ error: 'Files array required' });
    }

    const results = [];

    for (const file of files) {
      if (!isSupportedAudioFile(file.name)) {
        results.push({
          fileName: file.name,
          success: false,
          error: 'Unsupported file format'
        });
        continue;
      }

      const { detectBPM } = await import('./bpmDetector.js');
      const { classifyGenre } = await import('./genreClassifier.js');

      const { bpm, confidence } = await detectBPM(file.path);
      const genre = classifyGenre(bpm, confidence);

      results.push({
        fileName: file.name,
        success: true,
        bpm: bpm ? Math.round(bpm) : null,
        confidence: Math.round(confidence * 100),
        genre
      });
    }

    res.json({ results });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/organize
 * Organize files into genre folders
 *
 * Body: {
 *   files: [{ name: string, path: string }],
 *   baseFolder: string,
 *   operation: 'copy' | 'move'
 * }
 */
app.post('/api/organize', async (req, res) => {
  try {
    const { files, baseFolder, operation = 'copy' } = req.body;

    if (!files || !Array.isArray(files)) {
      return res.status(400).json({ error: 'Files array required' });
    }

    if (!baseFolder) {
      return res.status(400).json({ error: 'Base folder required' });
    }

    // Extract file paths
    const filePaths = files.map(f => f.path);

    // Filter to only audio files
    const audioFiles = filterAudioFiles(filePaths);

    if (audioFiles.length === 0) {
      return res.status(400).json({ error: 'No supported audio files found' });
    }

    // Create session ID
    const sessionId = `session_${Date.now()}`;

    // Start processing in background
    processFilesInBackground(sessionId, audioFiles, baseFolder, operation);

    res.json({
      sessionId,
      totalFiles: audioFiles.length,
      message: 'Processing started'
    });

  } catch (error) {
    console.error('Organization error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/organize/:sessionId
 * Get status of an organization session
 */
app.get('/api/organize/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = activeSessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  res.json(session);
});

/**
 * POST /api/stats
 * Get folder statistics
 *
 * Body: { folderPath: string }
 */
app.post('/api/stats', async (req, res) => {
  try {
    const { folderPath } = req.body;

    if (!folderPath) {
      return res.status(400).json({ error: 'Folder path required' });
    }

    const stats = await getFolderStats(folderPath);
    res.json(stats);

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Process files in background and update session
 */
async function processFilesInBackground(sessionId, filePaths, baseFolder, operation) {
  const session = {
    id: sessionId,
    status: 'processing',
    totalFiles: filePaths.length,
    processedFiles: 0,
    results: [],
    startTime: Date.now(),
    endTime: null
  };

  activeSessions.set(sessionId, session);

  try {
    const results = await processFiles(
      filePaths,
      baseFolder,
      operation,
      (progress) => {
        session.processedFiles = progress.current;
        session.results.push(progress.result);
      }
    );

    session.status = 'completed';
    session.endTime = Date.now();

  } catch (error) {
    console.error('Background processing error:', error);
    session.status = 'error';
    session.error = error.message;
    session.endTime = Date.now();
  }
}

// Cleanup old sessions (older than 1 hour)
setInterval(() => {
  const oneHourAgo = Date.now() - 3600000;

  for (const [sessionId, session] of activeSessions.entries()) {
    if (session.endTime && session.endTime < oneHourAgo) {
      activeSessions.delete(sessionId);
      console.log(`Cleaned up old session: ${sessionId}`);
    }
  }
}, 600000); // Every 10 minutes

// Start server
app.listen(config.port, () => {
  console.log('');
  console.log('╔════════════════════════════════════════╗');
  console.log('║   BPM Audio Organizer Server Started  ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  console.log(`🎵 Server running on http://localhost:${config.port}`);
  console.log(`📁 Supported formats: ${config.supportedFormats.join(', ')}`);
  console.log(`⚙️  Default operation: ${config.defaultOperation}`);
  console.log('');
  console.log('Press Ctrl+C to stop');
  console.log('');
});

export default app;
