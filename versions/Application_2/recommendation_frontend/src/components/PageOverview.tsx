import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Button from "@mui/material/Button";
import DOMPurify from "dompurify";
import { API_BASE_URL } from "../config";
import type { RecommendationObject, SearchResult } from "../types";
import FeedbackModal from "./FeedbackModal";

const styles = {
  backButton: {
    marginTop: "20px",
  },
};

const EMPTY_RESULT: SearchResult = {
  Topic: "",
  Summary: "",
  Content: "",
  Link: "",
  SubTopic: "",
  ID: 0,
};

interface PageOverviewState {
  document?: SearchResult;
  recommendation_obj?: RecommendationObject;
  isRecommendation?: boolean;
}

function PageOverview(): React.ReactElement {
  const location = useLocation();
  const navigate = useNavigate();
  const { pageID, term } = useParams<{ pageID: string; term: string }>();
  const state = (location.state as PageOverviewState | null) ?? null;

  const [result, setResult] = useState<SearchResult>(
    state?.document ?? EMPTY_RESULT
  );
  const [isRecommendation, setIsRecommendation] = useState<boolean>(
    Boolean(state?.isRecommendation)
  );
  const [recommendationObj, setRecommendationObj] = useState<
    RecommendationObject | undefined
  >(state?.recommendation_obj);
  const [isFeedbackModalOpen, setFeedbackModalOpen] = useState(false);

  useEffect(() => {
    if (state?.document) {
      setResult(state.document);
      setIsRecommendation(Boolean(state.isRecommendation));
      setRecommendationObj(state.recommendation_obj);
      return;
    }

    if (!pageID) {
      return;
    }

    let cancelled = false;
    const fetchResultDetails = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/get_page/?pageID=${encodeURIComponent(pageID)}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch result details");
        }
        const resultData: SearchResult = await response.json();
        if (!cancelled) {
          setResult(resultData);
        }
      } catch (error) {
        console.error("An error occurred:", error);
      }
    };

    fetchResultDetails();
    return () => {
      cancelled = true;
    };
  }, [pageID, state]);

  const resultsPath = `/results/${encodeURIComponent(term ?? "")}`;

  const handleFeedbackSubmit = async (
    feedback: string,
    willingFeedback: string
  ) => {
    const username = localStorage.getItem("username");
    const headers = { Username: String(username) };
    try {
      const formData = new FormData();
      formData.append("recommendation", JSON.stringify(recommendationObj));
      formData.append("recommendation_feedback", feedback);
      formData.append("willingness_feedback", willingFeedback);

      const response = await fetch(
        `${API_BASE_URL}/update_recommendation_feedback/`,
        {
          method: "POST",
          body: formData,
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(response.statusText);
      }

      const jsonResponse = await response.json();
      if (jsonResponse.Status === "Success") {
        setFeedbackModalOpen(false);
        navigate(resultsPath);
      }
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    }
  };

  const handleBackToResults = () => {
    if (isRecommendation && recommendationObj) {
      setFeedbackModalOpen(true);
    } else {
      navigate(resultsPath);
    }
  };

  return (
    <div>
      <div className="resultsSection">
        <div className="result" key={result.ID}>
          <h3>{result.Topic}</h3>
          <p className="subtopic">{result.SubTopic}</p>
          <p
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(result.Content),
            }}
          />
        </div>
        <Button
          variant="outlined"
          style={styles.backButton}
          onClick={handleBackToResults}
        >
          Back to Results
        </Button>
      </div>
      <FeedbackModal
        open={isFeedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        onFeedbackSubmit={(recommendationFeedback, willingFeedback) => {
          handleFeedbackSubmit(recommendationFeedback, willingFeedback);
        }}
      />
    </div>
  );
}

export default PageOverview;
