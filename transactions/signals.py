"""
Signals for the transactions app.
Auto-creates Notification records for students on key borrow events.
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import BorrowRequest, Issue, Notification


@receiver(post_save, sender=BorrowRequest)
def notify_on_borrow_request_status_change(sender, instance, created, **kwargs):
    """
    Fire a notification to the student whenever their BorrowRequest
    changes to 'approved', 'rejected', or 'collected'.
    """
    if created:
        return  # Don't notify on initial creation (still pending)

    member = instance.member

    if instance.status == 'approved':
        Notification.objects.create(
            member=member,
            notification_type='book_approved',
            title='Borrow Request Approved! ✅',
            message=(
                f'Your request to borrow "{instance.book.title}" has been '
                f'approved by the librarian. Please come to the library to collect your book.'
            ),
        )

    elif instance.status == 'rejected':
        reason = instance.rejection_reason or 'No reason provided.'
        Notification.objects.create(
            member=member,
            notification_type='book_rejected',
            title='Borrow Request Rejected ❌',
            message=(
                f'Your request to borrow "{instance.book.title}" has been '
                f'rejected. Reason: {reason}'
            ),
        )

    elif instance.status == 'collected':
        # Try to find the most recent Issue for this member + book
        try:
            from .models import Issue
            issue = Issue.objects.filter(
                member=member,
                book=instance.book,
                status='Issued'
            ).latest('created_at')
        except Issue.DoesNotExist:
            issue = None

        Notification.objects.create(
            member=member,
            notification_type='book_issued',
            title='📚 Book Successfully Borrowed!',
            message=(
                f'You have successfully borrowed "{instance.book.title}". '
                f'Please return it by your due date to avoid fines. '
                f'Happy reading!'
            ),
            related_issue=issue,
        )
