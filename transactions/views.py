from rest_framework import viewsets, status, filters, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db import transaction
from django.db.models import Sum, Count
from datetime import date

from .models import Issue
from .serializers import IssueSerializer, IssueCreateSerializer
from books.models import Book, Category
from members.models import Member
from permissions import IsAdminRole


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class IssueViewSet(viewsets.ModelViewSet):
    """
    Create + list issues, and return books via custom action.
    Direct update/delete of transactions is disabled to protect inventory.
    """
    queryset = Issue.objects.all().select_related('book', 'member')
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get_permissions(self):
        if self.action in ['create', 'return_book', 'mark_paid', 'waive', 'update', 'partial_update', 'destroy']:
            from permissions import IsAdminRole
            return [IsAdminRole()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = Issue.objects.all().select_related('book', 'member')
        user = self.request.user
        
        if not user.is_staff:
            if hasattr(user, 'member_profile'):
                queryset = queryset.filter(member=user.member_profile)
            else:
                return Issue.objects.none()

        status_param = self.request.query_params.get('status')
        overdue = self.request.query_params.get('overdue')

        if status_param:
            queryset = queryset.filter(status=status_param)

        if overdue == 'true':
            queryset = queryset.filter(status='Issued', due_date__lt=date.today())

        return queryset
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = [
        'book__title', 'book__isbn', 'member__name',
        'member__student_id', 'member__email'
    ]
    ordering_fields = ['issue_date', 'due_date', 'return_date', 'fine', 'created_at']
    http_method_names = ['get', 'post', 'head', 'options']

    def get_serializer_class(self):
        if self.action == 'create':
            return IssueCreateSerializer
        return IssueSerializer
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            book = serializer.validated_data['book']
            book = Book.objects.select_for_update().get(id=book.id)

            if book.available_copies <= 0:
                return Response(
                    {'book': ['This book has no available copies left to issue.']},
                    status=status.HTTP_400_BAD_REQUEST
                )

            issue = serializer.save(status='Issued', fine=0.00)

            book.available_copies -= 1
            book.save(update_fields=['available_copies', 'updated_at'])

            out_serializer = IssueSerializer(issue)
            return Response(out_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='return-book')
    def return_book(self, request, pk=None):
        issue = self.get_object()

        if issue.status == 'Returned':
            return Response(
                {'detail': 'This book transaction has already been marked as Returned.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        return_date_input = request.data.get('return_date')
        if return_date_input:
            try:
                actual_return_date = date.fromisoformat(return_date_input)
            except ValueError:
                return Response(
                    {'detail': 'Invalid return date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            actual_return_date = date.today()

        with transaction.atomic():
            book = Book.objects.select_for_update().get(id=issue.book_id)

            fine_amount = 0.00
            if actual_return_date > issue.due_date:
                late_days = (actual_return_date - issue.due_date).days
                fine_amount = late_days * 5.00

            issue.return_date = actual_return_date
            issue.fine = fine_amount
            issue.status = 'Returned'
            issue.save()

            book.available_copies += 1
            if book.available_copies > book.total_copies:
                book.available_copies = book.total_copies
            book.save(update_fields=['available_copies', 'updated_at'])

            out_serializer = IssueSerializer(issue)
            return Response(out_serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='dashboard-stats')
    def dashboard_stats(self, request):
        today = date.today()

        total_books = Book.objects.count()
        total_total_copies = Book.objects.aggregate(total=Sum('total_copies'))['total'] or 0
        available_copies = Book.objects.aggregate(total=Sum('available_copies'))['total'] or 0
        borrowed_copies = total_total_copies - available_copies
        if borrowed_copies < 0:
            borrowed_copies = 0

        total_members = Member.objects.count()
        active_members = Member.objects.filter(status='Active').count()

        overdue_issues_count = Issue.objects.filter(status='Issued', due_date__lt=today).count()
        total_fines_collected = Issue.objects.filter(status='Returned').aggregate(total=Sum('fine'))['total'] or 0.00

        recent_issues = IssueSerializer(
            Issue.objects.filter(status='Issued').order_by('-created_at')[:5],
            many=True
        ).data

        recent_returns = IssueSerializer(
            Issue.objects.filter(status='Returned').order_by('-return_date', '-updated_at')[:5],
            many=True
        ).data

        category_distribution = Category.objects.annotate(
            count=Count('books')
        ).values('name', 'count')

        return Response({
            'total_books': total_books,
            'total_copies': total_total_copies,
            'available_copies': available_copies,
            'borrowed_copies': borrowed_copies,
            'total_members': total_members,
            'active_members': active_members,
            'overdue_books': overdue_issues_count,
            'total_fines_collected': float(total_fines_collected),
            'recent_issues': recent_issues,
            'recent_returns': recent_returns,
            'category_distribution': list(category_distribution)
        })

    @action(detail=False, methods=['get'], url_path='reports')
    def reports(self, request):
        report_type = request.query_params.get('type', 'borrowed')
        today = date.today()

        queryset = self.filter_queryset(
            Issue.objects.all().select_related('book', 'member')
        )

        if report_type == 'borrowed':
            queryset = queryset.filter(status='Issued')
        elif report_type == 'returned':
            queryset = queryset.filter(status='Returned')
        elif report_type == 'overdue':
            queryset = queryset.filter(status='Issued', due_date__lt=today)
        elif report_type == 'fines':
            queryset = queryset.filter(fine__gt=0)

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = IssueSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = IssueSerializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='mark-paid')
    def mark_paid(self, request, pk=None):
        issue = self.get_object()
        if issue.fine <= 0:
            return Response({'detail': 'No fine is associated with this issue.'}, status=status.HTTP_400_BAD_REQUEST)
        
        issue.fine_status = 'paid'
        issue.fine_paid_at = timezone.now()
        issue.fine_paid_by = request.user
        issue.save(update_fields=['fine_status', 'fine_paid_at', 'fine_paid_by'])
        return Response({'detail': 'Fine marked as paid.'})

    @action(detail=True, methods=['patch'], url_path='waive')
    def waive(self, request, pk=None):
        issue = self.get_object()
        if issue.fine <= 0:
            return Response({'detail': 'No fine is associated with this issue.'}, status=status.HTTP_400_BAD_REQUEST)
        
        issue.fine_status = 'waived'
        issue.fine_paid_at = timezone.now()
        issue.fine_paid_by = request.user
        issue.save(update_fields=['fine_status', 'fine_paid_at', 'fine_paid_by'])
        return Response({'detail': 'Fine waived successfully.'})

from .models import BorrowRequest, Purchase
from .serializers import BorrowRequestSerializer, PurchaseSerializer
from django.utils import timezone
from rest_framework import serializers

class BorrowRequestViewSet(viewsets.ModelViewSet):
    serializer_class = BorrowRequestSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return BorrowRequest.objects.all().select_related('book', 'member')
        if hasattr(user, 'member_profile'):
            return BorrowRequest.objects.filter(member=user.member_profile).select_related('book', 'member')
        return BorrowRequest.objects.none()

    def create(self, request, *args, **kwargs):
        user = request.user
        if not hasattr(user, 'member_profile'):
            return Response({'detail': 'Only students can request books.'}, status=status.HTTP_403_FORBIDDEN)
        
        member = user.member_profile
        book_id = request.data.get('book')
        try:
            book = Book.objects.get(id=book_id)
        except Book.DoesNotExist:
            return Response({'detail': 'Book not found.'}, status=status.HTTP_404_NOT_FOUND)

        if book.available_copies <= 0:
            return Response({'detail': 'This book is not available.'}, status=status.HTTP_400_BAD_REQUEST)

        if BorrowRequest.objects.filter(member=member, book=book, status="pending").exists():
            return Response({'detail': 'You already have a pending request for this book.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if Issue.objects.filter(member=member, book=book, status="Issued").exists():
            return Response({'detail': 'You have already borrowed this book.'}, status=status.HTTP_400_BAD_REQUEST)

        req = BorrowRequest.objects.create(member=member, book=book, status="pending")
        return Response(BorrowRequestSerializer(req).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], url_path='cancel')
    def cancel(self, request, pk=None):
        req = self.get_object()
        user = request.user
        if not user.is_staff and req.member != user.member_profile:
            return Response({'detail': 'Not permitted.'}, status=status.HTTP_403_FORBIDDEN)
        
        if req.status != 'pending':
            return Response({'detail': 'Only pending requests can be cancelled.'}, status=status.HTTP_400_BAD_REQUEST)

        req.status = 'cancelled'
        req.save(update_fields=['status'])
        return Response({'detail': 'Request cancelled successfully.'})

    @action(detail=True, methods=['patch'], url_path='approve')
    def approve(self, request, pk=None):
        if not request.user.is_staff: return Response(status=status.HTTP_403_FORBIDDEN)
        req = self.get_object()
        if req.status != 'pending':
            return Response({'detail': 'Can only approve pending requests.'}, status=status.HTTP_400_BAD_REQUEST)
        
        req.status = 'approved'
        req.reviewed_at = timezone.now()
        req.save()
        return Response({'detail': 'Request approved.'})

    @action(detail=True, methods=['patch'], url_path='reject')
    def reject(self, request, pk=None):
        if not request.user.is_staff: return Response(status=status.HTTP_403_FORBIDDEN)
        req = self.get_object()
        if req.status != 'pending':
            return Response({'detail': 'Can only reject pending requests.'}, status=status.HTTP_400_BAD_REQUEST)
        
        req.status = 'rejected'
        req.reviewed_at = timezone.now()
        req.rejection_reason = request.data.get('reason', '')
        req.save()
        return Response({'detail': 'Request rejected.'})

    @action(detail=True, methods=['patch'], url_path='issue')
    def issue_book(self, request, pk=None):
        if not request.user.is_staff: return Response(status=status.HTTP_403_FORBIDDEN)
        req = self.get_object()
        if req.status != 'approved':
            return Response({'detail': 'Can only issue approved requests.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            book = Book.objects.select_for_update().get(id=req.book_id)
            if book.available_copies <= 0:
                return Response({'detail': 'No copies available to issue.'}, status=status.HTTP_400_BAD_REQUEST)
            
            book.available_copies -= 1
            book.save()

            issue = Issue.objects.create(
                book=book,
                member=req.member,
                issue_date=timezone.now().date(),
                due_date=timezone.now().date() + timezone.timedelta(days=14),
                status='Issued'
            )
            
            req.status = 'collected'
            req.save()
            return Response({'detail': f'Book issued. ID: {issue.id}'})

class PurchaseViewSet(viewsets.ModelViewSet):
    serializer_class = PurchaseSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Purchase.objects.all().select_related('book', 'member')
        if hasattr(user, 'member_profile'):
            return Purchase.objects.filter(member=user.member_profile).select_related('book', 'member')
        return Purchase.objects.none()

    def create(self, request, *args, **kwargs):
        user = request.user
        if not hasattr(user, 'member_profile'):
            return Response({'detail': 'Only students can purchase.'}, status=status.HTTP_403_FORBIDDEN)
        
        member = user.member_profile
        book_id = request.data.get('book')
        qty = int(request.data.get('quantity', 1))
        
        try:
            book = Book.objects.get(id=book_id)
        except Book.DoesNotExist:
            return Response({'detail': 'Book not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not book.is_for_sale:
            return Response({'detail': 'This book is not for sale.'}, status=status.HTTP_400_BAD_REQUEST)

        if book.sale_stock < qty:
            return Response({'detail': 'Insufficient stock.'}, status=status.HTTP_400_BAD_REQUEST)

        pur = Purchase.objects.create(
            member=member, book=book, quantity=qty,
            price_at_purchase=book.sale_price,
            total_amount=book.sale_price * qty, status='pending'
        )
        return Response(PurchaseSerializer(pur).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], url_path='complete')
    def complete(self, request, pk=None):
        if not request.user.is_staff: return Response(status=status.HTTP_403_FORBIDDEN)
        pur = self.get_object()
        if pur.status != 'pending':
            return Response({'detail': 'Can only complete pending purchases.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            book = Book.objects.select_for_update().get(id=pur.book_id)
            if book.sale_stock < pur.quantity:
                return Response({'detail': 'Not enough stock.'}, status=status.HTTP_400_BAD_REQUEST)
            book.sale_stock -= pur.quantity
            book.save()
            pur.status = 'completed'
            pur.save()
            return Response({'detail': 'Purchase completed.'})

    @action(detail=True, methods=['patch'], url_path='cancel')
    def cancel(self, request, pk=None):
        pur = self.get_object()
        if not request.user.is_staff and pur.member != getattr(request.user, 'member_profile', None):
            return Response(status=status.HTTP_403_FORBIDDEN)

        if pur.status != 'pending':
            return Response({'detail': 'Can only cancel pending purchases.'}, status=status.HTTP_400_BAD_REQUEST)

        pur.status = 'cancelled'
        pur.save()
        return Response({'detail': 'Purchase cancelled.'})


from .models import Notification
from .serializers import NotificationSerializer


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoints for student notifications.
    - GET /api/notifications/            → list all notifications for the logged-in student
    - GET /api/notifications/unread_count/ → number of unread notifications
    - POST /api/notifications/{id}/mark_read/    → mark a single notification as read
    - POST /api/notifications/mark_all_read/     → mark all notifications as read
    """
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, 'member_profile'):
            return Notification.objects.filter(member=user.member_profile)
        return Notification.objects.none()

    @action(detail=False, methods=['get'], url_path='unread-count')
    def unread_count(self, request):
        user = request.user
        if hasattr(user, 'member_profile'):
            count = Notification.objects.filter(
                member=user.member_profile,
                is_read=False
            ).count()
            return Response({'unread_count': count})
        return Response({'unread_count': 0})

    @action(detail=True, methods=['post'], url_path='mark-read')
    def mark_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save(update_fields=['is_read'])
        return Response({'detail': 'Marked as read.'})

    @action(detail=False, methods=['post'], url_path='mark-all-read')
    def mark_all_read(self, request):
        user = request.user
        if hasattr(user, 'member_profile'):
            Notification.objects.filter(
                member=user.member_profile,
                is_read=False
            ).update(is_read=True)
        return Response({'detail': 'All notifications marked as read.'})

