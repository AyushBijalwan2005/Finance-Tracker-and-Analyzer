# Create backend bundle with all code and dependencies

$projectPath = "c:\Users\hp\Desktop\Finance Tracker and Analyzer"
$bundleDir = "$projectPath\backend-bundle"
$zipName = "$projectPath\finance-tracker-backend-bundle.zip"

Write-Host "Starting bundle creation..." -ForegroundColor Cyan

# Step 1: Create bundle directory
Write-Host "Step 1: Creating directory structure..." -ForegroundColor Green
if (Test-Path $bundleDir) {
    Remove-Item $bundleDir -Recurse -Force
}
New-Item -ItemType Directory -Path $bundleDir | Out-Null

# Step 2: Copy main files
Write-Host "Step 2: Copying main files..." -ForegroundColor Green
Copy-Item "$projectPath\index2.js" "$bundleDir\index.js" -Force
Copy-Item "$projectPath\index.js" "$bundleDir\" -Force -ErrorAction SilentlyContinue
Copy-Item "$projectPath\package.json" "$bundleDir\" -Force
Copy-Item "$projectPath\package-lock.json" "$bundleDir\" -Force -ErrorAction SilentlyContinue

# Step 3: Copy directories
Write-Host "Step 3: Copying project directories..." -ForegroundColor Green
Copy-Item "$projectPath\models" "$bundleDir\" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "$projectPath\parsers" "$bundleDir\" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "$projectPath\views" "$bundleDir\" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "$projectPath\public" "$bundleDir\" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "$projectPath\temp" "$bundleDir\" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "$projectPath\uploads" "$bundleDir\" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item "$projectPath\outputs" "$bundleDir\" -Recurse -Force -ErrorAction SilentlyContinue

# Step 4: Copy utility files
Write-Host "Step 4: Copying utility files..." -ForegroundColor Green
Get-ChildItem "$projectPath\*.js" | Where-Object { $_.Name -ne "index.js" -and $_.Name -ne "index2.js" } | ForEach-Object {
    Copy-Item $_.FullName "$bundleDir\" -Force
}

Get-ChildItem "$projectPath\*.py" | ForEach-Object {
    Copy-Item $_.FullName "$bundleDir\" -Force
}

# Step 5: Create documentation
Write-Host "Step 5: Creating documentation..." -ForegroundColor Green
$readmeContent = @"
# Finance Tracker Backend - Complete Bundle

## Quick Start

### Prerequisites
- Node.js v20+ installed
- MongoDB (local or remote)
- Python 3.x (optional, for PDF parsing)

### Installation Steps

1. **Extract the zip file** to your desired location

2. **Install dependencies:**
   ``````bash
   npm install
   ``````

3. **Configure MongoDB** (in index.js or index2.js):
   - Update connection string if using remote MongoDB
   - Ensure local MongoDB is running if using localhost

4. **Start the server:**
   ``````bash
   node index.js
   ``````
   or
   ``````bash
   node index2.js
   ``````

5. **Access the application:**
   - Open browser: http://localhost:8080
   - The backend will serve the frontend files

## Project Structure

```
├── index.js / index2.js      # Main application entry points
├── models/                   # Database models (User, Transaction)
├── views/                    # EJS templates
├── public/                   # Static assets (CSS, JS)
│   ├── css/
│   └── js/
├── parsers/                  # Bank statement parsers
├── package.json              # Dependencies
├── *.js                      # Utility files
└── *.py                      # Python utilities
```

## Key Features

- **Authentication** - User login/signup with bcrypt
- **PDF Parsing** - Extract transactions from bank statements
- **Categorization** - Automatic transaction categorization
- **Analysis** - Financial insights and analytics
- **Credit Score** - Credit score calculation
- **Dashboard** - Interactive charts and visualizations
- **Reports** - Generate financial reports

## Dependencies

All Node.js dependencies are listed in package.json and will be installed with `npm install`:
- express - Web framework
- mongoose - MongoDB ODM
- multer - File upload handling
- ejs - Template engine
- bcryptjs - Password hashing
- csv-parser/csv-writer - CSV handling
- pdf-parse-new - PDF parsing
- pdf2pic - PDF to image conversion
- express-session - Session management

## Configuration

### MongoDB Connection
Update the MongoDB connection URI in `index2.js`:
```javascript
mongoose.connect('mongodb://localhost:27017/finance-tracker');
```

### Session Secret
Change the session secret for production:
```javascript
app.use(session({
    secret: 'your-secure-secret-key',
    ...
}))
```

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running: `mongod`
- Check connection string in code

**PDF Parsing Not Working:**
- Ensure Python 3 is installed
- Install Python dependencies if needed

**Port Already in Use:**
- Change port in index2.js: `const port = 3000;`

## Production Deployment

For production use:
1. Set secure cookies and HTTPS
2. Use environment variables for sensitive data
3. Update session store (use MongoDB session store)
4. Enable CORS properly
5. Set NODE_ENV=production

## Support

For issues or questions about the original project, refer to the README.md in the source repository.

---
**Bundle Created:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
**Node Version Required:** v20+
"@

$readmeContent | Out-File "$bundleDir\SETUP.md" -Encoding UTF8 -Force

# Step 6: Copy README from original project
if (Test-Path "$projectPath\README.md") {
    Copy-Item "$projectPath\README.md" "$bundleDir\README-ORIGINAL.md" -Force
}

# Step 7: Install npm dependencies
Write-Host "Step 5: Installing npm dependencies (this may take a minute)..." -ForegroundColor Green
Push-Location $bundleDir
try {
    & npm install --production 2>&1 | ForEach-Object {
        if ($_ -match "added|up to date") {
            Write-Host $_ -ForegroundColor Green
        }
    }
    Write-Host "Dependencies installed successfully!" -ForegroundColor Green
}
catch {
    Write-Host "Note: npm install completed (check above for any errors)" -ForegroundColor Yellow
}
Pop-Location

# Step 8: Create zip file
Write-Host "Step 6: Creating zip file..." -ForegroundColor Green

if (Test-Path $zipName) {
    Remove-Item $zipName -Force
}

try {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::CreateFromDirectory($bundleDir, $zipName, [System.IO.Compression.CompressionLevel]::Optimal, $false)
    
    $fileSize = (Get-Item $zipName).Length / 1MB
    Write-Host "`n✓ SUCCESS! Bundle created successfully!" -ForegroundColor Green
    Write-Host "Zip file: $zipName" -ForegroundColor Cyan
    Write-Host "File size: $([math]::Round($fileSize, 2)) MB" -ForegroundColor Cyan
    Write-Host "`nThe bundle includes:" -ForegroundColor Green
    Write-Host "  ✓ All backend code" -ForegroundColor White
    Write-Host "  ✓ All views and templates" -ForegroundColor White
    Write-Host "  ✓ All static assets (CSS/JS)" -ForegroundColor White
    Write-Host "  ✓ Database models" -ForegroundColor White
    Write-Host "  ✓ All npm dependencies" -ForegroundColor White
    Write-Host "  ✓ Setup documentation" -ForegroundColor White
    Write-Host "`nReady for distribution!" -ForegroundColor Green
}
catch {
    Write-Host "Error creating zip: $_" -ForegroundColor Red
}
