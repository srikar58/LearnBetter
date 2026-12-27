from .models import DataDocument


def fetchPage(username: str | None, page_id: int) -> dict | None:
    try:
        document = DataDocument.objects.get(ID=page_id)
    except DataDocument.DoesNotExist:
        return None
    return document.to_mongo().to_dict()
