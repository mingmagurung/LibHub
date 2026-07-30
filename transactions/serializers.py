from rest_framework import serializers
from .models import Issue, BorrowRequest, Purchase, Notification
from books.serializers import BookSerializer
from members.serializers import MemberSerializer

class IssueSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    book_isbn = serializers.CharField(source='book.isbn', read_only=True)
    member_name = serializers.CharField(source='member.name', read_only=True)
    member_student_id = serializers.CharField(source='member.student_id', read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    overdue_days = serializers.IntegerField(source='current_overdue_days', read_only=True)
    live_calculated_fine = serializers.FloatField(source='calculated_fine', read_only=True)

    class Meta:
        model = Issue
        fields = [
            'id', 'book', 'book_title', 'book_isbn',
            'member', 'member_name', 'member_student_id',
            'issue_date', 'due_date', 'return_date',
            'fine', 'fine_status', 'fine_paid_at', 'fine_paid_by',
            'status', 'is_overdue', 'overdue_days',
            'live_calculated_fine', 'created_at', 'updated_at'
        ]

class IssueCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Issue
        fields = ['book', 'member', 'issue_date', 'due_date']

    def validate(self, data):
        book = data.get('book')
        member = data.get('member')
        issue_date = data.get('issue_date')
        due_date = data.get('due_date')

        if book.available_copies <= 0:
            raise serializers.ValidationError({'book': 'This book is currently out of stock / unavailable.'})
        
        if book.status != 'Active':
            raise serializers.ValidationError({'book': 'This book is inactive and cannot be issued.'})

        if member.status != 'Active':
            raise serializers.ValidationError({'member': 'This member account is inactive.'})

        if due_date < issue_date:
            raise serializers.ValidationError({'due_date': 'Due date cannot be prior to issue date.'})

        return data

class BorrowRequestSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    book_cover = serializers.ImageField(source='book.cover_image', read_only=True)
    member_name = serializers.CharField(source='member.name', read_only=True)
    member_student_id = serializers.CharField(source='member.student_id', read_only=True)

    class Meta:
        model = BorrowRequest
        fields = [
            'id', 'book', 'book_title', 'book_cover', 
            'member', 'member_name', 'member_student_id',
            'status', 'requested_at', 'reviewed_at', 'rejection_reason'
        ]
        read_only_fields = ['status', 'requested_at', 'reviewed_at', 'rejection_reason', 'member']

class PurchaseSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    member_name = serializers.CharField(source='member.name', read_only=True)
    member_student_id = serializers.CharField(source='member.student_id', read_only=True)

    class Meta:
        model = Purchase
        fields = [
            'id', 'book', 'book_title', 'member', 'member_name', 'member_student_id',
            'quantity', 'price_at_purchase', 'total_amount', 'status', 'purchased_at'
        ]
        read_only_fields = ['status', 'price_at_purchase', 'total_amount', 'member']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message',
            'is_read', 'related_issue', 'created_at'
        ]
        read_only_fields = ['id', 'notification_type', 'title', 'message', 'created_at', 'related_issue']
