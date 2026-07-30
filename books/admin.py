from django.contrib import admin
from .models import Category, Book

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'description', 'created_at')
    search_fields = ('name',)

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('id', 'isbn', 'title', 'author', 'category', 'total_copies', 'available_copies', 'status')
    list_filter = ('category', 'status')
    search_fields = ('title', 'author', 'isbn', 'publisher')
