import magic
from django.conf import settings
from django.core.exceptions import ValidationError

def validate_file_size(file):
    if file.size > settings.MAX_UPLOAD_SIZE:
        raise ValidationError(f'File size exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE / 1048576}MB')

def validate_file_type(file):
    allowed_types = [
        'application/pdf', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'text/plain', 'text/csv', 'application/zip',
        'application/json', 'application/xml', 'text/xml',
    ]
    file_mime = magic.from_buffer(file.read(1024), mime=True)
    file.seek(0)
    if file_mime not in allowed_types:
        raise ValidationError(f'File type {file_mime} is not allowed')

def get_file_icon(file_type):
    icon_map = {
        'pdf': 'file-pdf', 'doc': 'file-word', 'docx': 'file-word',
        'xls': 'file-excel', 'xlsx': 'file-excel',
        'ppt': 'file-powerpoint', 'pptx': 'file-powerpoint',
        'jpg': 'file-image', 'jpeg': 'file-image', 'png': 'file-image',
        'gif': 'file-image', 'webp': 'file-image', 'svg': 'file-image',
        'txt': 'file-text', 'csv': 'file-csv',
        'zip': 'file-archive', 'json': 'file-code', 'xml': 'file-code',
    }
    return icon_map.get(file_type.lower(), 'file')
