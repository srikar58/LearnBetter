from datetime import datetime, timedelta, timezone
import logging

from mongoengine.queryset import Q

from fetchResults import models as results_models
from fetchResults.filterResults import build_keyword_query
from .models import Recommendations, User, UserActivity

logger = logging.getLogger(__name__)


def process_recommendation(user_name: str, search_term: str) -> dict:
    search_term = (search_term or '').lower()
    logger.debug("Processing recommendation for term=%s", search_term)

    try:
        user_document = User.objects.get(UserName=user_name)
    except User.DoesNotExist:
        user_document = User(UserName=user_name)
        user_document.save()
        logger.info("Registered a new user: %s", user_name)

    matching_activities = [
        activity
        for activity in user_document.Activity
        if search_term in activity.SearchTerms
    ]

    if not matching_activities:
        data_document = fetch_results(search_term)
        if data_document is None:
            return {'Status': False}

        matching_activity = [
            activity
            for activity in user_document.Activity
            if data_document.Topic == activity.Topic
        ]
        if not matching_activity:
            knowledge_level = 0
            recommendation = save_recommendation_to_db(
                search_term, data_document, knowledge_level
            )
            save_new_user_to_db(
                user_document, search_term, recommendation, 'Basic_1', data_document
            )
            logger.debug("Created new recommendation")
            return {
                'document': data_document.to_mongo().to_dict(),
                'recommendation_obj': recommendation.to_mongo().to_dict(),
                'Status': True,
            }
        elif (
            matching_activity[0].ActiveRecommendation is not None
            and matching_activity[0].ActiveRecommendation.Recommendation == data_document
        ):
            matching_activity[0].SearchTerms.append(search_term)
            user_document.save()
            logger.debug("Returning existing active recommendation")
            return {
                'document': data_document.to_mongo().to_dict(),
                'recommendation_obj': matching_activity[0]
                .ActiveRecommendation.to_mongo()
                .to_dict(),
                'Status': True,
            }
        else:
            matching_activity[0].SearchTerms.append(search_term)
            user_document.save()
            matching_activities.append(matching_activity[0])

    matching_activities.sort(key=lambda activity: len(activity.PagesAccessed), reverse=True)

    data_document = None
    matched_activity = None
    for activity in matching_activities:
        categories = next_level(activity.Level, 0)
        data_document = results_models.DataDocument.objects(
            Q(Topic__icontains=activity.Topic)
            & Q(Category_A=categories[0])
            & Q(Category_B=categories[1])
        ).first()
        if data_document is None:
            categories = next_level(activity.Level, 1)
            logger.debug(
                "Falling back to next tier: topic=%s, catA=%s, catB=%s",
                activity.Topic,
                categories[0],
                categories[1],
            )
            data_document = results_models.DataDocument.objects(
                Q(Topic__icontains=activity.Topic)
                & Q(Category_A=categories[0])
                & Q(Category_B=categories[1])
            ).first()
            matched_activity = activity
        else:
            matched_activity = activity
            break

    if matched_activity is not None and data_document is not None:
        is_fake_turn = matched_activity.RecommendationsViewed in (3, 7)
        if is_fake_turn:
            wrong_doc = generate_wrong_recommendation(matched_activity)
            if wrong_doc is not None:
                data_document = wrong_doc
            else:
                is_fake_turn = False

        if (
            matched_activity.ActiveRecommendation is not None
            and matched_activity.ActiveRecommendation.Recommendation == data_document
        ):
            logger.debug("Returning duplicate active recommendation")
            return {
                'document': data_document.to_mongo().to_dict(),
                'recommendation_obj': matched_activity.ActiveRecommendation.to_mongo().to_dict(),
                'Status': True,
            }

        knowledge_level = process_knowledge_level(matched_activity)
        if is_fake_turn:
            recommendation = save_recommendation_to_db(search_term, data_document, 1)
            matched_activity.FakeRecommendations.append(recommendation)
        else:
            recommendation = save_recommendation_to_db(
                search_term, data_document, knowledge_level
            )

        matched_activity.ActiveRecommendation = recommendation
        matched_activity.RecommendationsMade = (
            matched_activity.RecommendationsMade or 0
        ) + 1
        user_document.RecommendationsFeed.append(recommendation)
        user_document.save()
        logger.debug("Created progression recommendation")
        return {
            'document': data_document.to_mongo().to_dict(),
            'recommendation_obj': recommendation.to_mongo().to_dict(),
            'Status': True,
        }

    return {'Status': False}


def next_level(level: str, step: int) -> list[str]:
    categories = level.split('_')
    if step == 0:
        return [categories[0], str(int(categories[1]) + 1)]
    if step == 1:
        if 'Basic' in categories[0]:
            return ['Level 1', '1']
        category_a = int(categories[0].split(' ')[1])
        return [f'Level {category_a + 1}', '1']
    raise ValueError(f'Unsupported step value: {step}')


def save_new_user_to_db(
    user_document: User,
    search_term: str,
    recommendation: Recommendations,
    level: str,
    data_document: results_models.DataDocument,
) -> None:
    activity = UserActivity(
        Topic=data_document.Topic,
        SearchTerms=[search_term],
        Level=level,
        ActiveRecommendation=recommendation,
        RecommendationsMade=1,
        RecommendationsViewed=0,
        RecommendationsAccessed=[],
        FakeRecommendations=[],
    )
    user_document.RecommendationsFeed.append(recommendation)
    user_document.Activity.append(activity)
    user_document.save()


def generate_wrong_recommendation(matched_activity: UserActivity):
    fake_count = len(matched_activity.FakeRecommendations or [])
    if (
        fake_count == 0
        or matched_activity.FakeRecommendations[0] == matched_activity.ActiveRecommendation
    ):
        category_b = 1
    else:
        category_b = 2
    data_document = results_models.DataDocument.objects(
        Topic=matched_activity.Topic,
        Category_A='Level 0',
        Category_B=category_b,
    ).first()
    if data_document is not None:
        logger.debug("Selected wrong recommendation ID=%s", data_document.ID)
    return data_document


def save_recommendation_to_db(
    search_term: str,
    data_document: results_models.DataDocument,
    knowledge_level: int,
) -> Recommendations:
    est_offset = timedelta(hours=-4)
    recommendation = Recommendations(
        SearchTerm=search_term,
        Recommendation=data_document,
        PredictedKnowledge=knowledge_level,
        TimeStamp=datetime.now(timezone(est_offset)),
        UserAgreement={'accessed': 'no'},
    )
    recommendation.save()
    return recommendation


def process_knowledge_level(activity: UserActivity) -> int:
    unique_levels = {page.Category_A for page in activity.PagesAccessed}
    pages = len(unique_levels)
    logger.debug("Unique levels accessed in %s: %s", activity.Topic, pages)
    return pages


def fetch_results(search_term: str):
    if not search_term or not search_term.strip():
        return None

    search_word_array = search_term.lower().split()
    logger.debug("Fetching baseline recommendation for terms: %s", search_word_array)

    query = build_keyword_query(
        search_word_array,
        extra_filters={'Category_A': 'Level 1', 'Category_B': 1},
        operator='$and',
    )
    return results_models.DataDocument.objects(__raw__=query).first()
