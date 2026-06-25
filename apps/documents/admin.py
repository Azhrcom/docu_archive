from django.contrib import admin
from .models import Document, Category, Tag, DocumentShare, DocumentVersion

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'color', 'created_at')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name',)

@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'created_at')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name',)

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'owner', 'file_type', 'file_size_display', 'status', 'created_at')
    list_filter = ('status', 'file_type', 'category')
    search_fields = ('title', 'description', 'owner__username')
    readonly_fields = ('file_size', 'file_type')
    list_select_related = ('owner', 'category')

@admin.register(DocumentShare)
class DocumentShareAdmin(admin.ModelAdmin):
    list_display = ('document', 'shared_by', 'shared_with', 'permission', 'created_at')
    list_filter = ('permission',)

@admin.register(DocumentVersion)
class DocumentVersionAdmin(admin.ModelAdmin):
    list_display = ('document', 'version_number', 'created_by', 'created_at')
