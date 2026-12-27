import json
import logging

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from fetchResults.models import DataDocument
from recommendation.http_utils import bson_json_response
from .feedback import (
    UpdateFeedback,
    UpdateRecommendationFeedback,
    UpdateRecommendationViewFeedback,
)
from .processActivity import process_activity
from .processRecommendation import process_recommendation

logger = logging.getLogger(__name__)


# These POST endpoints are called cross-origin by the SPA without session cookies.
@csrf_exempt
def get_recommendation_api(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method'}, status=405)

    search_word = request.POST.get('search_term')
    if not search_word:
        return JsonResponse({'error': 'Missing search_term parameter'}, status=400)

    user_name = request.headers.get('Username')
    result = process_recommendation(user_name, search_word)
    return bson_json_response(result)


@csrf_exempt
def post_activity_api(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method'}, status=405)

    search_word = request.POST.get('search_term')
    raw_page_id = request.POST.get('accessed_page_Id')
    if not search_word or raw_page_id is None:
        return JsonResponse({'error': 'Missing required parameters'}, status=400)

    try:
        page_accessed = int(raw_page_id)
    except ValueError:
        return JsonResponse({'error': 'Invalid accessed_page_Id parameter'}, status=400)

    user_name = request.headers.get('Username')
    logger.debug("post_activity user=%s page=%s", user_name, page_accessed)

    try:
        result = process_activity(user_name, search_word, page_accessed)
    except DataDocument.DoesNotExist:
        return JsonResponse({'error': 'Page not found'}, status=404)

    return bson_json_response(result)


@csrf_exempt
def update_feedback_api(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method'}, status=405)

    raw_recommendation = request.POST.get('recommendation')
    if not raw_recommendation:
        return JsonResponse({'error': 'Missing recommendation parameter'}, status=400)

    try:
        recommendation = json.loads(raw_recommendation)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid recommendation JSON'}, status=400)

    user_name = request.headers.get('Username')
    rating_feedback = request.POST.get('rating_feedback')
    updated_rating = request.POST.get('updated_rating')
    response = UpdateFeedback(
        user_name, recommendation, rating_feedback, updated_rating
    )
    return JsonResponse(response)


@csrf_exempt
def update_recommendation_feedback_api(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method'}, status=405)

    raw_recommendation = request.POST.get('recommendation')
    if not raw_recommendation:
        return JsonResponse({'error': 'Missing recommendation parameter'}, status=400)

    try:
        recommendation = json.loads(raw_recommendation)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid recommendation JSON'}, status=400)

    user_name = request.headers.get('Username')
    recommendation_feedback = request.POST.get('recommendation_feedback')
    willing_feedback = request.POST.get('willingness_feedback')
    response = UpdateRecommendationFeedback(
        user_name, recommendation, recommendation_feedback, willing_feedback
    )
    return JsonResponse(response)


@csrf_exempt
def update_recommendation_view_feedback_api(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method'}, status=405)

    raw_recommendation = request.POST.get('recommendation')
    if not raw_recommendation:
        return JsonResponse({'error': 'Missing recommendation parameter'}, status=400)

    try:
        recommendation = json.loads(raw_recommendation)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid recommendation JSON'}, status=400)

    user_name = request.headers.get('Username')
    recommendation_feedback = request.POST.get('recommendation_feedback')
    response = UpdateRecommendationViewFeedback(
        user_name, recommendation, recommendation_feedback
    )
    return JsonResponse(response)
