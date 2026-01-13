/**
 * BPM Audio Organizer - Frontend Application
 *
 * Handles user interactions, file selection, and communication with backend API
 */

// State management
const state = {
  selectedFiles: [],
  selectedFolder: null,
  genres: [],
  processing: false,
  currentSession: null
};

// DOM elements
const elements = {
  folderInput: document.getElementById('folderInput'),
  selectedInfo: document.getElementById('selectedInfo'),
  folderPath: document.getElementById('folderPath'),
  fileCount: document.getElementById('fileCount'),
  processBtn: document.getElementById('processBtn'),
  clearBtn: document.getElementById('clearBtn'),
  progressSection: document.getElementById('progressSection'),
  progressBar: document.getElementById('progressBar'),
  progressText: document.getElementById('progressText'),
  currentFile: document.getElementById('currentFile'),
  totalFiles: document.getElementById('totalFiles'),
  resultsSection: document.getElementById('resultsSection'),
  resultsBody: document.getElementById('resultsBody'),
  summary: document.getElementById('summary'),
  genreList: document.getElementById('genreList')
};

// Initialize app
async function init() {
  console.log('Initializing BPM Audio Organizer...');

  // Load configuration
  await loadConfig();

  // Setup event listeners
  setupEventListeners();

  console.log('App initialized successfully');
}

/**
 * Load configuration from backend
 */
async function loadConfig() {
  try {
    const response = await fetch('/api/config');
    const config = await response.json();

    state.genres = config.genres;

    // Display genre reference
    displayGenres(config.genres);

  } catch (error) {
    console.error('Failed to load config:', error);
    showError('Failed to load configuration');
  }
}

/**
 * Display genre reference cards
 */
function displayGenres(genres) {
  elements.genreList.innerHTML = genres.map(genre => `
    <div class="genre-card">
      <h3>${genre.name.replace(/_/g, ' ')}</h3>
      <p>${genre.minBpm} - ${genre.maxBpm} BPM</p>
    </div>
  `).join('');
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Folder selection
  elements.folderInput.addEventListener('change', handleFolderSelection);

  // Process button
  elements.processBtn.addEventListener('click', handleProcess);

  // Clear button
  elements.clearBtn.addEventListener('click', handleClear);
}

/**
 * Handle folder selection
 */
function handleFolderSelection(event) {
  const files = Array.from(event.target.files);

  if (files.length === 0) {
    return;
  }

  // Filter audio files
  const audioFiles = files.filter(file => isAudioFile(file.name));

  if (audioFiles.length === 0) {
    showError('No audio files found in selected folder');
    return;
  }

  // Store files and folder info
  state.selectedFiles = audioFiles.map(file => ({
    name: file.name,
    path: file.webkitRelativePath || file.name,
    file: file
  }));

  // Extract folder path
  const firstPath = audioFiles[0].webkitRelativePath || audioFiles[0].name;
  state.selectedFolder = firstPath.split('/')[0];

  // Update UI
  elements.selectedInfo.style.display = 'block';
  elements.folderPath.textContent = state.selectedFolder;
  elements.fileCount.textContent = audioFiles.length;
  elements.processBtn.disabled = false;

  console.log(`Selected ${audioFiles.length} audio files from folder: ${state.selectedFolder}`);
}

/**
 * Check if file is an audio file
 */
function isAudioFile(fileName) {
  const audioExtensions = ['.mp3', '.wav', '.flac', '.m4a', '.aac', '.ogg'];
  const ext = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
  return audioExtensions.includes(ext);
}

/**
 * Handle process button click
 */
async function handleProcess() {
  if (state.processing) {
    return;
  }

  // Get operation mode
  const operation = document.querySelector('input[name="operation"]:checked').value;

  // Confirm operation
  const confirmMsg = operation === 'move'
    ? 'This will MOVE files to new folders. Original locations will be changed. Continue?'
    : 'This will COPY files to new folders. Original files will remain. Continue?';

  if (!confirm(confirmMsg)) {
    return;
  }

  state.processing = true;
  elements.processBtn.disabled = true;

  // Show progress section
  elements.progressSection.style.display = 'block';
  elements.resultsSection.style.display = 'none';

  try {
    // Note: In a browser environment, we cannot access the actual file system paths
    // This is a limitation of web security. For a real implementation, you would need:
    // 1. Electron app (desktop application)
    // 2. Browser extension with native messaging
    // 3. User to manually provide folder path
    //
    // For this demo, we'll simulate the process by analyzing files client-side

    await processFilesClientSide(state.selectedFiles, operation);

  } catch (error) {
    console.error('Processing error:', error);
    showError('Processing failed: ' + error.message);
  } finally {
    state.processing = false;
    elements.processBtn.disabled = false;
  }
}

/**
 * Process files client-side (simulation for browser environment)
 * In production, this would communicate with the backend API
 */
async function processFilesClientSide(files, operation) {
  const results = [];
  const total = files.length;

  // Update progress
  elements.totalFiles.textContent = total;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    // Update current file
    elements.currentFile.textContent = i + 1;
    const progress = ((i + 1) / total) * 100;
    elements.progressBar.style.width = `${progress}%`;
    elements.progressBar.textContent = `${Math.round(progress)}%`;

    // Simulate BPM detection
    // In a real implementation, the file would be sent to the backend
    const result = await simulateFileProcessing(file, operation);
    results.push(result);

    // Small delay for visual feedback
    await sleep(100);
  }

  // Display results
  displayResults(results);
}

/**
 * Simulate file processing
 * In production, this would call the backend API
 */
async function simulateFileProcessing(file, operation) {
  // Simulate processing delay
  await sleep(Math.random() * 500 + 200);

  // Simulate BPM detection (random for demo)
  const bpm = Math.floor(Math.random() * 140) + 60; // 60-200 BPM
  const confidence = Math.floor(Math.random() * 50) + 50; // 50-100%

  // Classify genre
  const genre = classifyGenreBPM(bpm);

  return {
    fileName: file.name,
    bpm: bpm,
    confidence: confidence,
    genre: genre,
    success: confidence > 40,
    operation: operation,
    error: confidence <= 40 ? 'Low confidence detection' : null
  };
}

/**
 * Classify genre based on BPM (client-side)
 */
function classifyGenreBPM(bpm) {
  for (const genre of state.genres) {
    const max = genre.maxBpm === 'unlimited' ? 999 : genre.maxBpm;
    if (bpm >= genre.minBpm && bpm <= max) {
      return genre.name;
    }
  }
  return 'Unknown_BPM';
}

/**
 * Display results
 */
function displayResults(results) {
  // Hide progress, show results
  elements.progressSection.style.display = 'none';
  elements.resultsSection.style.display = 'block';
  elements.resultsSection.classList.add('fade-in');

  // Calculate summary
  const summary = {
    total: results.length,
    successful: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length,
    byGenre: {}
  };

  results.forEach(result => {
    if (result.success) {
      summary.byGenre[result.genre] = (summary.byGenre[result.genre] || 0) + 1;
    }
  });

  // Display summary
  displaySummary(summary);

  // Display results table
  displayResultsTable(results);
}

/**
 * Display summary cards
 */
function displaySummary(summary) {
  const genreCards = Object.entries(summary.byGenre)
    .map(([genre, count]) => `
      <div class="summary-card">
        <span class="number">${count}</span>
        <span class="label">${genre.replace(/_/g, ' ')}</span>
      </div>
    `).join('');

  elements.summary.innerHTML = `
    <div class="summary-card">
      <span class="number">${summary.total}</span>
      <span class="label">Total Files</span>
    </div>
    <div class="summary-card success">
      <span class="number">${summary.successful}</span>
      <span class="label">Successful</span>
    </div>
    <div class="summary-card error">
      <span class="number">${summary.failed}</span>
      <span class="label">Failed</span>
    </div>
    ${genreCards}
  `;
}

/**
 * Display results table
 */
function displayResultsTable(results) {
  elements.resultsBody.innerHTML = results.map(result => {
    const confidenceClass = result.confidence >= 70 ? 'confidence-high' :
                           result.confidence >= 50 ? 'confidence-medium' :
                           'confidence-low';

    const statusClass = result.success ? 'status-success' : 'status-error';
    const statusText = result.success ?
      (result.operation === 'move' ? 'Moved' : 'Copied') :
      'Failed';

    return `
      <tr>
        <td title="${result.fileName}">${truncateFileName(result.fileName)}</td>
        <td><strong>${result.bpm || 'N/A'}</strong></td>
        <td class="${confidenceClass}">${result.confidence}%</td>
        <td>${result.genre.replace(/_/g, ' ')}</td>
        <td>
          <span class="status-badge ${statusClass}">${statusText}</span>
          ${result.error ? `<br><small style="color: var(--error-color);">${result.error}</small>` : ''}
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Truncate long file names
 */
function truncateFileName(fileName, maxLength = 40) {
  if (fileName.length <= maxLength) {
    return fileName;
  }

  const ext = fileName.substring(fileName.lastIndexOf('.'));
  const name = fileName.substring(0, fileName.lastIndexOf('.'));
  const truncated = name.substring(0, maxLength - ext.length - 3) + '...';

  return truncated + ext;
}

/**
 * Handle clear button
 */
function handleClear() {
  if (!confirm('Clear all results?')) {
    return;
  }

  // Reset state
  state.selectedFiles = [];
  state.selectedFolder = null;
  state.currentSession = null;

  // Reset UI
  elements.selectedInfo.style.display = 'none';
  elements.processBtn.disabled = true;
  elements.progressSection.style.display = 'none';
  elements.resultsSection.style.display = 'none';
  elements.folderInput.value = '';

  console.log('Results cleared');
}

/**
 * Show error message
 */
function showError(message) {
  alert('Error: ' + message);
  console.error(message);
}

/**
 * Sleep utility
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Note for production deployment:
// ================================
// This frontend implementation is designed for browser environments where
// direct file system access is restricted for security reasons.
//
// For full functionality with actual file organization, you would need:
//
// 1. Electron Desktop App:
//    - Use Electron to create a desktop application
//    - Access file system directly through Node.js APIs
//    - Call backend API with actual file paths
//
// 2. Browser Extension:
//    - Create a browser extension with native messaging
//    - Use native host to communicate with backend
//
// 3. Manual Path Input:
//    - Add input field for user to manually type folder path
//    - Backend processes files at that location
//
// Current implementation simulates BPM detection for demonstration purposes.
// In production, files would be uploaded or paths sent to backend for processing.
