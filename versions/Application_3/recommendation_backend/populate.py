from collections import defaultdict
import os
import sys

import mongoengine
import pandas as pd

from fetchResults.models import DataDocument

DEFAULT_DB_NAME = 'recommendation_app_3'


def connect_db() -> None:
    mongoengine.connect(
        db=os.environ.get('MONGO_DB_NAME', DEFAULT_DB_NAME),
        host=os.environ.get('MONGO_DB_HOST', 'localhost'),
        port=int(os.environ.get('MONGO_DB_PORT', '27017')),
    )


def populate_from_ods(ods_file_path: str) -> int:
    data_df = pd.read_excel(ods_file_path)
    saved_count = 0

    for _, row in data_df.iterrows():
        topic = '' if pd.isna(row['Topic']) else str(row['Topic'])
        sub_topic = '' if pd.isna(row['Sub-topic']) else str(row['Sub-topic'])
        content = '' if pd.isna(row['Content']) else str(row['Content'])
        summary = '' if pd.isna(row['Summary']) else str(row['Summary'])
        link = '' if pd.isna(row['Link']) else str(row['Link'])
        category_a = '' if pd.isna(row['Category_A']) else str(row['Category_A'])

        keyword_counts: dict[str, int] = defaultdict(int)
        keywords = topic.split() + sub_topic.split() + content.split()
        for keyword in keywords:
            keyword_counts[keyword.lower()] += 1

        document = DataDocument(
            ID=int(row['ID']),
            Topic=topic,
            SubTopic=sub_topic,
            Link=link,
            Category_A=category_a,
            Category_B=int(row['Category_B']),
            Summary=summary,
            Content=content,
            Keywords=dict(keyword_counts),
        )
        try:
            document.save()
            saved_count += 1
        except mongoengine.ValidationError as exc:
            print(f"Validation error for ID {row['ID']}: {exc}")

    return saved_count


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: python populate.py <ods_file_path>")
        sys.exit(1)

    ods_file_path = sys.argv[1]
    if not os.path.isfile(ods_file_path):
        print(f"File not found: {ods_file_path}")
        sys.exit(1)

    connect_db()
    count = populate_from_ods(ods_file_path)
    print(f"Saved {count} documents to MongoDB.")


if __name__ == '__main__':
    main()
