# Finance Tracker Backend Bundle Script
# This script creates a complete backend bundle with all dependencies

$projectPath = Get-Location
$bundleDir = "$projectPath\backend-bundle"
$zipName = "finance-tracker-backend-bundle.zip"

# Create bundle directory
if (Test-Path $bundleDir) {
    Remove-Item $bundleDir -Recurse -Force
}
New-Item -ItemType Directory -Path $bundleDir | Out-Null

Write-Host "Creating backend bundle..." -ForegroundColor Green

# Copy main files
Copy-Item "$projectPath\index2.js" "$bundleDir\index.js"
Copy-Item "$projectPath\package.json" "$bundleDir\"
Copy-Item "$projectPath\package-lock.json" "$bundleDir\" -ErrorAction SilentlyContinue

# Copy directories
Copy-Item "$projectPath\models" "$bundleDir\" -Recurse
Copy-Item "$projectPath\parsers" "$bundleDir\" -Recurse
Copy-Item "$projectPath\views" "$bundleDir\" -Recurse
Copy-Item "$projectPath\public" "$bundleDir\" -Recurse

# Copy Python scripts
Copy-Item "$projectPath\*.py" "$bundleDir\" -ErrorAction SilentlyContinue

# Copy important JS files
Copy-Item "$projectPath\analysis2.js" "$bundleDir\" -ErrorAction SilentlyContinue
Copy-Item "$projectPath\category-engine.js" "$bundleDir\" -ErrorAction SilentlyContinue
Copy-Item "$projectPath\creditScoreCalculator.js" "$bundleDir\" -ErrorAction SilentlyContinue
Copy-Item "$projectPath\categorisation.js" "$bundleDir\" -ErrorAction SilentlyContinue

# Create README for the bundle
$readmeContent = @"
# Finance Tracker Backend Bundle

## Installation & Setup

1. Extract this zip file to your desired location
2. Install dependencies:
   \`\`\`
   npm install
   \`\`\`

3. Ensure MongoDB is running on your system
   - Start MongoDB service or local MongoDB instance

4. Run the backend server:
   \`\`\`
   node index.js
   \`\`\`

   Or if you want to use index2.js specifically:
   \`\`\`
   node index2.js
   \`\`\`

5. The server will start on http://localhost:8080

## Project Structure

- \`index.js\` / \`index2.js\` - Main server file
- \`models/\` - Database models (User, Transaction)
- \`views/\` - EJS templates for rendering
- \`public/\` - Static assets (CSS, JS)
- \`parsers/\` - Bank statement parsers
- \`*.py\` - Python utilities for PDF parsing

## Dependencies

See \`package.json\` for all Node.js dependencies.

### Required:
- Node.js v20 or higher
- MongoDB (local or remote connection)
- Python 3.x (for PDF parsing utilities)

## Features

- User authentication & sessions
- PDF bank statement parsing
- Transaction categorization
- Credit score calculation
- Financial insights & analysis
- Dashboard with charts

## Notes

- Make sure MongoDB connection string is configured in index2.js
- Update database credentials if needed
- All PDF parsing features require Python & dependencies

---
Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
"@

$readmeContent | Out-File "$bundleDir\SETUP.md" -Encoding UTF8

Write-Host "Installing dependencies in bundle..." -ForegroundColor Green

# Navigate to bundle directory and install npm dependencies
Push-Location $bundleDir
node "$projectPath\node_modules\npm\bin\npm-cli.js" install --production
Pop-Location

Write-Host "Creating zip file..." -ForegroundColor Green

# Remove any existing zip
if (Test-Path $zipName) {
    Remove-Item $zipName -Force
}

# Create zip using PowerShell
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($bundleDir, "$projectPath\$zipName", [System.IO.Compression.CompressionLevel]::Optimal, $false)

Write-Host "Bundle created successfully!" -ForegroundColor Green
Write-Host "Zip file: $zipName" -ForegroundColor Yellow
Write-Host "Location: $projectPath\$zipName" -ForegroundColor Yellow

# Cleanup bundle directory (optional - comment out to keep it)
# Remove-Item $bundleDir -Recurse -Force

Write-Host "`nBundle ready for distribution!" -ForegroundColor Green
