#!/bin/bash

echo "=========================================="
echo "  Fixing Admin Login"
echo "=========================================="

cd backend
source venv/bin/activate

# Check if admin exists
echo "Checking admin user..."
python manage.py shell << PYTHON
from django.contrib.auth.models import User
import sys

try:
    admin = User.objects.get(username='admin')
    print(f"✓ Admin user exists: {admin.username}")
    print(f"  Email: {admin.email}")
    print(f"  Superuser: {admin.is_superuser}")
    print(f"  Staff: {admin.is_staff}")
    
    # Set password
    admin.set_password('admin123')
    admin.save()
    print("✓ Password reset to: admin123")
    
except User.DoesNotExist:
    print("✗ Admin user does not exist")
    print("Creating new admin user...")
    
    User.objects.create_superuser(
        username='admin',
        email='admin@example.com',
        password='admin123'
    )
    print("✓ Admin user created!")
    print("  Username: admin")
    print("  Password: admin123")
    
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)

print("\n========================================")
print("  Login Credentials")
print("========================================")
print("  Username: admin")
print("  Password: admin123")
print("========================================")
PYTHON

echo ""
echo "Now try logging in at: http://localhost:8000/admin/"
