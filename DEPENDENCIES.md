# Dependencies Reference

This file lists all npm packages required by the Finance Tracker Backend.

## Installation
```bash
npm install
```

This will read package.json and install all dependencies.

## Dependencies Listed in package.json:

### Web Framework
- **express** (v5.2.1) - Fast, unopinionated web framework for Node.js

### Database
- **mongoose** (v9.0.2) - MongoDB object modeling

### File Processing
- **multer** (v2.0.2) - Middleware for handling file uploads
- **csv-parser** (v3.2.0) - Parse CSV files
- **csv-writer** (v1.6.0) - Write CSV files
- **pdf-parse-new** (v2.0.0) - Extract text from PDF files
- **pdf2pic** (v3.2.0) - Convert PDF pages to images

### View Engine
- **ejs** (v3.1.10) - Embedded JavaScript template engine

### Session Management
- **express-session** (v1.18.2) - Session middleware for Express
- **connect-mongo** (recommended for production) - MongoDB session store

### Security
- **bcryptjs** (v3.0.3) - Password hashing library

## Installing All Dependencies

After extracting this package:

```bash
# Install all dependencies from package.json
npm install

# Install with production flag (excludes dev dependencies)
npm install --production

# Install specific package
npm install <package-name>

# Update packages
npm update
```

## Package Versions
All versions are specified in package.json. The caret (^) means:
- ^5.2.1 = >=5.2.1 and <6.0.0

This allows patch and minor updates but prevents major version changes.

## Verification
To verify all dependencies are installed:

```bash
npm list
```

This will show the dependency tree with all installed versions.

## Troubleshooting

### npm: command not found
Install Node.js from https://nodejs.org/

### Error: Cannot find module 'express'
Run: `npm install`

### Permission denied errors (Linux/Mac)
Try: `sudo npm install` or `npm install --unsafe-perm`

### Version conflicts
Try removing node_modules and package-lock.json, then:
```bash
rm -rf node_modules package-lock.json
npm install
```
