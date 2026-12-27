from mongoengine import Document, IntField, StringField


class Person(Document):
    first_name = StringField(max_length=50)
    last_name = StringField(max_length=50)
    age = IntField()
