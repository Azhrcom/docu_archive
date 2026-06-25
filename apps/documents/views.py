from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.contrib.auth.mixins import LoginRequiredMixin
from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger
from django.db.models import Q, Count, Sum
from django.shortcuts import render, redirect, get_object_or_404
from django.views.decorators.http import require_POST
from django.views.generic import ListView, DetailView, CreateView, UpdateView, DeleteView
from django.urls import reverse_lazy
from django.http import JsonResponse
from .models import Document, Category, Tag
from .forms import DocumentUploadForm, DocumentEditForm, DocumentSearchForm, CategoryForm
from .utils import get_file_icon

@login_required
def dashboard(request):
    user = request.user
    total_docs = Document.objects.filter(owner=user).count()
    total_size = Document.objects.filter(owner=user).aggregate(total=Sum('file_size'))['total'] or 0
    recent_docs = Document.objects.filter(owner=user).order_by('-updated_at')[:5]
    favorite_docs = Document.objects.filter(owner=user, is_favorite=True)[:5]
    categories = Category.objects.annotate(doc_count=Count('documents', filter=Q(documents__owner=user)))
    file_types = Document.objects.filter(owner=user).values('file_type').annotate(count=Count('id')).order_by('-count')
    
    context = {
        'total_docs': total_docs, 'total_size': total_size,
        'recent_docs': recent_docs, 'favorite_docs': favorite_docs,
        'categories': categories, 'file_types': file_types,
        'page_title': 'Dashboard'
    }
    return render(request, 'documents/dashboard.html', context)

class DocumentListView(LoginRequiredMixin, ListView):
    model = Document
    template_name = 'documents/document_list.html'
    context_object_name = 'documents'
    paginate_by = 20

    def get_queryset(self):
        queryset = Document.objects.filter(owner=self.request.user)
        q = self.request.GET.get('q', '')
        if q:
            queryset = queryset.filter(
                Q(title__icontains=q) | Q(description__icontains=q) |
                Q(tags__name__icontains=q) | Q(file_type__icontains=q)
            ).distinct()
        
        file_type = self.request.GET.get('file_type', '')
        if file_type:
            if file_type == 'image':
                queryset = queryset.filter(file_type__in=['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'])
            else:
                queryset = queryset.filter(file_type=file_type)
        
        category = self.request.GET.get('category', '')
        if category:
            queryset = queryset.filter(category_id=category)
        
        status = self.request.GET.get('status', '')
        if status:
            queryset = queryset.filter(status=status)
        
        sort = self.request.GET.get('sort', '-updated_at')
        allowed_sorts = ['title', '-title', 'created_at', '-created_at', 'updated_at', '-updated_at']
        if sort in allowed_sorts:
            queryset = queryset.order_by(sort)
        
        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['search_form'] = DocumentSearchForm(self.request.GET)
        context['categories'] = Category.objects.all()
        context['page_title'] = 'My Documents'
        return context

class DocumentDetailView(LoginRequiredMixin, DetailView):
    model = Document
    template_name = 'documents/document_detail.html'
    context_object_name = 'document'

    def get_queryset(self):
        return Document.objects.filter(owner=self.request.user)

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = self.object.title
        return context

class DocumentUploadView(LoginRequiredMixin, CreateView):
    model = Document
    form_class = DocumentUploadForm
    template_name = 'documents/upload.html'
    success_url = reverse_lazy('documents:list')

    def form_valid(self, form):
        form.instance.owner = self.request.user
        response = super().form_valid(form)
        
        # Handle tags
        tags_input = form.cleaned_data.get('tags_input', '')
        if tags_input:
            tag_names = [t.strip() for t in tags_input.split(',') if t.strip()]
            for tag_name in tag_names:
                tag, created = Tag.objects.get_or_create(name=tag_name)
                self.object.tags.add(tag)
        
        messages.success(self.request, f'Document "{self.object.title}" uploaded successfully!')
        return response

class DocumentUpdateView(LoginRequiredMixin, UpdateView):
    model = Document
    form_class = DocumentEditForm
    template_name = 'documents/document_edit.html'

    def get_queryset(self):
        return Document.objects.filter(owner=self.request.user)

    def get_success_url(self):
        return reverse_lazy('documents:detail', kwargs={'pk': self.object.pk})

    def form_valid(self, form):
        messages.success(self.request, f'Document "{self.object.title}" updated!')
        return super().form_valid(form)

class DocumentDeleteView(LoginRequiredMixin, DeleteView):
    model = Document
    template_name = 'documents/document_confirm_delete.html'
    success_url = reverse_lazy('documents:list')

    def get_queryset(self):
        return Document.objects.filter(owner=self.request.user)

    def delete(self, request, *args, **kwargs):
        document = self.get_object()
        messages.success(request, f'Document "{document.title}" deleted.')
        return super().delete(request, *args, **kwargs)

@login_required
@require_POST
def toggle_favorite(request, pk):
    document = get_object_or_404(Document, pk=pk, owner=request.user)
    document.is_favorite = not document.is_favorite
    document.save()
    return JsonResponse({'status': 'success', 'is_favorite': document.is_favorite})

@login_required
def search_documents(request):
    search_form = DocumentSearchForm(request.GET)
    documents = Document.objects.filter(owner=request.user)
    
    if search_form.is_valid():
        q = search_form.cleaned_data.get('q')
        if q:
            documents = documents.filter(
                Q(title__icontains=q) | Q(description__icontains=q)
            )
    
    paginator = Paginator(documents, 20)
    page = request.GET.get('page', 1)
    try:
        documents = paginator.page(page)
    except (PageNotAnInteger, EmptyPage):
        documents = paginator.page(1)
    
    return render(request, 'documents/partials/search_results.html', {
        'documents': documents, 'search_query': search_form.cleaned_data.get('q', '')
    })
