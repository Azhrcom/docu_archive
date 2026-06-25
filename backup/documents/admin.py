from django.contrib import admin
from .models import Document

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    # Simple configuration with only existing fields
    list_display = ['title', 'document_number', 'created_at']
    search_fields = ['title', 'document_number']
    readonly_fields = ['created_at', 'updated_at']
    
    # Use a simple fieldset with only existing fields
    fields = ['title', 'description', 'document_number', 'document_date', 
              'document_type', 'file_path', 'file_size', 'file_extension',
              'qr_code', 'extracted_text', 'status', 'is_archived']
