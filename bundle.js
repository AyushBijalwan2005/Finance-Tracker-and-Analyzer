const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const projectRoot = 'c:\\Users\\hp\\Desktop\\Finance Tracker and Analyzer';

// First, try installing archiver if not present
console.log('Checking for archiver package...');

try {
  require.resolve('archiver');
  startBundle();
} catch (e) {
  console.log('Installing archiver package...');
  const npm = spawn('npm', ['install', '--save-dev', 'archiver'], {
    cwd: projectRoot,
    stdio: 'inherit'
  });

  npm.on('close', (code) => {
    if (code === 0) {
      startBundle();
    } else {
      console.error('Failed to install archiver');
      process.exit(1);
    }
  });
}

function startBundle() {
  const archiver = require('archiver');
  const output = fs.createWriteStream(path.join(projectRoot, 'finance-tracker-backend-bundle.zip'));
  const archive = archiver('zip', { zlib: { level: 9 } });

  output.on('close', function() {
    const sizeMB = (archive.pointer() / 1024 / 1024).toFixed(2);
    console.log(`\n✓ Bundle created successfully!`);
    console.log(`Total bytes: ${archive.pointer()}`);
    console.log(`File size: ${sizeMB} MB`);
    console.log('\nThe zip file contains:');
    console.log('  ✓ All backend code (index2.js, analysis, categorization, etc.)');
    console.log('  ✓ All views and templates (EJS files)');
    console.log('  ✓ All static assets (CSS and JavaScript)');
    console.log('  ✓ Database models (User, Transaction)');
    console.log('  ✓ Bank parsers (HDFC, ICICI, SBI, etc.)');
    console.log('  ✓ Python utilities');
    console.log('  ✓ package.json with all dependencies listed');
    console.log('\nTo use the bundle:');
    console.log('1. Extract finance-tracker-backend-bundle.zip');
    console.log('2. Run: npm install');
    console.log('3. Ensure MongoDB is running');
    console.log('4. Run: node index.js or node index2.js');
    console.log('5. Open: http://localhost:8080');
  });

  archive.on('error', function(err) {
    console.error('Error creating archive:', err);
    process.exit(1);
  });

  archive.pipe(output);

  console.log('Creating archive with all backend code and dependencies...\n');

  // Add main files
  console.log('Adding main files...');
  archive.file(path.join(projectRoot, 'index2.js'), { name: 'index.js' });
  archive.file(path.join(projectRoot, 'package.json'), { name: 'package.json' });
  archive.file(path.join(projectRoot, 'package-lock.json'), { name: 'package-lock.json' }).catch(() => {});

  // Add directories
  console.log('Adding project directories...');
  archive.directory(path.join(projectRoot, 'models'), 'models');
  archive.directory(path.join(projectRoot, 'views'), 'views');
  archive.directory(path.join(projectRoot, 'public'), 'public');
  archive.directory(path.join(projectRoot, 'parsers'), 'parsers');
  
  // Add optional directories if they exist
  if (fs.existsSync(path.join(projectRoot, 'temp'))) {
    archive.directory(path.join(projectRoot, 'temp'), 'temp');
  }
  if (fs.existsSync(path.join(projectRoot, 'uploads'))) {
    archive.directory(path.join(projectRoot, 'uploads'), 'uploads');
  }
  if (fs.existsSync(path.join(projectRoot, 'outputs'))) {
    archive.directory(path.join(projectRoot, 'outputs'), 'outputs');
  }

  // Add utility JavaScript files
  console.log('Adding utility files...');
  const jsFiles = ['analysis.js', 'analysis2.js', 'category-engine.js', 'creditScoreCalculator.js', 'categorisation.js', 'index.js'];
  jsFiles.forEach(file => {
    const filePath = path.join(projectRoot, file);
    if (fs.existsSync(filePath)) {
      archive.file(filePath, { name: file });
      console.log(`  Added: ${file}`);
    }
  });

  // Add Python files
  const pyFiles = fs.readdirSync(projectRoot).filter(f => f.endsWith('.py'));
  pyFiles.forEach(file => {
    archive.file(path.join(projectRoot, file), { name: file });
    console.log(`  Added: ${file}`);
  });

  // Add setup documentation
  const setupDoc = `# Finance Tracker Backend - Complete Bundle

## Quick Start

### Prerequisites
- Node.js v20+ 
- MongoDB (local or remote)
- Python 3.x (optional, for PDF features)

### Installation

1. Extract the zip file
2. Run: npm install
3. Ensure MongoDB is running
4. Run: node index.js

### Access
- Frontend: http://localhost:8080
- Backend API: http://localhost:8080/api

## Bundle Contents
- Complete backend code (index.js, analysis engines, etc.)
- All views and templates (EJS)
- Static assets (CSS, JavaScript)
- Database models (User, Transaction)
- Bank statement parsers (HDFC, ICICI, SBI, etc.)
- Utility scripts and Python modules
- package.json with all dependencies

## Features
- User authentication with bcrypt
- PDF bank statement parsing
- Transaction categorization engine
- Credit score calculator
- Financial analysis and insights
- Interactive dashboard with charts
- Report generation

## File Structure
\`\`\`
├── index.js               # Main application
├── models/                # MongoDB models
├── views/                 # EJS templates
├── public/                # Static files (CSS, JS)
├── parsers/               # Bank parsers
├── package.json           # Dependencies
└── ...                    # Utility scripts
\`\`\`

## Running the Application

Start MongoDB:
\`\`\`bash
mongod
\`\`\`

Install dependencies:
\`\`\`bash
npm install
\`\`\`

Start the server:
\`\`\`bash
node index.js
\`\`\`

Then open: http://localhost:8080

## Configuration

Update MongoDB connection in index.js if needed:
\`\`\`javascript
mongoose.connect('mongodb://localhost:27017/finance-tracker');
\`\`\`

## Support
Refer to README-ORIGINAL.md for full project documentation.
`;

  archive.append(setupDoc, { name: 'SETUP.md' });

  // Add original README if it exists
  if (fs.existsSync(path.join(projectRoot, 'README.md'))) {
    archive.file(path.join(projectRoot, 'README.md'), { name: 'README-ORIGINAL.md' });
  }

  console.log('Finalizing archive...');
  archive.finalize();
}
