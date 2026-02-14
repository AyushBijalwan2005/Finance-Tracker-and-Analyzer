const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const tar = require('tar');

const projectRoot = 'c:\\Users\\hp\\Desktop\\Finance Tracker and Analyzer';
const outputFile = path.join(projectRoot, 'finance-tracker-backend.tar.gz');

// Files and directories to include
const filesToInclude = [
  'index2.js',
  'index.js',
  'package.json',
  'package-lock.json',
  'analysis.js',
  'analysis2.js',
  'category-engine.js',
  'creditScoreCalculator.js',
  'categorisation.js',
  'bank_detector.py',
  'pdf_to_csv.py',
  'pdfParse.js',
  'storecsv.js',
  'utils.py',
  'README.md'
];

const directoriesToInclude = [
  'models',
  'views',
  'public',
  'parsers'
];

console.log('Building backend bundle...\n');

try {
  // Create tar.gz archive
  tar.create({
    gzip: true,
    file: outputFile,
    cwd: projectRoot,
    filter: (path, stat) => {
      // Include specific files
      if (filesToInclude.some(f => path.endsWith(f))) return true;
      
      // Include all files in specific directories
      for (const dir of directoriesToInclude) {
        if (path.startsWith(dir + path.sep) || path === dir) return true;
      }
      
      return false;
    }
  }, filesToInclude.concat(directoriesToInclude)).then(() => {
    const stats = fs.statSync(outputFile);
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
    
    console.log('✓ Bundle created successfully!\n');
    console.log(`File: finance-tracker-backend.tar.gz`);
    console.log(`Size: ${sizeMB} MB\n`);
    console.log('Bundle contents:');
    console.log('  ✓ All backend code (index.js, analysis engines, etc.)');
    console.log('  ✓ All views and templates (EJS)');
    console.log('  ✓ All static assets (CSS, JavaScript)');
    console.log('  ✓ Database models (User, Transaction)');
    console.log('  ✓ Bank statement parsers (HDFC, ICICI, SBI, etc.)');
    console.log('  ✓ Python utilities');
    console.log('  ✓ Configuration files\n');
    console.log('To use this bundle:\n');
    console.log('1. Extract: tar -xzf finance-tracker-backend.tar.gz');
    console.log('2. Install deps: npm install');
    console.log('3. Start MongoDB');
    console.log('4. Run: node index.js\n');
  }).catch(err => {
    console.error('Error creating archive:', err);
    process.exit(1);
  });
} catch (err) {
  console.error('Error:', err);
  process.exit(1);
}
