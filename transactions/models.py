from django.db import models
from django.utils import timezone
from books.models import Book
from members.models import Member
from datetime import date
from django.contrib.auth import get_user_model

User = get_user_model()

class Issue(models.Model):
    STATUS_CHOICES = (
        ('Issued', 'Issued'),
        ('Returned', 'Returned'),
    )

    book = models.ForeignKey(Book, on_delete=models.PROTECT, related_name='issues')
    member = models.ForeignKey(Member, on_delete=models.PROTECT, related_name='issues')
    issue_date = models.DateField(default=date.today)
    due_date = models.DateField()
    return_date = models.DateField(null=True, blank=True)
    fine = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    # Phase 16 Fine Fields
    fine_status = models.CharField(
        max_length=20,
        choices=[
            ("not_applicable", "Not Applicable"),
            ("unpaid", "Unpaid"),
            ("paid", "Paid"),
            ("waived", "Waived"),
        ],
        default="not_applicable"
    )
    fine_paid_at = models.DateTimeField(null=True, blank=True)
    fine_paid_by = models.ForeignKey('auth.User', on_delete=models.SET_NULL, null=True, blank=True, related_name="confirmed_fine_payments")

    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='Issued')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def is_overdue(self):
        if self.status == 'Issued' and self.due_date < date.today():
            return True
        return False

    @property
    def current_overdue_days(self):
        if self.status == 'Issued' and self.due_date < date.today():
            return (date.today() - self.due_date).days
        elif self.status == 'Returned' and self.return_date and self.return_date > self.due_date:
            return (self.return_date - self.due_date).days
        return 0

    @property
    def calculated_fine(self):
        days = self.current_overdue_days
        return days * 5.0

    def __str__(self):
        return f"Issue #{self.id}: {self.book.title} -> {self.member.name} ({self.status})"

class BorrowRequest(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
        ("cancelled", "Cancelled"),
        ("collected", "Collected"),
    ]
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name="borrow_requests")
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="borrow_requests")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    requested_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)

    class Meta:
        ordering = ['-requested_at']

    def __str__(self):
        return f"Req #{self.id}: {self.book.title} by {self.member.name} - {self.status}"

class Purchase(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name="purchases")
    book = models.ForeignKey(Book, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(default=1)
    price_at_purchase = models.DecimalField(max_digits=10, decimal_places=2)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    purchased_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-purchased_at']

    def __str__(self):
        return f"Pur #{self.id}: {self.book.title} x{self.quantity}"


class Notification(models.Model):
    """In-app notifications for students when a book borrow event occurs."""
    NOTIFICATION_TYPES = [
        ('book_issued', 'Book Issued'),
        ('book_approved', 'Request Approved'),
        ('book_rejected', 'Request Rejected'),
        ('book_due_soon', 'Book Due Soon'),
    ]

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    notification_type = models.CharField(
        max_length=30,
        choices=NOTIFICATION_TYPES,
        default='book_issued'
    )
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    related_issue = models.ForeignKey(
        Issue,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='notifications'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification #{self.id} -> {self.member.name}: {self.title}"
