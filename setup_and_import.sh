#!/bin/bash

# FIFA 2026 Players - Setup and Import Script
# This script installs dependencies and imports players to Supabase

set -e

echo "======================================"
echo "FIFA 2026 PLAYERS - SETUP & IMPORT"
echo "======================================"

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo "❌ ERROR: .env file not found"
    echo ""
    echo "📝 Instructions:"
    echo "  1. Copy .env.example to .env:"
    echo "     cp .env.example .env"
    echo ""
    echo "  2. Open .env and add your Supabase credentials:"
    echo "     - SUPABASE_URL: from https://app.supabase.com → Your Project → Settings → API → Project URL"
    echo "     - SUPABASE_KEY: from https://app.supabase.com → Your Project → Settings → API → anon public"
    echo ""
    echo "  3. Run this script again:"
    echo "     ./setup_and_import.sh"
    echo ""
    exit 1
fi

# Check if credentials are set
if ! grep -q "SUPABASE_URL=https://" .env || ! grep -q "SUPABASE_KEY=eyJ" .env; then
    echo ""
    echo "⚠️ ERROR: Credentials not properly configured in .env"
    echo "  Make sure SUPABASE_URL and SUPABASE_KEY are set correctly"
    exit 1
fi

echo "✅ .env file found and configured"

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ ERROR: Python 3 not found"
    echo "  Install Python 3 from https://www.python.org/downloads/"
    exit 1
fi

echo "✅ Python 3 found"

# Install required packages
echo ""
echo "📦 Installing Python dependencies..."
pip install -q python-dotenv supabase 2>/dev/null || {
    echo "⚠️ Some packages may have failed to install"
    echo "   Try manually: pip install python-dotenv supabase"
}

echo "✅ Dependencies installed"

# Run import script
echo ""
echo "🚀 Starting import process..."
echo ""

python3 import_players_to_supabase.py

exit_code=$?

echo ""
if [ $exit_code -eq 0 ]; then
    echo "======================================"
    echo "✅ IMPORT COMPLETED SUCCESSFULLY!"
    echo "======================================"
    echo ""
    echo "📊 Next steps:"
    echo "  1. Check Supabase Dashboard → footballers_profiles table"
    echo "  2. Verify 404 players are loaded"
    echo "  3. Check that calculated_value and value_category are populated"
    echo ""
else
    echo "======================================"
    echo "❌ IMPORT FAILED"
    echo "======================================"
    echo ""
    echo "⚠️ Check the error messages above"
    echo "   Common issues:"
    echo "   - Invalid SUPABASE_URL or SUPABASE_KEY in .env"
    echo "   - Network connectivity issues"
    echo "   - Table footballers_profiles doesn't exist"
    echo ""
fi

exit $exit_code
