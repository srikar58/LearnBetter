import logging

from django.http import JsonResponse

from recommendation.http_utils import bson_json_response
from recommenderService import processRecommendation
from .fetchPage import fetchPage
from .filterResults import process_filter

logger = logging.getLogger(__name__)


def filter_results_api(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Invalid request method'}, status=405)

    search_word = request.GET.get('search_term')
    if search_word is None:
        return JsonResponse({'error': 'Missing search_term parameter'}, status=400)

    user = request.headers.get('Username')
    logger.debug("filter_results called for user=%s", user)

    results = process_filter(search_word)
    if not results:
        response = {'Status': 'Not Found'}
    else:
        recommendation = processRecommendation.process_recommendation(
            user, search_word
        )
        response = {
            'results': results,
            'recommendation': recommendation,
            'Status': 'Success',
        }

    return bson_json_response(response)


def fetch_result_api(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Invalid request method'}, status=405)

    raw_page_id = request.GET.get('pageID')
    if raw_page_id is None:
        return JsonResponse({'error': 'Missing pageID parameter'}, status=400)

    try:
        page_id = int(raw_page_id)
    except ValueError:
        return JsonResponse({'error': 'Invalid pageID parameter'}, status=400)

    user = request.headers.get('Username')
    result = fetchPage(user, page_id)
    if result is None:
        return JsonResponse({'error': 'Page not found'}, status=404)

    return bson_json_response(result)
