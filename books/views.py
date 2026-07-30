from rest_framework import viewsets, filters, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from django.db.models.deletion import ProtectedError
from .models import Category, Book
from .serializers import CategorySerializer, BookSerializer
from permissions import IsAdminRole


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminRole()]
        return [permissions.IsAuthenticated()]
    
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']
    pagination_class = None  # Return all categories for dropdown selection

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.books.exists():
            return Response(
                {'detail': 'Cannot delete category that still has books. Move or delete books first.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': 'Cannot delete category in use.'},
                status=status.HTTP_400_BAD_REQUEST
            )


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all().select_related('category')
    serializer_class = BookSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminRole()]
        return [permissions.IsAuthenticated()]

    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'author', 'isbn', 'publisher', 'shelf_number']
    ordering_fields = ['title', 'publication_year', 'available_copies', 'created_at']

    def get_queryset(self):
        queryset = super().get_queryset()
        category_id = self.request.query_params.get('category')
        status_param = self.request.query_params.get('status')
        shelf = self.request.query_params.get('shelf_number')

        if category_id:
            queryset = queryset.filter(category_id=category_id)
        if status_param:
            queryset = queryset.filter(status=status_param)
        if shelf:
            queryset = queryset.filter(shelf_number__icontains=shelf)

        return queryset

    def perform_update(self, serializer):
        instance = serializer.instance
        active_loans = instance.issues.filter(status='Issued').count()
        total = serializer.validated_data.get('total_copies', instance.total_copies)
        # Keep available_copies in sync with total - active loans when total changes
        if 'total_copies' in serializer.validated_data and 'available_copies' not in serializer.validated_data:
            serializer.save(available_copies=max(0, total - active_loans))
        else:
            serializer.save()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.issues.filter(status='Issued').exists():
            return Response(
                {'detail': 'Cannot delete book with active loans. Return all copies first.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if instance.issues.exists():
            return Response(
                {'detail': 'Cannot delete book with transaction history. Mark it Inactive instead.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': 'Cannot delete book with related transactions.'},
                status=status.HTTP_400_BAD_REQUEST
            )
