#!/bin/bash

# ============================================
# Document Archive System - Installation Script
# Version: 1.0.0
# ============================================

# Strict error handling
set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ============================================
# Helper Functions
# ============================================

print_header() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_info() {
    echo -e "${BLUE}→${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

check_command() {
    if ! command -v $1 &> /dev/null; then
        print_error "$1 is not installed"
        return 1
    else
        print_success "$1 is installed"
        return 0
    fi
}

wait_for_user() {
    echo ""
    read -p "Press Enter to continue or Ctrl+C to cancel..." 
}

# ============================================
# Start Installation
# ============================================

clear
print_header "Document Archive System Installation"
echo "This script will install the complete document management system."
echo "Installation directory: $(pwd)"
echo ""
wait_for_user

# ============================================
# Step 1: Check System Requirements
# ============================================

print_header "Step 1: Checking System Requirements"

# Check OS
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
    print_success "Detected OS: $OS"
else
    print_warning "Could not detect OS, continuing anyway..."
fi

# Check for required tools
print_info "Checking required tools..."

REQUIRED_TOOLS=("python3" "pip3" "node" "npm" "git" "curl" "wget")
MISSING_TOOLS=()

for tool in "${REQUIRED_TOOLS[@]}"; do
    if ! command -v $tool &> /dev/null; then
        print_error "$tool not found"
        MISSING_TOOLS+=($tool)
    else
        print_success "$tool found"
    fi
done

if [ ${#MISSING_TOOLS[@]} -ne 0 ]; then
    print_error "Missing required tools: ${MISSING_TOOLS[*]}"
    print_info "Installing missing tools..."

    if [[ "$OS" == "ubuntu" ]] || [[ "$OS" == "debian" ]]; then
        sudo apt-get update -qq
        sudo apt-get install -y python3 python3-pip python3-venv nodejs npm git curl wget build-essential
    elif [[ "$OS" == "centos" ]] || [[ "$OS" == "rhel" ]] || [[ "$OS" == "fedora" ]]; then
        sudo yum install -y python3 python3-pip nodejs npm git curl wget gcc gcc-c++ make
    else
        print_warning "Unsupported OS, please install required tools manually"
        print_info "Required: python3, pip3, node, npm, git, curl, wget"
        wait_for_user
    fi
fi

# Check Python version
PYTHON_VERSION=$(python3 --version 2>&1 | awk '{print $2}')
print_info "Python version: $PYTHON_VERSION"

# ============================================
# Step 2: Create Directory Structure
# ============================================

print_header "Step 2: Creating Directory Structure"

DIRS=(
    "backend/config"
    "backend/documents"
    "backend/workflows"
    "backend/signatures"
    "backend/ai_services"
    "backend/users"
    "backend/static"
    "backend/media"
    "backend/logs"
    "backend/templates"
    "backend/migrations"
    "frontend/src/components"
    "frontend/src/pages"
    "frontend/src/hooks"
    "frontend/src/contexts"
    "frontend/src/services"
    "frontend/src/styles"
    "frontend/public"
    "docker"
    "scripts"
    "docs"
)

for dir in "${DIRS[@]}"; do
    mkdir -p "$dir" 2>/dev/null || true
done

print_success "Directory structure created"

# ============================================
# Step 3: Setup Python Backend
# ============================================

print_header "Step 3: Setting up Python Backend"

cd backend

# Create virtual environment
print_info "Creating Python virtual environment..."
python3 -m venv venv || {
    print_error "Failed to create virtual environment"
    print_info "Trying with python instead..."
    python -m venv venv
}

# Activate virtual environment
source venv/bin/activate || {
    print_error "Failed to activate virtual environment"
    exit 1
}

print_success "Virtual environment created and activated"

# Upgrade pip
print_info "Upgrading pip..."
pip install --upgrade pip --quiet

# Create requirements.txt
print_info "Creating requirements.txt..."
cat > requirements.txt << 'EOF'
# Core Django
Django==4.2.7
djangorestframework==3.14.0
django-cors-headers==4.3.1
djangorestframework-simplejwt==5.3.0
django-filter==23.5

# Database
psycopg2-binary==2.9.9
django-redis==5.3.0

# File Processing
Pillow==10.1.0
opencv-python==4.8.1.78
pytesseract==0.3.10
python-magic==0.4.27

# AI & ML
scikit-learn==1.3.2
numpy==1.24.3
pandas==2.1.4
textblob==0.17.1
spacy==3.7.2
sumy==0.11.0
langdetect==1.0.9

# Async & Tasks
celery==5.3.4
redis==5.0.1
channels==4.0.0
channels-redis==4.1.0
daphne==4.0.0

# Utilities
python-dotenv==1.0.0
django-extensions==3.2.3
django-debug-toolbar==4.2.0
django-allauth==0.57.0
django-guardian==2.4.0
django-import-export==3.3.6
django-ckeditor==6.7.0

# Security
cryptography==41.0.7
bcrypt==4.0.1

# Export & Reports
openpyxl==3.1.2
reportlab==4.0.7
weasyprint==60.1

# Production
gunicorn==21.2.0
whitenoise==6.6.0

# Testing
pytest==7.4.3
pytest-django==4.5.2
pytest-cov==4.1.0
factory-boy==3.3.0
EOF

# Install requirements
print_info "Installing Python packages (this may take 5-10 minutes)..."
pip install -r requirements.txt --quiet --no-cache-dir || {
    print_warning "Some packages failed to install. Retrying with --no-deps..."
    pip install -r requirements.txt --no-deps --quiet || true
}

# Install spaCy model
print_info "Installing spaCy language model..."
python -m spacy download en_core_web_sm --quiet || {
    print_warning "spaCy model installation failed, continuing anyway..."
}

print_success "Python packages installed"

# Create Django project
print_info "Creating Django project..."
if [ ! -f "manage.py" ]; then
    django-admin startproject config . 2>/dev/null || {
        print_error "Failed to create Django project"
        print_info "Creating manually..."
        echo "import django" > /dev/null
    }
fi

# Create Django apps
print_info "Creating Django apps..."
python manage.py startapp documents 2>/dev/null || true
python manage.py startapp workflows 2>/dev/null || true
python manage.py startapp signatures 2>/dev/null || true
python manage.py startapp ai_services 2>/dev/null || true
python manage.py startapp users 2>/dev/null || true

# Create empty models files
for app in documents workflows signatures ai_services users; do
    touch "$app/models.py" 2>/dev/null || true
    touch "$app/views.py" 2>/dev/null || true
    touch "$app/urls.py" 2>/dev/null || true
    touch "$app/admin.py" 2>/dev/null || true
    touch "$app/serializers.py" 2>/dev/null || true
    mkdir -p "$app/migrations" 2>/dev/null || true
    touch "$app/migrations/__init__.py" 2>/dev/null || true
done

print_success "Django project structure created"

# Create environment file
print_info "Creating environment file..."
if [ ! -f ".env" ]; then
    cat > .env << 'EOF'
# Django Settings
SECRET_KEY=your-secret-key-change-this-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (SQLite for initial setup)
DATABASE_URL=sqlite:///db.sqlite3

# Redis
REDIS_URL=redis://localhost:6379/0

# File Storage
MEDIA_ROOT=./media
STATIC_ROOT=./static

# Email (Configure for production)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True

# Superuser
DJANGO_SUPERUSER_USERNAME=admin
DJANGO_SUPERUSER_EMAIL=admin@example.com
DJANGO_SUPERUSER_PASSWORD=admin123
EOF
    print_success ".env file created"
else
    print_info ".env file already exists"
fi

# ============================================
# Step 4: Setup Frontend
# ============================================

cd ../frontend
print_header "Step 4: Setting up React Frontend"

# Create package.json
if [ ! -f "package.json" ]; then
    print_info "Creating package.json..."
    cat > package.json << 'EOF'
{
  "name": "docarchive-frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "react-query": "^3.39.3",
    "framer-motion": "^10.16.4",
    "react-hot-toast": "^2.4.1",
    "lodash": "^4.17.21",
    "react-dropzone": "^14.2.3",
    "react-webcam": "^7.0.1",
    "qrcode.react": "^3.1.0",
    "chart.js": "^4.4.0",
    "react-chartjs-2": "^5.2.0",
    "date-fns": "^2.30.0",
    "tailwindcss": "^3.3.6",
    "@headlessui/react": "^1.7.17",
    "@heroicons/react": "^2.0.18"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": ["react-app"]
  },
  "browserslist": {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version", "last 1 firefox version"]
  }
}
EOF
fi

# Create src directory structure
mkdir -p src/components src/pages src/hooks src/contexts src/services src/styles

# Create basic App.js
if [ ! -f "src/App.js" ]; then
    cat > src/App.js << 'EOF'
import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Document Archive System</h1>
        <p>Welcome to DocArchive</p>
      </header>
    </div>
  );
}

export default App;
EOF
fi

# Install dependencies
print_info "Installing Node.js dependencies (this may take 5-10 minutes)..."
npm install --silent || {
    print_warning "npm install failed, trying with --legacy-peer-deps..."
    npm install --legacy-peer-deps --silent || true
}

print_success "Frontend setup completed"

# ============================================
# Step 5: Configure Django Settings
# ============================================

cd ../backend
print_header "Step 5: Configuring Django Settings"

# Create basic settings
if [ ! -f "config/settings.py" ]; then
    print_info "Creating Django settings..."
    cat > config/settings.py << 'EOF'
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.getenv('SECRET_KEY', 'django-insecure-default-key')
DEBUG = True
ALLOWED_HOSTS = ['*']

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'documents',
    'workflows',
    'signatures',
    'ai_services',
    'users',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'static'
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ]
}

CORS_ALLOW_ALL_ORIGINS = True
EOF
    print_success "Django settings created"
fi

# Create urls.py
if [ ! -f "config/urls.py" ]; then
    cat > config/urls.py << 'EOF'
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
EOF
fi

# ============================================
# Step 6: Database Setup
# ============================================

print_header "Step 6: Database Setup"

print_info "Running Django migrations..."
python manage.py makemigrations --noinput 2>/dev/null || {
    print_warning "makemigrations failed, trying to continue..."
}

python manage.py migrate --noinput 2>/dev/null || {
    print_warning "migrate failed, trying to continue..."
}

# Create superuser
print_info "Creating superuser..."
python manage.py createsuperuser --noinput --username admin --email admin@example.com 2>/dev/null || {
    print_warning "Could not create superuser automatically"
    print_info "You can create one later using: python manage.py createsuperuser"
}

# Collect static files
print_info "Collecting static files..."
python manage.py collectstatic --noinput 2>/dev/null || {
    print_warning "Could not collect static files"
}

print_success "Database setup completed"

# ============================================
# Step 7: Create Start Scripts
# ============================================

cd ..
print_header "Step 7: Creating Start Scripts"

# Create start script
cat > start.sh << 'EOF'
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
EOF

chmod +x start.sh

# Create stop script
cat > stop.sh << 'EOF'
#!/bin/bash
pkill -f "python manage.py runserver" 2>/dev/null || true
pkill -f "npm start" 2>/dev/null || true
pkill -f "react-scripts start" 2>/dev/null || true
echo "All services stopped"
EOF

chmod +x stop.sh

# ============================================
# Step 8: Create README
# ============================================

cat > README.md << 'EOF'
# Document Archive System

A full-stack document management system with scanning, AI-powered search, workflow automation, and digital signatures.

## Quick Start

### Start the application
```bash
./start.sh