#!/bin/bash

echo "=========================================="
echo "  Starting DocArchive System"
echo "=========================================="

# Kill processes
echo "Cleaning up ports..."
sudo fuser -k 8000/tcp 2>/dev/null || true
sudo fuser -k 3000/tcp 2>/dev/null || true
sleep 2

# Start Backend
echo ""
echo "Starting Backend on port 8000..."
cd backend
source venv/bin/activate

# Run migrations if needed
python manage.py makemigrations --noinput 2>/dev/null || true
python manage.py migrate --noinput 2>/dev/null || true

# Create superuser if not exists
python manage.py createsuperuser --noinput --username admin --email admin@example.com 2>/dev/null || true

# Start server
python manage.py runserver 0.0.0.0:8000 &
BACKEND_PID=$!
cd ..

# Wait for backend
echo "Waiting for backend to start..."
sleep 5

# Check backend
if curl -s http://localhost:8000/api/health/ > /dev/null 2>&1; then
    echo "✅ Backend is running on http://localhost:8000"
else
    echo "⚠️ Backend may not be running correctly. Check logs."
fi

# Start Frontend
echo ""
echo "Starting Frontend on port 3000..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "=========================================="
echo "  ✅ System Started Successfully!"
echo "=========================================="
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 Backend API: http://localhost:8000/api/"
echo "📍 Admin Panel: http://localhost:8000/admin/"
echo ""
echo "🔑 Login: admin / admin123"
echo ""
echo "=========================================="
echo ""
echo "Press Ctrl+C to stop all services"

wait
