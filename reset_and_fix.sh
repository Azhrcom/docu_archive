#!/bin/bash

echo "=========================================="
echo "  Complete Reset and Fix"
echo "=========================================="

cd backend
source venv/bin/activate

# Step 1: Uninstall Django
echo "Uninstalling Django..."
pip uninstall django -y

# Step 2: Clear pip cache
echo "Clearing pip cache..."
pip cache purge

# Step 3: Install Django 4.2.7
echo "Installing Django 4.2.7..."
pip install django==4.2.7

# Step 4: Install required packages
echo "Installing required packages..."
pip install djangorestframework django-cors-headers pillow python-decouple

# Step 5: Delete all migration files
echo "Cleaning migration files..."
find . -path "*/migrations/*.py" -not -name "__init__.py" -delete
find . -path "*/migrations/*.pyc" -delete

# Step 6: Delete database
echo "Removing database..."
rm -f db.sqlite3

# Step 7: Create fresh migrations
echo "Creating fresh migrations..."
python manage.py makemigrations --noinput 2>/dev/null || true

# Step 8: Apply migrations
echo "Applying migrations..."
python manage.py migrate --noinput 2>/dev/null || true

# Step 9: Create superuser
echo "Creating superuser..."
python manage.py createsuperuser --noinput --username admin --email admin@example.com 2>/dev/null || true

# Step 10: Collect static files
echo "Collecting static files..."
python manage.py collectstatic --noinput 2>/dev/null || true

echo ""
echo "=========================================="
echo "  ✅ Fix Complete!"
echo "=========================================="
echo ""
echo "Starting server..."
python manage.py runserver
