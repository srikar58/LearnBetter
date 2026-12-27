import logging

import mongoengine

from fetchResults import models as results_models
from .models import User, UserActivity

logger = logging.getLogger(__name__)


def process_activity(user_name: str, search_term: str, page_accessed: int) -> dict:
    search_term = search_term.lower()
    page_document = results_models.DataDocument.objects.get(ID=page_accessed)

    try:
        existing_user_document = User.objects.get(UserName=user_name)
    except User.DoesNotExist:
        existing_user_document = User(UserName=user_name)

    existing_activity = next(
        (
            activity
            for activity in existing_user_document.Activity
            if activity.Topic == page_document.Topic
        ),
        None,
    )

    if not existing_activity:
        existing_activity = UserActivity(Topic=page_document.Topic)
        existing_user_document.Activity.append(existing_activity)

    if search_term not in existing_activity.SearchTerms:
        existing_activity.SearchTerms.append(search_term)

    existing_activity.PagesAccessed.append(page_document)

    logger.debug("Recording activity for topic=%s", existing_activity.Topic)
    current_level = f"{page_document.Category_A}_{page_document.Category_B}"
    current_level_val = level_calc(
        page_document.Category_A, page_document.Category_B
    )

    if existing_activity.Level is not None:
        level_parts = existing_activity.Level.split("_")
        existing_level_val = level_calc(level_parts[0], int(level_parts[1]))
    else:
        existing_level_val = None

    if existing_level_val is None or current_level_val > existing_level_val:
        existing_activity.Level = current_level

    if (
        existing_activity.ActiveRecommendation is not None
        and existing_activity.ActiveRecommendation.Recommendation == page_document
    ):
        existing_activity.RecommendationsViewed = (
            existing_activity.RecommendationsViewed or 0
        ) + 1
        logger.debug(
            "Recommendation viewed for term=%s",
            existing_activity.ActiveRecommendation.SearchTerm,
        )
        existing_activity.RecommendationsAccessed.append(
            existing_activity.ActiveRecommendation
        )

    try:
        existing_user_document.save()
    except mongoengine.ValidationError as exc:
        logger.error("Validation error saving user activity: %s", exc)
    return {'activity working': 'yes'}


def level_calc(category_a: str, category_b: int) -> int:
    if category_a == 'Basic':
        level1 = 0
    else:
        level1 = int(category_a.split(' ')[1])

    return (level1 * 10000) + category_b
