#!/bin/bash

echo "========================================"
echo "Yalidine Backend Server Setup"
echo "========================================"
echo ""

echo "[1/4] Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install dependencies"
    exit 1
fi

echo ""
echo "[2/4] Checking .env file..."
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "Please edit .env with your database credentials"
    echo ""
    read -p "Press enter to continue..."
else
    echo ".env file already exists"
fi

echo ""
echo "[3/4] Database setup"
echo "Please ensure PostgreSQL is running and create database:"
echo "  createdb yalidine"
echo ""
echo "Then initialize schema:"
echo "  psql -d yalidine -f init-db.sql"
echo ""
read -p "Press enter when database is ready..."

echo ""
echo "[4/4] Starting development server..."
npm run dev
