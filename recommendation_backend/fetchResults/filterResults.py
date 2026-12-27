import logging

from .models import DataDocument

logger = logging.getLogger(__name__)


def build_keyword_query(search_terms: list[str], extra_filters: dict | None = None) -> dict:
    """Build a NoSQL-injection-safe MongoDB query matching any keyword literally.

    Uses $getField with $literal so user-supplied terms containing '.', '$',
    or other special characters cannot be interpreted as operators or paths.
    """
    query: dict = {
        '$or': [
            {
                '$expr': {
                    '$ne': [
                        {
                            '$type': {
                                '$getField': {
                                    'field': {'$literal': term},
                                    'input': '$Keywords',
                                }
                            }
                        },
                        'missing',
                    ]
                }
            }
            for term in search_terms
        ]
    }
    if extra_filters:
        query.update(extra_filters)
    return query


def calculate_score(document: DataDocument, search_terms: list[str]) -> int:
    keywords = document.Keywords or {}
    return sum(keywords.get(term, 0) for term in search_terms)


def process_filter(search_word: str) -> list[dict]:
    if not search_word or not search_word.strip():
        return []

    search_word_array = search_word.lower().split()
    logger.debug("Filtering for search terms: %s", search_word_array)

    query = build_keyword_query(search_word_array)
    results = DataDocument.objects(__raw__=query)

    ranked_results = [
        (doc, calculate_score(doc, search_word_array)) for doc in results
    ]
    ranked_results.sort(key=lambda item: item[1], reverse=True)

    serialized_results = []
    for doc, score in ranked_results:
        logger.debug("Document ID: %s - Match Score: %s", doc.ID, score)
        serialized_result = doc.to_mongo().to_dict()
        serialized_result['matchscore'] = score
        serialized_results.append(serialized_result)

    return serialized_results
