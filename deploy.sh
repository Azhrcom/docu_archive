#!/bin/bash

echo "=========================================="
echo "  DocArchive Deployment"
echo "=========================================="

# Build frontend
echo "Building frontend..."
cd frontend
npm run build

# Copy build files
echo "Copying frontend build..."
cd ..
rm -rf backend/staticfiles/*
cp -r frontend/build/* backend/staticfiles/ 2>/dev/null || true

# Run migrations
echo "Running migrations..."
cd backend
source venv/bin/activate
python manage.py makemigrations --noinput
python manage.py migrate --noinput
python manage.py collectstatic --noinput

# Start server
echo "Starting server..."
python manage.py runserver 0.0.0.0:8000
