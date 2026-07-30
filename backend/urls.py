from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter

from .auth_views import LoginView, LogoutView, CurrentUserView, StudentActivateView
from books.views import CategoryViewSet, BookViewSet
from members.views import MemberViewSet
from transactions.views import IssueViewSet, BorrowRequestViewSet, PurchaseViewSet, NotificationViewSet

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'books', BookViewSet, basename='book')
router.register(r'members', MemberViewSet, basename='member')
router.register(r'transactions', IssueViewSet, basename='transaction')
router.register(r'borrow-requests', BorrowRequestViewSet, basename='borrow_request')
router.register(r'purchases', PurchaseViewSet, basename='purchase')
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth Endpoints
    path('api/auth/student/activate/', StudentActivateView.as_view(), name='student-activate'),
    path('api/auth/login/', LoginView.as_view(), name='auth-login'),
    path('api/auth/logout/', LogoutView.as_view(), name='auth-logout'),
    path('api/auth/me/', CurrentUserView.as_view(), name='auth-me'),

    # Router Endpoints
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
