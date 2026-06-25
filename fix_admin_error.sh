#!/bin/bash

echo "=========================================="
echo "  Fixing Document Admin Error"
echo "=========================================="

cd backend
source venv/bin/activate

# Step 1: Update the admin file
echo "Updating admin configuration..."
cat > documents/admin.py << 'ADMINEOF'
from django.contrib import admin
from .models import Document

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'document_number', 'document_date', 'document_type', 'status', 'created_at']
    list_filter = ['document_type', 'status', 'is_archived']
    search_fields = ['title', 'document_number', 'description']
    readonly_fields = ['qr_code', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'document_number', 'document_date', 'document_type')
        }),
        ('File Information', {
            'fields': ('file_path', 'file_size', 'file_extension')
        }),
        ('QR Code', {
            'fields': ('qr_code',)
        }),
        ('AI Features', {
            'fields': ('extracted_text',)
        }),
        ('Status', {
            'fields': ('status', 'is_archived')
        }),
        ('Tracking', {
            'fields': ('uploaded_by', 'created_at', 'updated_at')
        }),
    )
ADMINEOF

echo "✅ Admin configuration updated"

# Step 2: Ensure model has correct fields
echo "Updating model..."
cat > documents/models.py << 'MODELEOF'
from django.db import models
from django.contrib.auth.models import User
import uuid

class Document(models.Model):
    DOCUMENT_TYPES = [
        ('INVOICE', 'Invoice'),
        ('CONTRACT', 'Contract'),
        ('REPORT', 'Report'),
        ('LETTER', 'Letter'),
        ('FORM', 'Form'),
        ('OTHER', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('PROCESSING', 'Processing'),
        ('INDEXED', 'Indexed'),
        ('FAILED', 'Failed'),
        ('SIGNED', 'Signed'),
        ('ARCHIVED', 'Archived'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=500)
    description = models.TextField(blank=True, null=True)
    document_number = models.CharField(max_length=100, unique=True)
    document_date = models.DateField()
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES, default='OTHER')
    file_path = models.FileField(upload_to='documents/%Y/%m/%d/', null=True, blank=True)
    file_size = models.BigIntegerField(default=0)
    file_extension = models.CharField(max_length=10, blank=True)
    qr_code = models.CharField(max_length=255, unique=True, blank=True, null=True)
    extracted_text = models.TextField(blank=True, null=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    is_archived = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.document_number} - {self.title}"
    
    def save(self, *args, **kwargs):
        if not self.qr_code:
            self.qr_code = f"DOC-{self.document_number}-{uuid.uuid4().hex[:8]}"
        super().save(*args, **kwargs)
MODELEOF

echo "✅ Model updated"

# Step 3: Create and apply migrations
echo "Creating migrations..."
python manage.py makemigrations documents --noinput

echo "Applying migrations..."
python manage.py migrate documents --noinput

# Step 4: Create superuser if needed
python manage.py createsuperuser --noinput --username admin --email admin@example.com 2>/dev/null || true

echo ""
echo "=========================================="
echo "  ✅ Fix Complete!"
echo "=========================================="
echo ""
echo "Starting server..."
python manage.py runserver
