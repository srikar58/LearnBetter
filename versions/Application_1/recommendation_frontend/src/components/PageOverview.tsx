import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "@mui/material/Button";
import DOMPurify from "dompurify";
import { API_BASE_URL } from "../config";
import type { SearchResult } from "../types";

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

function PageOverview(): React.ReactElement {
  const [result, setResult] = useState<SearchResult>(EMPTY_RESULT);
  const { pageID, term } = useParams<{ pageID: string; term: string }>();

  useEffect(() => {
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
  }, [pageID]);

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
        <Link to={`/results/${encodeURIComponent(term ?? "")}`}>
          <Button variant="outlined" style={styles.backButton}>
            Back to Results
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default PageOverview;
