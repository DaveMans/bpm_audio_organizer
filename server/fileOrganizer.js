/**
 * File Organizer Module
 *
 * Handles filesystem operations for organizing audio files:
 * - Creates genre-based folder structure
 * - Copies or moves files to appropriate folders
 * - Handles file conflicts (duplicates)
 * - Provides error recovery
 */

import fs from 'fs/promises';
import path from 'path';
import { detectBPM } from './bpmDetector.js';
import { classifyGenre } from './genreClassifier.js';
import config from './config.js';

/**
 * Process a single audio file
 * @param {string} filePath - Absolute path to audio file
 * @param {string} baseFolder - Base folder for organization
 * @param {string} operation - 'copy' or 'move'
 * @returns {Promise<object>} Result object
 */
export async function processFile(filePath, baseFolder, operation = 'copy') {
  const fileName = path.basename(filePath);
  const startTime = Date.now();

  try {
    console.log(`Processing: ${fileName}`);

    // Validate file exists
    await fs.access(filePath);

    // Detect BPM
    const { bpm, confidence } = await detectBPM(filePath);

    // Classify genre
    const genre = classifyGenre(bpm, confidence);

    // Create genre folder
    const genreFolder = path.join(baseFolder, genre);
    await ensureFolderExists(genreFolder);

    // Determine destination path
    const destPath = await getUniqueDestPath(genreFolder, fileName);

    // Copy or move file
    if (operation === 'move') {
      await fs.rename(filePath, destPath);
    } else {
      await fs.copyFile(filePath, destPath);
    }

    const processingTime = Date.now() - startTime;

    return {
      success: true,
      fileName,
      bpm: bpm ? Math.round(bpm) : null,
      confidence: Math.round(confidence * 100),
      genre,
      operation,
      destPath,
      processingTime,
      error: null
    };

  } catch (error) {
    const processingTime = Date.now() - startTime;

    console.error(`Error processing ${fileName}:`, error.message);

    return {
      success: false,
      fileName,
      bpm: null,
      confidence: 0,
      genre: null,
      operation,
      destPath: null,
      processingTime,
      error: error.message
    };
  }
}

/**
 * Process multiple audio files sequentially
 * @param {Array<string>} filePaths - Array of file paths
 * @param {string} baseFolder - Base folder for organization
 * @param {string} operation - 'copy' or 'move'
 * @param {Function} progressCallback - Called after each file
 * @returns {Promise<Array>} Array of result objects
 */
export async function processFiles(filePaths, baseFolder, operation = 'copy', progressCallback = null) {
  const results = [];

  console.log(`Starting batch processing of ${filePaths.length} files`);
  console.log(`Operation: ${operation}`);
  console.log(`Base folder: ${baseFolder}`);

  for (let i = 0; i < filePaths.length; i++) {
    const filePath = filePaths[i];
    const result = await processFile(filePath, baseFolder, operation);

    results.push(result);

    // Call progress callback if provided
    if (progressCallback) {
      progressCallback({
        current: i + 1,
        total: filePaths.length,
        result
      });
    }

    // Log progress
    console.log(`Progress: ${i + 1}/${filePaths.length} - ${result.success ? 'SUCCESS' : 'FAILED'}`);
  }

  // Generate summary
  const summary = generateSummary(results);
  console.log('\n=== Processing Complete ===');
  console.log(`Total files: ${summary.total}`);
  console.log(`Successful: ${summary.successful}`);
  console.log(`Failed: ${summary.failed}`);
  console.log('===========================\n');

  return results;
}

/**
 * Ensure folder exists, create if it doesn't
 * @param {string} folderPath - Path to folder
 */
async function ensureFolderExists(folderPath) {
  try {
    await fs.access(folderPath);
  } catch {
    await fs.mkdir(folderPath, { recursive: true });
    console.log(`Created folder: ${path.basename(folderPath)}`);
  }
}

/**
 * Get unique destination path, handling duplicates
 * @param {string} folder - Destination folder
 * @param {string} fileName - Original file name
 * @returns {Promise<string>} Unique file path
 */
async function getUniqueDestPath(folder, fileName) {
  const ext = path.extname(fileName);
  const baseName = path.basename(fileName, ext);
  let destPath = path.join(folder, fileName);
  let counter = 1;

  // Check if file already exists
  while (true) {
    try {
      await fs.access(destPath);
      // File exists, try with counter
      destPath = path.join(folder, `${baseName}_${counter}${ext}`);
      counter++;
    } catch {
      // File doesn't exist, this path is available
      return destPath;
    }
  }
}

/**
 * Validate if file is a supported audio format
 * @param {string} fileName - File name
 * @returns {boolean} True if supported
 */
export function isSupportedAudioFile(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  return config.supportedFormats.includes(ext);
}

/**
 * Filter array of file paths to only supported audio files
 * @param {Array<string>} filePaths - Array of file paths
 * @returns {Array<string>} Filtered array
 */
export function filterAudioFiles(filePaths) {
  return filePaths.filter(filePath => isSupportedAudioFile(filePath));
}

/**
 * Generate processing summary
 * @param {Array} results - Array of result objects
 * @returns {object} Summary statistics
 */
function generateSummary(results) {
  const summary = {
    total: results.length,
    successful: 0,
    failed: 0,
    byGenre: {},
    totalTime: 0
  };

  results.forEach(result => {
    if (result.success) {
      summary.successful++;
      summary.byGenre[result.genre] = (summary.byGenre[result.genre] || 0) + 1;
    } else {
      summary.failed++;
    }
    summary.totalTime += result.processingTime;
  });

  summary.averageTime = summary.total > 0 ? Math.round(summary.totalTime / summary.total) : 0;

  return summary;
}

/**
 * Get folder statistics
 * @param {string} folderPath - Path to folder
 * @returns {Promise<object>} Folder statistics
 */
export async function getFolderStats(folderPath) {
  try {
    const entries = await fs.readdir(folderPath, { withFileTypes: true });

    const stats = {
      totalFiles: 0,
      audioFiles: 0,
      otherFiles: 0,
      folders: 0
    };

    entries.forEach(entry => {
      if (entry.isDirectory()) {
        stats.folders++;
      } else if (entry.isFile()) {
        stats.totalFiles++;
        if (isSupportedAudioFile(entry.name)) {
          stats.audioFiles++;
        } else {
          stats.otherFiles++;
        }
      }
    });

    return stats;

  } catch (error) {
    throw new Error(`Failed to read folder: ${error.message}`);
  }
}

export default {
  processFile,
  processFiles,
  isSupportedAudioFile,
  filterAudioFiles,
  getFolderStats
};
