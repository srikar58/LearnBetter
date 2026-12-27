export interface SearchResult {
  Topic: string;
  Summary: string;
  Content: string;
  Link: string;
  SubTopic: string;
  ID: number;
}

export interface RecommendationObject {
  _id: {
    $oid: string;
  };
  SearchTerm: string;
  PredictedKnowledge: number;
}

export interface Recommendation {
  document: SearchResult;
  recommendation_obj: RecommendationObject;
  Status: boolean;
}
