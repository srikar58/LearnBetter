import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Grid from "@mui/material/Grid";
import DOMPurify from "dompurify";
import { API_BASE_URL } from "../config";
import type { Recommendation, SearchResult } from "../types";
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

  const recordActivity = async (resultID: number) => {
    const username = localStorage.getItem("username");
    const headers = { Username: String(username) };
    const activeTerm = term ?? searchTerm;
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
  };

  const handleReadMore = async (result: SearchResult) => {
    const activeTerm = term ?? searchTerm;
    try {
      await recordActivity(result.ID);
      navigate(
        `/search/${encodeURIComponent(activeTerm)}/page/${encodeURIComponent(
          String(result.ID)
        )}`,
        {
          state: {
            document: result,
            isRecommendation: false,
          },
        }
      );
    } catch (error) {
      console.error("An error occurred:", error);
    }
  };

  const handleRecommendationReadMore = async () => {
    const activeTerm = term ?? searchTerm;
    try {
      await recordActivity(recommendation.document.ID);
      navigate(
        `/search/${encodeURIComponent(activeTerm)}/page/${encodeURIComponent(
          String(recommendation.document.ID)
        )}`,
        {
          state: {
            document: recommendation.document,
            recommendation_obj: recommendation.recommendation_obj,
            isRecommendation: true,
          },
        }
      );
    } catch (error) {
      console.error("Failed to open recommendation:", error);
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
                      onClick={() => handleReadMore(result)}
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
                          ? handleRecommendationReadMore()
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
    </div>
  );
}

export default ResultsPage;
