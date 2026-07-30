import os
import django
from datetime import date, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from books.models import Category, Book
from members.models import Member
from transactions.models import Issue


def sync_book_availability(book):
    """Keep available_copies = total_copies - active Issued loans."""
    active = book.issues.filter(status='Issued').count()
    book.available_copies = max(0, book.total_copies - active)
    book.save(update_fields=['available_copies', 'updated_at'])


def seed():
    print("Seeding Library Management System initial data...")

    # Categories
    cs, _ = Category.objects.get_or_create(
        name="Computer Science",
        defaults={"description": "Books on programming, algorithms, database systems, AI, and software engineering."}
    )
    se, _ = Category.objects.get_or_create(
        name="Software Engineering",
        defaults={"description": "Best practices, architecture patterns, testing, and agile methodologies."}
    )
    Category.objects.get_or_create(
        name="Electrical Engineering",
        defaults={"description": "Circuits, signal processing, embedded systems, and microelectronics."}
    )
    math, _ = Category.objects.get_or_create(
        name="Mathematics",
        defaults={"description": "Calculus, linear algebra, discrete math, and statistics."}
    )
    Category.objects.get_or_create(
        name="Literature & Fiction",
        defaults={"description": "Classic literature, novels, and creative writing."}
    )

    # Books — available_copies start equal to total; adjusted after issues are created
    b1, _ = Book.objects.get_or_create(
        isbn="978-0131103627",
        defaults={
            "title": "The C Programming Language",
            "author": "Brian W. Kernighan, Dennis M. Ritchie",
            "category": cs,
            "publisher": "Prentice Hall",
            "publication_year": 1988,
            "shelf_number": "A1-04",
            "total_copies": 5,
            "available_copies": 5,
            "description": "The authoritative guide to ANSI C programming by its original creators.",
            "status": "Active"
        }
    )

    b2, _ = Book.objects.get_or_create(
        isbn="978-0262033848",
        defaults={
            "title": "Introduction to Algorithms (CLRS)",
            "author": "Thomas H. Cormen, Charles E. Leiserson",
            "category": cs,
            "publisher": "MIT Press",
            "publication_year": 2009,
            "shelf_number": "B2-12",
            "total_copies": 8,
            "available_copies": 8,
            "description": "Comprehensive textbook covering modern algorithms, data structures, and analysis.",
            "status": "Active"
        }
    )

    b3, _ = Book.objects.get_or_create(
        isbn="978-0132350884",
        defaults={
            "title": "Clean Code: A Handbook of Agile Software Craftsmanship",
            "author": "Robert C. Martin",
            "category": se,
            "publisher": "Prentice Hall",
            "publication_year": 2008,
            "shelf_number": "C3-01",
            "total_copies": 6,
            "available_copies": 6,
            "description": "Essential principles and practices for writing readable, maintainable software.",
            "status": "Active"
        }
    )

    b4, _ = Book.objects.get_or_create(
        isbn="978-0321127426",
        defaults={
            "title": "Design Patterns: Elements of Reusable Object-Oriented Software",
            "author": "Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides",
            "category": se,
            "publisher": "Addison-Wesley",
            "publication_year": 1994,
            "shelf_number": "C3-02",
            "total_copies": 4,
            "available_copies": 4,
            "description": "Classic Gang of Four reference cataloging 23 fundamental software design patterns.",
            "status": "Active"
        }
    )

    Book.objects.get_or_create(
        isbn="978-0134685991",
        defaults={
            "title": "Effective Java",
            "author": "Joshua Bloch",
            "category": cs,
            "publisher": "Addison-Wesley",
            "publication_year": 2017,
            "shelf_number": "A2-08",
            "total_copies": 4,
            "available_copies": 4,
            "description": "Best practices for Java language features and programming idioms.",
            "status": "Active"
        }
    )

    Book.objects.get_or_create(
        isbn="978-0131103700",
        defaults={
            "title": "Linear Algebra and Its Applications",
            "author": "David C. Lay",
            "category": math,
            "publisher": "Pearson",
            "publication_year": 2015,
            "shelf_number": "D1-05",
            "total_copies": 3,
            "available_copies": 3,
            "description": "Foundational linear algebra text for engineering and computer science students.",
            "status": "Active"
        }
    )

    # Members
    m1, _ = Member.objects.get_or_create(
        student_id="STU-2024-001",
        defaults={
            "name": "Alex Johnson",
            "email": "alex.johnson@student.edu",
            "phone": "+1 (555) 234-5678",
            "department": "Computer Science",
            "semester": "6th Semester",
            "status": "Active"
        }
    )

    m2, _ = Member.objects.get_or_create(
        student_id="STU-2024-002",
        defaults={
            "name": "Sophia Martinez",
            "email": "sophia.m@student.edu",
            "phone": "+1 (555) 876-5432",
            "department": "Software Engineering",
            "semester": "8th Semester",
            "status": "Active"
        }
    )

    m3, _ = Member.objects.get_or_create(
        student_id="STU-2024-003",
        defaults={
            "name": "Liam Smith",
            "email": "liam.smith@student.edu",
            "phone": "+1 (555) 345-6789",
            "department": "Electrical Engineering",
            "semester": "4th Semester",
            "status": "Active"
        }
    )

    m4, _ = Member.objects.get_or_create(
        student_id="STU-2024-004",
        defaults={
            "name": "Emma Watson",
            "email": "emma.w@student.edu",
            "phone": "+1 (555) 901-2345",
            "department": "Computer Science",
            "semester": "2nd Semester",
            "status": "Active"
        }
    )

    # Sample Issues
    today = date.today()

    if not Issue.objects.filter(book=b1, member=m1, status='Issued').exists():
        Issue.objects.create(
            book=b1,
            member=m1,
            issue_date=today - timedelta(days=5),
            due_date=today + timedelta(days=9),
            status='Issued',
            fine=0.00
        )

    if not Issue.objects.filter(book=b2, member=m2, status='Issued').exists():
        Issue.objects.create(
            book=b2,
            member=m2,
            issue_date=today - timedelta(days=20),
            due_date=today - timedelta(days=6),
            status='Issued',
            fine=0.00
        )

    if not Issue.objects.filter(book=b3, member=m3, status='Issued').exists():
        Issue.objects.create(
            book=b3,
            member=m3,
            issue_date=today - timedelta(days=24),
            due_date=today - timedelta(days=10),
            status='Issued',
            fine=0.00
        )

    if not Issue.objects.filter(book=b4, member=m4, status='Returned').exists():
        Issue.objects.create(
            book=b4,
            member=m4,
            issue_date=today - timedelta(days=30),
            due_date=today - timedelta(days=16),
            return_date=today - timedelta(days=12),
            status='Returned',
            fine=20.00
        )

    # Sync stock for every book so inventory matches active loans
    for book in Book.objects.all():
        sync_book_availability(book)

    print("Data seeded successfully! Inventory synced with active loans.")


if __name__ == "__main__":
    seed()
