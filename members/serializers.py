from datetime import date, datetime
from rest_framework import serializers
from .models import Member


class MemberSerializer(serializers.ModelSerializer):
    active_issues_count = serializers.SerializerMethodField()

    class Meta:
        model = Member
        fields = [
            'id', 'student_id', 'name', 'email', 'phone',
            'department', 'semester', 'joined_date', 'status',
            'active_issues_count', 'created_at', 'updated_at'
        ]

    def get_active_issues_count(self, obj):
        return obj.issues.filter(status='Issued').count()

    def to_representation(self, instance):
        # Guard against legacy datetime values stored in DateField
        if isinstance(instance.joined_date, datetime):
            instance.joined_date = instance.joined_date.date()
        elif instance.joined_date is None:
            instance.joined_date = date.today()
        return super().to_representation(instance)

    def create(self, validated_data):
        if 'joined_date' not in validated_data or validated_data.get('joined_date') is None:
            validated_data['joined_date'] = date.today()
        return super().create(validated_data)
