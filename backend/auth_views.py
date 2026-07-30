from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework_simplejwt.tokens import RefreshToken
import re

from members.models import Member
from permissions import get_user_role

class StudentActivateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        try:
            student_id = request.data.get('student_id')
            email = request.data.get('email')
            password = request.data.get('password')
            confirm_password = request.data.get('confirm_password')

            if not all([student_id, email, password, confirm_password]):
                return Response({'detail': 'All fields are required.'}, status=status.HTTP_400_BAD_REQUEST)

            # Basic email syntax check & domain check
            if not email.lower().endswith("@iic.edu.np"):
                return Response({'detail': 'Only @iic.edu.np email addresses are allowed.'}, status=status.HTTP_400_BAD_REQUEST)

            if password != confirm_password:
                return Response({'detail': 'Passwords do not match.'}, status=status.HTTP_400_BAD_REQUEST)
            
            if len(password) < 8:
                return Response({'detail': 'Password must be at least 8 characters.'}, status=status.HTTP_400_BAD_REQUEST)

            try:
                member = Member.objects.get(student_id=student_id)
                if member.email and member.email.lower() != email.lower():
                    return Response({'detail': 'The email does not match the registered student record.'}, status=status.HTTP_400_BAD_REQUEST)
                if member.user is not None:
                    return Response({'detail': 'This student account has already been activated.'}, status=status.HTTP_400_BAD_REQUEST)
            except Member.DoesNotExist:
                if Member.objects.filter(email=email).exists():
                    return Response({'detail': 'This email is already associated with another student.'}, status=status.HTTP_400_BAD_REQUEST)
                # Auto-create the member if it doesn't exist to simplify testing & registration
                member = Member(
                    student_id=student_id,
                    email=email,
                    name=email.split('@')[0],  # Default name from email
                    phone="0000000000",        # Required field fallback
                    department="Undeclared",   # Required field fallback
                    semester="1st Semester"    # Required field fallback
                )
                member.save()
                
            if User.objects.filter(username=email).exists():
                return Response({'detail': 'This email is already registered as a user.'}, status=status.HTTP_400_BAD_REQUEST)

            # Create the user
            user = User.objects.create_user(username=email, email=email, password=password)
            user.first_name = member.name.split()[0] if member.name else ""
            user.last_name = " ".join(member.name.split()[1:]) if member.name else ""
            user.save()

            # Link user to member
            member.user = user
            member.save()

            return Response({'detail': 'Student account activated successfully! You can now log in.'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            import traceback
            import sys
            traceback.print_exc(file=sys.stdout)
            return Response({'detail': f'Server Error: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username') or request.data.get('email')
        password = request.data.get('password')

        if not username or not password:
            return Response(
                {'detail': 'Username/Email and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # If it's an email ending with @iic.edu.np and we use email as username
        user = authenticate(username=username, password=password)
        
        if not user:
            # Fallback to check if username is passed but user actually logs in via email
            # Just relying on standard authenticate since we set username=email during activation
            user = authenticate(username=username, password=password)

        if user is not None:
            if not user.is_active:
                return Response(
                    {'detail': 'Account is inactive.'},
                    status=status.HTTP_403_FORBIDDEN
                )

            refresh = RefreshToken.for_user(user)
            role = get_user_role(user)

            payload = {
                'id': user.id,
                'name': f"{user.first_name} {user.last_name}".strip() or user.username,
                'email': user.email,
                'role': role
            }
            
            if role == "student" and hasattr(user, "member_profile"):
                payload["student_id"] = user.member_profile.student_id

            return Response({
                'detail': 'Login successful',
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': payload
            }, status=status.HTTP_200_OK)

        return Response(
            {'detail': 'Invalid credentials.'},
            status=status.HTTP_401_UNAUTHORIZED
        )


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # We can blacklist refresh token here if we want, but simple client-side delete is enough for this project
        return Response({'detail': 'Logout successful'}, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        role = get_user_role(user)
        
        payload = {
            'id': user.id,
            'name': f"{user.first_name} {user.last_name}".strip() or user.username,
            'email': user.email,
            'role': role
        }
        
        if role == "student" and hasattr(user, "member_profile"):
            payload["student_id"] = user.member_profile.student_id
            
        return Response(payload)
