from rest_framework import viewsets, filters, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from django.db.models.deletion import ProtectedError
from .models import Member
from .serializers import MemberSerializer
from permissions import IsAdminRole


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [IsAdminRole]
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['student_id', 'name', 'email', 'phone', 'department']
    ordering_fields = ['name', 'student_id', 'department', 'joined_date']

    def get_queryset(self):
        queryset = super().get_queryset()
        status_param = self.request.query_params.get('status')
        department = self.request.query_params.get('department')

        if status_param:
            queryset = queryset.filter(status=status_param)
        if department:
            queryset = queryset.filter(department__icontains=department)

        return queryset

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.issues.filter(status='Issued').exists():
            return Response(
                {'detail': 'Cannot delete member with active loans. Return all books first.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if instance.issues.exists():
            return Response(
                {'detail': 'Cannot delete member with transaction history. Mark Inactive instead.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': 'Cannot delete member with related transactions.'},
                status=status.HTTP_400_BAD_REQUEST
            )
