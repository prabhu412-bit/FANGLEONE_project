#!/bin/bash

# Simple script to start the web server
# Run this file by typing: bash start_server.sh

echo "🚀 Starting Hyderabad Civic Grievance Tracker..."
echo ""
echo "📁 Current directory: $(pwd)"
echo ""

# Check if Python 3 is available
if command -v python3 &> /dev/null; then
    echo "✅ Python 3 found"
    echo ""
    echo "🌐 Starting server on http://localhost:8000"
    echo "📝 Open your browser and go to: http://localhost:8000"
    echo ""
    echo "⏹️  To stop the server, press Ctrl + C"
    echo ""
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "✅ Python 2 found"
    echo ""
    echo "🌐 Starting server on http://localhost:8000"
    echo "📝 Open your browser and go to: http://localhost:8000"
    echo ""
    echo "⏹️  To stop the server, press Ctrl + C"
    echo ""
    python -m SimpleHTTPServer 8000
else
    echo "❌ Python not found!"
    echo ""
    echo "Please install Python or use one of these alternatives:"
    echo ""
    echo "Option 1: Using Node.js"
    echo "  npx http-server -p 8000"
    echo ""
    echo "Option 2: Using PHP"
    echo "  php -S localhost:8000"
    echo ""
    echo "Option 3: Double-click index.html (basic mode)"
    exit 1
fi

