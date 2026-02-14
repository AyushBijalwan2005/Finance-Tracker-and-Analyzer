#!/bin/bash

# Finance Tracker Backend Setup Script for Linux/Mac

echo ""
echo "===================================="
echo "Finance Tracker Backend Setup"
echo "===================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Node.js version:"
node --version

# Check MongoDB
if ! command -v mongod &> /dev/null; then
    echo "WARNING: MongoDB not found in PATH"
    echo "Please ensure MongoDB is installed"
    echo ""
fi

echo ""
echo "Installing npm dependencies..."
echo "This may take a few minutes..."
npm install

echo ""
echo "===================================="
echo "Setup Complete!"
echo "===================================="
echo ""
echo "Next steps:"
echo "1. Start MongoDB:"
echo "   mongod --dbpath ./data/db"
echo ""
echo "2. Run the server:"
echo "   node index.js"
echo ""
echo "3. Open in browser:"
echo "   http://localhost:8080"
echo ""
