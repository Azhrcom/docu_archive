#!/bin/bash
cd backend
source venv/bin/activate
python manage.py runserver 0.0.0.0:8000 &
echo "Django server started on http://localhost:8000"
cd ../frontend
npm start &
echo "React frontend started on http://localhost:3000"
echo ""
echo "Access the application:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend API: http://localhost:8000/api/"
echo "  - Admin Panel: http://localhost:8000/admin/"
echo ""
echo "Press Ctrl+C to stop all services"
wait
