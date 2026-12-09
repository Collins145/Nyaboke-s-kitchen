from rest_framework.permissions import BasePermission


class IsAdminSuperuser(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_superuser
        )


class IsAdminOrCustomerCancellation(BasePermission):
    def has_permission(self, request, view):
        if request.method == "POST":
            return True
        return IsAdminSuperuser().has_permission(request, view)
