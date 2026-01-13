/**
 * Configuration file for BPM genre classification
 * All ranges are inclusive
 */

export const genreRanges = [
  { min: 60, max: 90, name: 'Downtempo_Chillout' },
  { min: 90, max: 110, name: 'HipHop_LoFi' },
  { min: 110, max: 125, name: 'House' },
  { min: 125, max: 130, name: 'Tech_House' },
  { min: 130, max: 138, name: 'Techno' },
  { min: 138, max: 145, name: 'Trance' },
  { min: 145, max: 155, name: 'Hard_Trance' },
  { min: 155, max: 999, name: 'Hardcore_Gabber' }
];

export const config = {
  // Server configuration
  port: 3000,

  // BPM detection settings
  bpmTimeout: 30000, // 30 seconds max per file
  confidenceThreshold: 0.5, // Minimum confidence level (0-1)

  // File operation settings
  defaultOperation: 'copy', // 'copy' or 'move'

  // Supported audio formats
  supportedFormats: ['.mp3', '.wav', '.flac', '.m4a', '.aac', '.ogg', '.aif', '.aiff'],

  // Unknown BPM folder name
  unknownBpmFolder: 'Unknown_BPM'
};

export default config;
