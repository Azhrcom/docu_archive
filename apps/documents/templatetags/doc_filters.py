from django import template
from ..utils import get_file_icon

register = template.Library()

@register.filter
def file_icon(file_type):
    return get_file_icon(file_type)

@register.filter
def filesizeformat(bytes):
    """Convert bytes to human readable format"""
    try:
        bytes = float(bytes)
    except (TypeError, ValueError):
        return "0 B"
    
    for unit in ['B', 'KB', 'MB', 'GB']:
        if bytes < 1024.0:
            return f"{bytes:.1f} {unit}"
        bytes /= 1024.0
    return f"{bytes:.1f} TB"
