import mongoengine

from fetchResults import models as results_models


class Recommendations(mongoengine.Document):
    SearchTerm = mongoengine.StringField()
    Recommendation = mongoengine.ReferenceField(results_models.DataDocument)
    Feedback = mongoengine.IntField()
    PredictedKnowledge = mongoengine.IntField()
    UserAgreement = mongoengine.DictField()
    UpdatedKnowledge = mongoengine.IntField()
    TimeStamp = mongoengine.DateTimeField()
    RecommendationLevel = mongoengine.StringField()


class UserActivity(mongoengine.EmbeddedDocument):
    Topic = mongoengine.StringField()
    SearchTerms = mongoengine.ListField(mongoengine.StringField())
    PagesAccessed = mongoengine.ListField(
        mongoengine.ReferenceField(results_models.DataDocument)
    )
    Level = mongoengine.StringField()
    ActiveRecommendation = mongoengine.ReferenceField(Recommendations)


class User(mongoengine.Document):
    UserName = mongoengine.StringField()
    Activity = mongoengine.EmbeddedDocumentListField(UserActivity)
    RecommendationsFeed = mongoengine.ListField(
        mongoengine.ReferenceField(Recommendations)
    )
