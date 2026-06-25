#!/bin/bash

echo "=========================================="
echo "  Fixing App Registration Issue"
echo "=========================================="

cd backend

# Activate virtual environment
source venv/bin/activate

# Create apps.py for all apps
for app in documents workflows signatures ai_services users; do
    if [ -d "$app" ]; then
        echo "Creating apps.py for $app..."
        cat > $app/apps.py << APPEOF
from django.apps import AppConfig

class ${app^}Config(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = '$app'
APPEOF
    fi
done

# Ensure __init__.py exists
for app in documents workflows signatures ai_services users; do
    touch $app/__init__.py
done

# Make migrations
echo "Creating migrations..."
python manage.py makemigrations --noinput

# Apply migrations
echo "Applying migrations..."
python manage.py migrate --noinput

echo "✅ Fix complete! Starting server..."
python manage.py runserver
