import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Grid from "@mui/material/Grid";
import DOMPurify from "dompurify";
import { API_BASE_URL } from "../config";
import type { Recommendation, SearchResult } from "../types";
import FeedbackModal from "./FeedbackModal";
import RatingScale from "./RatingScale";

const EMPTY_RECOMMENDATION: Recommendation = {
  document: {
    Topic: "",
    Summary: "",
    Content: "",
    Link: "",
    SubTopic: "",
    ID: -1,
  },
  recommendation_obj: {
    _id: {
      $oid: "",
    },
    SearchTerm: "",
    PredictedKnowledge: -1,
  },
  Status: false,
};

function ResultsPage(): React.ReactElement {
  const { term } = useParams<{ term: string }>();
  const [searchTerm, setSearchTerm] = useState(term ?? "");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [recommendation, setRecommendation] =
    useState<Recommendation>(EMPTY_RECOMMENDATION);
  const [recommendationExist, setRecommendationExist] =
    useState<boolean>(false);
  const [isFeedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const activeTerm = term ?? "";
    setSearchTerm(activeTerm);
    setFeedbackSent(false);

    if (activeTerm.trim() === "") {
      return;
    }

    let cancelled = false;

    const fetchResults = async () => {
      const username = localStorage.getItem("username");
      const headers = { Username: String(username) };
      try {
        const endpoint = `${API_BASE_URL}/filter_results/?search_term=${encodeURIComponent(
          activeTerm
        )}`;
        const response = await fetch(endpoint, { headers });

        if (!response.ok) {
          throw new Error(response.statusText);
        }

        const jsonResponse = await response.json();
        if (cancelled) {
          return;
        }

        if (jsonResponse.Status === "Not Found") {
          alert("Please enter the Search terms as directed by the researcher.");
          navigate("/");
        } else {
          setResults(jsonResponse.results);
          if (jsonResponse.recommendation?.Status) {
            setRecommendation(jsonResponse.recommendation);
            setRecommendationExist(true);
          } else {
            setRecommendationExist(false);
          }
        }
      } catch (error) {
        console.error("An error occurred:", error);
      }
    };

    fetchResults();

    return () => {
      cancelled = true;
    };
  }, [term, navigate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed !== "") {
      navigate(`/results/${encodeURIComponent(trimmed)}`);
    }
  };

  const handleReadMore = async (resultID: number) => {
    const username = localStorage.getItem("username");
    const headers = { Username: String(username) };
    const activeTerm = term ?? searchTerm;
    try {
      const formData = new FormData();
      formData.append("search_term", activeTerm);
      formData.append("accessed_page_Id", String(resultID));

      const response = await fetch(`${API_BASE_URL}/process_activity/`, {
        method: "POST",
        body: formData,
        headers,
      });

      if (!response.ok) {
        throw new Error(response.statusText);
      }

      await response.json();
      navigate(
        `/search/${encodeURIComponent(activeTerm)}/page/${encodeURIComponent(
          String(resultID)
        )}`
      );
    } catch (error) {
      console.error("An error occurred:", error);
    }
  };

  const handleFeedbackSubmit = async (feedback: number) => {
    const username = localStorage.getItem("username");
    const headers = { Username: String(username) };
    try {
      const formData = new FormData();
      formData.append(
        "recommendation",
        JSON.stringify(recommendation.recommendation_obj)
      );
      formData.append("recommendation_feedback", String(feedback));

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
        handleReadMore(recommendation.document.ID);
      }
    } catch (error) {
      console.error("Failed to submit recommendation feedback:", error);
    }
  };

  return (
    <div className="resultsPage">
      <div className="searchBar">
        <header>
          <form className="search-box" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="What are you looking for?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </form>
          {results.length > 1 && <p>Search Results: {results.length}</p>}
        </header>
      </div>
      <div className="resultsSection">
        <Grid container spacing={2}>
          <Grid size={8}>
            <div className="results">
            {results.length > 1 &&
              results.map((result) => (
                <div className="result" key={result.ID}>
                  <h3>{result.Topic}</h3>
                  <p className="subtopic">{result.SubTopic}</p>
                  <p
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(result.Summary),
                    }}
                  />
                  <button
                    rel="nofollow"
                    onClick={() => handleReadMore(result.ID)}
                  >
                    Read More
                  </button>
                </div>
              ))}
            </div>
          </Grid>
          <Grid size={4}>
            {recommendationExist ? (
              <div className="recommendation">
                <div
                  style={{
                    maxWidth: "90%",
                    marginLeft: "5%",
                    marginRight: "5%",
                    boxSizing: "border-box",
                    alignItems: "center",
                    padding: "4%",
                  }}
                >
                  <h2 style={{ marginBottom: "16px" }}>Recommended for you</h2>
                  <div className="result">
                    <h3>{recommendation.document.Topic}</h3>
                    <p className="subtopic">
                      {recommendation.document.SubTopic}
                    </p>
                    <p
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(
                          recommendation.document.Summary
                        ),
                      }}
                    />
                    <button
                      rel="nofollow"
                      onClick={() => {
                        feedbackSent
                          ? setFeedbackModalOpen(true)
                          : alert(
                              "Please provide feedback before Reading this recommended page!"
                            );
                      }}
                    >
                      Read More
                    </button>
                  </div>
                  <RatingScale
                    recommendationObj={recommendation.recommendation_obj}
                    onFeedbackSent={() => {
                      setFeedbackSent(true);
                    }}
                  />
                </div>
              </div>
            ) : (
              <div>
                <p></p>
              </div>
            )}
          </Grid>
        </Grid>
      </div>
      <FeedbackModal
        open={isFeedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        onRecommendationFeedbackSubmit={(feedback) => {
          handleFeedbackSubmit(feedback);
        }}
      />
    </div>
  );
}

export default ResultsPage;
