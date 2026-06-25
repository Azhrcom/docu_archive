from django.contrib import admin
from .models import UserProfile

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'storage_used', 'storage_limit', 'created_at')
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('storage_used',)
