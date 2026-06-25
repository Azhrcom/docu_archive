from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
import uuid
import os

class Document(models.Model):
    """Complete Document Model with all professional features"""
    
    DOCUMENT_TYPES = [
        ('INVOICE', 'Invoice'),
        ('CONTRACT', 'Contract'),
        ('REPORT', 'Report'),
        ('LETTER', 'Letter'),
        ('FORM', 'Form'),
        ('PRESENTATION', 'Presentation'),
        ('SPREADSHEET', 'Spreadsheet'),
        ('IMAGE', 'Image'),
        ('VIDEO', 'Video'),
        ('OTHER', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('PENDING', 'Pending'),
        ('PROCESSING', 'Processing'),
        ('INDEXED', 'Indexed'),
        ('REVIEW', 'Under Review'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('SIGNED', 'Signed'),
        ('ARCHIVED', 'Archived'),
    ]
    
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent'),
    ]
    
    # Basic Information
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=500, help_text="Document title/name")
    description = models.TextField(blank=True, null=True)
    
    # Document Metadata
    document_number = models.CharField(max_length=100, unique=True)
    document_date = models.DateField()
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES, default='OTHER')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='MEDIUM')
    
    # File Storage
    file_path = models.FileField(upload_to='documents/%Y/%m/%d/', null=True, blank=True)
    file_size = models.BigIntegerField(default=0)
    file_extension = models.CharField(max_length=10, blank=True)
    mime_type = models.CharField(max_length=100, blank=True)
    
    # Storage Location (for external drives)
    storage_location = models.CharField(max_length=500, blank=True)
    
    # QR Code
    qr_code = models.CharField(max_length=255, unique=True, blank=True, null=True)
    qr_code_image = models.ImageField(upload_to='qr_codes/', blank=True, null=True)
    
    # AI Features
    extracted_text = models.TextField(blank=True, null=True)
    vector_embedding = models.JSONField(blank=True, null=True)
    extracted_metadata = models.JSONField(default=dict, blank=True)
    summary = models.TextField(blank=True, null=True)
    keywords = models.JSONField(default=list, blank=True)
    
    # Tracking
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='uploaded_documents')
    last_modified_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='modified_documents')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_accessed = models.DateTimeField(null=True, blank=True)
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    is_archived = models.BooleanField(default=False)
    archived_at = models.DateTimeField(null=True, blank=True)
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    
    # Version Control
    version = models.IntegerField(default=1)
    is_latest_version = models.BooleanField(default=True)
    parent_document = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True)
    
    # Security
    is_confidential = models.BooleanField(default=False)
    encryption_key = models.CharField(max_length=255, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['document_number']),
            models.Index(fields=['document_date']),
            models.Index(fields=['qr_code']),
            models.Index(fields=['title']),
            models.Index(fields=['status']),
            models.Index(fields=['document_type']),
            models.Index(fields=['created_at']),
            models.Index(fields=['uploaded_by']),
            models.Index(fields=['priority']),
        ]
    
    def __str__(self):
        return f"{self.document_number} - {self.title}"
    
    def save(self, *args, **kwargs):
        if not self.qr_code:
            self.qr_code = f"DOC-{self.document_number}-{uuid.uuid4().hex[:8]}"
        if not self.document_number:
            self.document_number = f"DOC-{timezone.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"
        super().save(*args, **kwargs)
    
    def get_file_size_display(self):
        """Return human readable file size"""
        if self.file_size < 1024:
            return f"{self.file_size} B"
        elif self.file_size < 1024 * 1024:
            return f"{self.file_size / 1024:.1f} KB"
        elif self.file_size < 1024 * 1024 * 1024:
            return f"{self.file_size / (1024 * 1024):.1f} MB"
        else:
            return f"{self.file_size / (1024 * 1024 * 1024):.1f} GB"


class DocumentCategory(models.Model):
    """Categories for organizing documents"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    color = models.CharField(max_length=7, default='#007bff')
    icon = models.CharField(max_length=50, blank=True)
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['name']
    
    def __str__(self):
        return self.name


class DocumentTag(models.Model):
    """Tags for documents"""
    name = models.CharField(max_length=50, unique=True)
    color = models.CharField(max_length=7, default='#6c757d')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name


class DocumentTagRelation(models.Model):
    """Many-to-many relationship between documents and tags"""
    document = models.ForeignKey(Document, on_delete=models.CASCADE, related_name='tags')
    tag = models.ForeignKey(DocumentTag, on_delete=models.CASCADE)
    added_at = models.DateTimeField(auto_now_add=True)
    added_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    
    class Meta:
        unique_together = ['document', 'tag']


class DocumentComment(models.Model):
    """Comments on documents"""
    document = models.ForeignKey(Document, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField()
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_edited = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['created_at']
    
    def __str__(self):
        return f"Comment by {self.user.username} on {self.document.title}"


class DocumentVersion(models.Model):
    """Version history for documents"""
    document = models.ForeignKey(Document, on_delete=models.CASCADE, related_name='versions')
    version_number = models.IntegerField()
    title = models.CharField(max_length=500)
    file_path = models.FileField(upload_to='documents/versions/%Y/%m/%d/')
    file_size = models.BigIntegerField()
    changes_summary = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_current = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-version_number']
        unique_together = ['document', 'version_number']
    
    def __str__(self):
        return f"{self.document.document_number} - v{self.version_number}"
