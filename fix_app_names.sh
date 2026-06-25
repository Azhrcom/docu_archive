#!/bin/bash

echo "=========================================="
echo "  Fixing App Name Conflicts"
echo "=========================================="

cd backend
source venv/bin/activate

# Define app mappings
declare -A app_map=(
    ["documents"]="document_management"
    ["workflows"]="workflow_engine"
    ["signatures"]="signature_management"
    ["ai_services"]="ai_analysis"
    ["users"]="user_management"
)

# Create apps with unique names
for app in "${!app_map[@]}"; do
    new_name="${app_map[$app]}"
    if [ ! -d "$app" ] && [ ! -d "$new_name" ]; then
        echo "Creating $new_name..."
        python manage.py startapp $new_name
        # Create symlink for convenience
        ln -sf $new_name $app 2>/dev/null || true
    elif [ -d "$app" ]; then
        echo "✅ $app already exists"
    elif [ -d "$new_name" ]; then
        echo "✅ $new_name already exists"
        ln -sf $new_name $app 2>/dev/null || true
    fi
done

# Create necessary directories for existing apps
for app in documents workflows signatures ai_services users; do
    if [ -d "$app" ]; then
        mkdir -p $app/migrations
        touch $app/migrations/__init__.py 2>/dev/null || true
        touch $app/__init__.py 2>/dev/null || true
        touch $app/models.py 2>/dev/null || true
        touch $app/views.py 2>/dev/null || true
        touch $app/urls.py 2>/dev/null || true
        touch $app/admin.py 2>/dev/null || true
        touch $app/apps.py 2>/dev/null || true
        touch $app/serializers.py 2>/dev/null || true
        echo "✅ Created files for $app"
    fi
done

echo ""
echo "=========================================="
echo "  ✅ App Setup Complete!"
echo "=========================================="
echo ""
echo "Existing apps:"
ls -la | grep -E "documents|workflows|signatures|ai_services|users|document_management|workflow_engine|signature_management|ai_analysis|user_management"

