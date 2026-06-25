#!/bin/bash

echo "=========================================="
echo "  Complete Fix for Document Archive"
echo "=========================================="

# Create all directories
echo "Creating directory structure..."
mkdir -p documents workflows signatures ai_services users
mkdir -p config templates staticfiles media static logs

# Create __init__.py files
touch documents/__init__.py workflows/__init__.py signatures/__init__.py ai_services/__init__.py users/__init__.py
touch config/__init__.py

# Create app files
for app in documents workflows signatures ai_services users; do
    touch $app/models.py $app/views.py $app/urls.py $app/admin.py $app/serializers.py $app/apps.py
    mkdir -p $app/migrations
    touch $app/migrations/__init__.py
done

# Activate virtual environment and install packages
cd backend
source venv/bin/activate

echo "Installing packages..."
pip install --upgrade pip
pip install django djangorestframework django-cors-headers pillow python-decouple

echo "Running migrations..."
python manage.py makemigrations --noinput
python manage.py migrate --noinput

echo "Creating superuser..."
python manage.py createsuperuser --noinput --username admin --email admin@example.com 2>/dev/null || true

echo "Starting server..."
python manage.py runserver 0.0.0.0:8000
