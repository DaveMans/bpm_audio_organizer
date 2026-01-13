/**
 * Genre Classification Module
 *
 * Classifies electronic music genres based on BPM ranges.
 * Uses configurable BPM ranges to determine genre.
 *
 * Classification logic:
 * - Matches BPM against predefined ranges
 * - Returns first matching genre
 * - Falls back to "Unknown_BPM" if confidence is too low
 */

import { genreRanges } from './config.js';
import config from './config.js';

/**
 * Classify genre based on BPM
 * @param {number} bpm - Detected BPM value
 * @param {number} confidence - Confidence score (0-1)
 * @returns {string} Genre name
 */
export function classifyGenre(bpm, confidence) {
  // Check if confidence meets threshold
  if (!bpm || confidence < config.confidenceThreshold) {
    return config.unknownBpmFolder;
  }

  // Round BPM to nearest integer for classification
  const roundedBpm = Math.round(bpm);

  // Find matching genre range
  for (const range of genreRanges) {
    if (roundedBpm >= range.min && roundedBpm <= range.max) {
      return range.name;
    }
  }

  // If no range matches (shouldn't happen with proper config)
  return config.unknownBpmFolder;
}

/**
 * Get genre information for a given BPM
 * @param {number} bpm - BPM value
 * @returns {object} Genre info with name and range
 */
export function getGenreInfo(bpm) {
  const roundedBpm = Math.round(bpm);

  for (const range of genreRanges) {
    if (roundedBpm >= range.min && roundedBpm <= range.max) {
      return {
        name: range.name,
        minBpm: range.min,
        maxBpm: range.max === 999 ? 'unlimited' : range.max
      };
    }
  }

  return {
    name: config.unknownBpmFolder,
    minBpm: null,
    maxBpm: null
  };
}

/**
 * Get all available genres and their ranges
 * @returns {Array} List of genre objects
 */
export function getAllGenres() {
  return genreRanges.map(range => ({
    name: range.name,
    minBpm: range.min,
    maxBpm: range.max === 999 ? 'unlimited' : range.max
  }));
}

export default { classifyGenre, getGenreInfo, getAllGenres };
