"""URL configuration for recommendation project."""

from django.contrib import admin
from django.urls import path

import fetchResults.views
from recommenderService import views as recommender_views
from testDb import views as test_db_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path(
        'test-mongoengine/',
        test_db_views.test_mongoengine_connection,
        name='test_mongoengine',
    ),
    path(
        'filter_results/',
        fetchResults.views.filter_results_api,
        name='filter_results',
    ),
    path(
        'get_recommendation/',
        recommender_views.get_recommendation_api,
        name='process_recommendation',
    ),
    path(
        'process_activity/',
        recommender_views.post_activity_api,
        name='process_activity',
    ),
    path(
        'get_page/',
        fetchResults.views.fetch_result_api,
        name='fetch_a_page',
    ),
    path(
        'update_feedback/',
        recommender_views.update_feedback_api,
        name='update_feedback',
    ),
    path(
        'update_recommendation_feedback/',
        recommender_views.update_recommendation_feedback_api,
        name='update_recommendation_feedback',
    ),
    path(
        'update_recommendation_view_feedback/',
        recommender_views.update_recommendation_view_feedback_api,
        name='update_recommendation_view_feedback',
    ),
]
