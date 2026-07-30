from rest_framework.permissions import BasePermission

def get_user_role(user):
    if user.is_staff:
        return "admin"

    if hasattr(user, "member_profile"):
        return "student"

    return "unknown"

class IsAdminRole(BasePermission):
    """
    Allows access only to admin users.
    """
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.is_staff
        )

class IsStudentRole(BasePermission):
    """
    Allows access only to student users.
    """
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, "member_profile")
        )
