from django import forms
from .models import Document, Category, Tag
from .utils import validate_file_size, validate_file_type

class DocumentUploadForm(forms.ModelForm):
    tags_input = forms.CharField(required=False, help_text='Enter tags separated by commas',
        widget=forms.TextInput(attrs={'placeholder': 'e.g., important, report, 2024', 'class': 'form-input'}))

    class Meta:
        model = Document
        fields = ['title', 'description', 'file', 'category', 'status', 'document_date']
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-input', 'placeholder': 'Enter document title'}),
            'description': forms.Textarea(attrs={'rows': 3, 'class': 'form-textarea'}),
            'category': forms.Select(attrs={'class': 'form-select'}),
            'status': forms.Select(attrs={'class': 'form-select'}),
            'document_date': forms.DateInput(attrs={'type': 'date', 'class': 'form-input'}),
            'file': forms.FileInput(attrs={'class': 'form-file-input'}),
        }

    def clean_file(self):
        file = self.cleaned_data.get('file')
        if file:
            validate_file_size(file)
            validate_file_type(file)
        return file

class DocumentEditForm(forms.ModelForm):
    tags_input = forms.CharField(required=False, help_text='Enter tags separated by commas')

    class Meta:
        model = Document
        fields = ['title', 'description', 'category', 'status', 'is_favorite', 'is_important', 'document_date']
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-input'}),
            'description': forms.Textarea(attrs={'rows': 3, 'class': 'form-textarea'}),
            'category': forms.Select(attrs={'class': 'form-select'}),
            'status': forms.Select(attrs={'class': 'form-select'}),
            'document_date': forms.DateInput(attrs={'type': 'date', 'class': 'form-input'}),
        }

class DocumentSearchForm(forms.Form):
    q = forms.CharField(required=False, widget=forms.TextInput(attrs={
        'class': 'form-input', 'placeholder': 'Search documents...',
        'hx-get': '', 'hx-trigger': 'keyup changed delay:500ms',
        'hx-target': '#search-results', 'hx-indicator': '#search-indicator'
    }))
    file_type = forms.ChoiceField(required=False, choices=[('', 'All Types')] + [
        ('pdf', 'PDF'), ('docx', 'Word'), ('xlsx', 'Excel'),
        ('pptx', 'PowerPoint'), ('image', 'Images'), ('text', 'Text'),
    ], widget=forms.Select(attrs={'class': 'form-select'}))
    category = forms.ModelChoiceField(required=False, queryset=Category.objects.all(),
        empty_label='All Categories', widget=forms.Select(attrs={'class': 'form-select'}))
    status = forms.ChoiceField(required=False, choices=[('', 'All Status')] + Document.Status.choices,
        widget=forms.Select(attrs={'class': 'form-select'}))

class CategoryForm(forms.ModelForm):
    class Meta:
        model = Category
        fields = ['name', 'description', 'color', 'icon']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-input'}),
            'description': forms.Textarea(attrs={'rows': 2, 'class': 'form-textarea'}),
            'color': forms.TextInput(attrs={'type': 'color', 'class': 'form-color'}),
        }
