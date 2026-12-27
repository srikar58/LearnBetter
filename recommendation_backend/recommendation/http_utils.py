"""Shared HTTP response helpers for MongoDB-backed views."""

import json

from bson import json_util
from django.http import JsonResponse


def bson_json_response(payload, status: int = 200) -> JsonResponse:
    """Serialize a payload containing BSON types (e.g. ObjectId) into JSON."""
    serialized = json.loads(json_util.dumps(payload))
    return JsonResponse(serialized, safe=False, status=status)
