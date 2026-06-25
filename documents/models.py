from django.db import models
from django.contrib.auth.models import User
import uuid

class Document(models.Model):
    # ... existing fields ...
    
    # Advanced AI fields (add these if needed)
    vector_embedding = models.JSONField(blank=True, null=True)
    extracted_metadata = models.JSONField(default=dict, blank=True)
    qr_code_image = models.ImageField(upload_to='qr_codes/', blank=True, null=True)
    archived_at = models.DateTimeField(blank=True, null=True)
    storage_location = models.CharField(max_length=500, blank=True)
    mime_type = models.CharField(max_length=100, blank=True)
    last_accessed = models.DateTimeField(blank=True, null=True)
    
    # ... rest of model ...
