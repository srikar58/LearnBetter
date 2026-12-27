import logging

from bson import ObjectId
from mongoengine.errors import DoesNotExist, ValidationError

from .models import Recommendations

logger = logging.getLogger(__name__)


def _get_recommendation(recommendation: dict) -> Recommendations | None:
    rec_id = recommendation['_id']['$oid']
    if not ObjectId.is_valid(rec_id):
        logger.warning("Invalid recommendation ObjectId received")
        return None
    return Recommendations.objects(id=rec_id).first()


def UpdateFeedback(
    user_name: str | None,
    recommendation: dict,
    rating_feedback: str | None,
    updated_rating: str | int | None,
) -> dict:
    try:
        recommendation_obj = _get_recommendation(recommendation)
        if recommendation_obj is None:
            return {'Status': 'Failed'}

        if rating_feedback != 'yes' and updated_rating not in (None, ''):
            parsed_rating = int(updated_rating)
            if parsed_rating != -1:
                if not 0 <= parsed_rating <= 5:
                    logger.warning(
                        "Out-of-range updated_rating received: %s", parsed_rating
                    )
                    return {'Status': 'Failed'}
                recommendation_obj.UpdatedKnowledge = parsed_rating

        recommendation_obj.UserAgreement = {
            'rating_feedback': rating_feedback,
        }
        recommendation_obj.save()
        logger.debug("Updated rating feedback for recommendation %s", recommendation_obj.id)
        return {'Status': 'Success'}
    except (KeyError, TypeError, ValueError, ValidationError, DoesNotExist) as exc:
        logger.warning("Failed to update feedback: %s", exc)
        return {'Status': 'Failed'}


def UpdateRecommendationFeedback(
    user_name: str | None,
    recommendation: dict,
    recommendation_feedback: str | int | None,
    willing_feedback: str | int | None = None,
) -> dict:
    try:
        recommendation_obj = _get_recommendation(recommendation)
        if recommendation_obj is None:
            return {'Status': 'Failed'}

        if recommendation_obj.UserAgreement is None:
            recommendation_obj.UserAgreement = {}
        recommendation_obj.UserAgreement['recommendation_feedback'] = recommendation_feedback
        if willing_feedback is not None:
            recommendation_obj.UserAgreement['next_recommendation_willingness_feedback'] = willing_feedback
        recommendation_obj.UserAgreement['accessed'] = 'yes'
        recommendation_obj.save()
        logger.debug(
            "Updated recommendation feedback for recommendation %s",
            recommendation_obj.id,
        )
        return {'Status': 'Success'}
    except (KeyError, TypeError, ValueError, ValidationError, DoesNotExist) as exc:
        logger.warning("Failed to update recommendation feedback: %s", exc)
        return {'Status': 'Failed'}


def UpdateRecommendationViewFeedback(
    user_name: str | None,
    recommendation: dict,
    recommendation_feedback: str | None,
) -> dict:
    try:
        recommendation_obj = _get_recommendation(recommendation)
        if recommendation_obj is None:
            return {'Status': 'Failed'}

        if recommendation_obj.UserAgreement is None:
            recommendation_obj.UserAgreement = {}
        recommendation_obj.UserAgreement['recommendation_view_feedback'] = recommendation_feedback
        recommendation_obj.save()
        logger.debug(
            "Updated recommendation view feedback for recommendation %s",
            recommendation_obj.id,
        )
        return {'Status': 'Success'}
    except (KeyError, TypeError, ValueError, ValidationError, DoesNotExist) as exc:
        logger.warning("Failed to update recommendation view feedback: %s", exc)
        return {'Status': 'Failed'}
