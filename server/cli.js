#!/usr/bin/env node

/**
 * BPM Audio Organizer - CLI Tool
 *
 * Command-line interface for organizing audio files without running the web server
 * Usage: node server/cli.js <folder-path> [options]
 */

import fs from 'fs/promises';
import path from 'path';
import { processFiles, filterAudioFiles } from './fileOrganizer.js';

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  showHelp();
  process.exit(0);
}

const folderPath = args[0];
const operation = args.includes('--move') ? 'move' : 'copy';
const verbose = args.includes('--verbose') || args.includes('-v');

/**
 * Show help information
 */
function showHelp() {
  console.log(`
╔════════════════════════════════════════╗
║   BPM Audio Organizer - CLI Tool      ║
╚════════════════════════════════════════╝

Usage:
  node server/cli.js <folder-path> [options]

Arguments:
  <folder-path>    Path to folder containing audio files

Options:
  --move           Move files instead of copying (default: copy)
  --verbose, -v    Show detailed processing information
  --help, -h       Show this help message

Examples:
  # Analyze and copy files to genre folders
  node server/cli.js /path/to/music

  # Move files to genre folders
  node server/cli.js /path/to/music --move

  # Verbose output
  node server/cli.js /path/to/music --verbose

Supported Formats:
  MP3, WAV, FLAC, M4A, AAC, OGG

Genre Classification:
  60-90 BPM    → Downtempo / Chillout
  90-110 BPM   → Hip-Hop / Lo-Fi
  110-125 BPM  → House
  125-130 BPM  → Tech House
  130-138 BPM  → Techno
  138-145 BPM  → Trance
  145-155 BPM  → Hard Trance
  155+ BPM     → Hardcore / Gabber
  Low Conf.    → Unknown_BPM
`);
}

/**
 * Main CLI function
 */
async function main() {
  try {
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║   BPM Audio Organizer Started         ║');
    console.log('╚════════════════════════════════════════╝\n');

    // Validate folder path
    console.log(`📁 Folder: ${folderPath}`);
    console.log(`⚙️  Operation: ${operation.toUpperCase()}`);
    console.log(`📊 Verbose: ${verbose ? 'ON' : 'OFF'}\n`);

    await fs.access(folderPath);

    // Get all files in folder
    const entries = await fs.readdir(folderPath, { withFileTypes: true });
    const files = entries
      .filter(entry => entry.isFile())
      .map(entry => path.join(folderPath, entry.name));

    // Filter audio files
    const audioFiles = filterAudioFiles(files);

    if (audioFiles.length === 0) {
      console.error('❌ No audio files found in the specified folder');
      process.exit(1);
    }

    console.log(`🎵 Found ${audioFiles.length} audio file(s)\n`);

    // Confirm operation if moving files
    if (operation === 'move') {
      console.log('⚠️  WARNING: Files will be MOVED to genre folders!');
      console.log('⚠️  Original locations will be changed!\n');

      // In non-interactive mode, require explicit confirmation
      if (!process.stdin.isTTY) {
        console.error('❌ Move operation requires interactive confirmation');
        console.error('   Use --copy mode for non-interactive scripts');
        process.exit(1);
      }

      const readline = await import('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });

      const answer = await new Promise(resolve => {
        rl.question('Continue? (yes/no): ', resolve);
      });
      rl.close();

      if (answer.toLowerCase() !== 'yes') {
        console.log('\n❌ Operation cancelled');
        process.exit(0);
      }
      console.log('');
    }

    // Process files
    console.log('🎼 Processing files...\n');

    const startTime = Date.now();

    const results = await processFiles(
      audioFiles,
      folderPath,
      operation,
      verbose ? showProgress : null
    );

    const endTime = Date.now();
    const totalTime = ((endTime - startTime) / 1000).toFixed(2);

    // Display final summary
    console.log('\n' + '='.repeat(50));
    console.log('PROCESSING COMPLETE');
    console.log('='.repeat(50));

    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    console.log(`\n✅ Successful: ${successful}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`⏱️  Total time: ${totalTime}s`);

    // Group by genre
    const byGenre = {};
    results.forEach(result => {
      if (result.success) {
        byGenre[result.genre] = (byGenre[result.genre] || 0) + 1;
      }
    });

    if (Object.keys(byGenre).length > 0) {
      console.log('\n📊 Files by Genre:');
      Object.entries(byGenre)
        .sort((a, b) => b[1] - a[1])
        .forEach(([genre, count]) => {
          console.log(`   ${genre.replace(/_/g, ' ').padEnd(25)} ${count}`);
        });
    }

    // Show failed files
    if (failed > 0) {
      console.log('\n❌ Failed Files:');
      results
        .filter(r => !r.success)
        .forEach(result => {
          console.log(`   ${result.fileName}: ${result.error}`);
        });
    }

    console.log('\n' + '='.repeat(50) + '\n');

    process.exit(failed > 0 ? 1 : 0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

/**
 * Show progress for each file
 */
function showProgress(progress) {
  const result = progress.result;
  const icon = result.success ? '✅' : '❌';
  const bpm = result.bpm ? `${result.bpm} BPM` : 'N/A';
  const genre = result.genre.replace(/_/g, ' ');

  console.log(`${icon} [${progress.current}/${progress.total}] ${result.fileName}`);
  console.log(`   BPM: ${bpm} | Genre: ${genre} | Confidence: ${result.confidence}%`);

  if (!result.success && result.error) {
    console.log(`   Error: ${result.error}`);
  }
  console.log('');
}

// Run CLI
main();
