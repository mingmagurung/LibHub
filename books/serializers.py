from rest_framework import serializers
from .models import Category, Book


class CategorySerializer(serializers.ModelSerializer):
    book_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'book_count', 'created_at']

    def get_book_count(self, obj):
        return obj.books.count()


class BookSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Book
        fields = [
            'id', 'isbn', 'title', 'author', 'category', 'category_name',
            'publisher', 'publication_year', 'shelf_number', 'total_copies',
            'available_copies', 'cover_image', 'description', 'status',
            'created_at', 'updated_at'
        ]

    def validate(self, data):
        total = data.get('total_copies', self.instance.total_copies if self.instance else 1)
        available = data.get(
            'available_copies',
            self.instance.available_copies if self.instance else total
        )

        if available > total:
            raise serializers.ValidationError({
                'available_copies': 'Available copies cannot be greater than total copies.'
            })

        if self.instance:
            active_loans = self.instance.issues.filter(status='Issued').count()
            if total < active_loans:
                raise serializers.ValidationError({
                    'total_copies': f'Total copies cannot be less than active loans ({active_loans}).'
                })
            if 'available_copies' in data:
                expected_available = total - active_loans
                if available != expected_available and 'total_copies' not in data:
                    # Allow explicit available only when consistent with loans
                    if available > total - active_loans:
                        raise serializers.ValidationError({
                            'available_copies': (
                                f'At most {total - active_loans} copies can be available '
                                f'({active_loans} currently issued).'
                            )
                        })

        return data
