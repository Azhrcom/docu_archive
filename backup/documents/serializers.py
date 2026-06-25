from rest_framework import serializers
from .models import Document, DocumentCategory, DocumentTag, DocumentComment, DocumentVersion
from django.contrib.auth.models import User

class DocumentSerializer(serializers.ModelSerializer):
    """Complete Document Serializer"""
    uploaded_by_username = serializers.CharField(source='uploaded_by.username', read_only=True)
    file_size_display = serializers.CharField(source='get_file_size_display', read_only=True)
    
    class Meta:
        model = Document
        fields = [
            'id', 'title', 'description', 'document_number', 'document_date',
            'document_type', 'priority', 'file_path', 'file_size', 'file_extension',
            'mime_type', 'storage_location', 'qr_code', 'qr_code_image',
            'extracted_text', 'summary', 'keywords', 'uploaded_by',
            'uploaded_by_username', 'last_modified_by', 'created_at',
            'updated_at', 'last_accessed', 'status', 'is_archived',
            'archived_at', 'version', 'is_confidential', 'file_size_display'
        ]
        read_only_fields = [
            'id', 'qr_code', 'qr_code_image', 'created_at', 'updated_at',
            'uploaded_by', 'last_modified_by', 'version'
        ]

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentCategory
        fields = '__all__'

class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentTag
        fields = '__all__'

class CommentSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = DocumentComment
        fields = ['id', 'document', 'user', 'user_username', 'content', 'parent', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

class VersionSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = DocumentVersion
        fields = '__all__'
        read_only_fields = ['id', 'created_at']
