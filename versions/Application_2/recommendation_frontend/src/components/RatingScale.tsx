import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  FormControlLabel,
  Radio,
  RadioGroup,
  Typography,
} from "@mui/material";
import { API_BASE_URL } from "../config";
import type { RecommendationObject } from "../types";
import CircularProgressBar from "./ProgressBar";
import ViewRecommendationModal from "./ViewRecommendationModal";

interface RatingScaleProps {
  recommendationObj: RecommendationObject;
  onFeedbackSent: () => void;
}

function RatingScale({
  recommendationObj,
  onFeedbackSent,
}: RatingScaleProps): React.ReactElement {
  const [ratings, setRatings] = useState(recommendationObj.PredictedKnowledge);
  const [ratingFeedback, setRatingFeedback] = useState<string>("");
  const [feedbackTabEnable, setFeedbackTabEnable] = useState<boolean>(true);
  const [isRecommendationViewsModalOpen, setIsRecommendationViewsModalOpen] =
    useState<boolean>(false);

  useEffect(() => {
    setRatings(recommendationObj.PredictedKnowledge);
    setRatingFeedback("");
    setFeedbackTabEnable(true);
    setIsRecommendationViewsModalOpen(false);
  }, [recommendationObj]);

  const feedbackButtonDisabled = ratingFeedback === "";

  const handleRecommendationViewFeedbackSubmit = async (feedback: string) => {
    const username = localStorage.getItem("username");
    const headers = { Username: String(username) };
    try {
      const formData = new FormData();
      formData.append("recommendation", JSON.stringify(recommendationObj));
      formData.append("recommendation_feedback", feedback);

      const response = await fetch(
        `${API_BASE_URL}/update_recommendation_view_feedback/`,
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
        setIsRecommendationViewsModalOpen(false);
      }
    } catch (error) {
      console.error("Failed to submit recommendation view feedback:", error);
    }
  };

  const handleUpdate = async () => {
    const username = localStorage.getItem("username");
    const headers = { Username: String(username) };
    try {
      const formData = new FormData();
      formData.append("recommendation", JSON.stringify(recommendationObj));
      formData.append("rating_feedback", ratingFeedback);
      formData.append("updated_rating", "-1");

      const response = await fetch(`${API_BASE_URL}/update_feedback/`, {
        method: "POST",
        body: formData,
        headers,
      });

      if (!response.ok) {
        throw new Error(response.statusText);
      }

      const jsonResponse = await response.json();
      if (jsonResponse.Status === "Success") {
        setFeedbackTabEnable(false);
        onFeedbackSent();
        setIsRecommendationViewsModalOpen(true);
      }
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    }
  };

  return (
    <div style={{ marginTop: "10px" }}>
      {feedbackTabEnable ? (
        <div>
          <Typography variant="body2" gutterBottom style={{ fontSize: "15px" }}>
            <b>Provide Feedback :</b>
            <br />
            The recommendation above was given to you because the system
            determined that your level of understanding of the topic is:
          </Typography>
          <div style={{ position: "relative", textAlign: "center" }}>
            <CircularProgressBar
              selectedValue={ratings}
              maxValue={5}
              radius={50}
            />
          </div>
          <Box sx={{ mt: 1 }}>
            <Typography>
              Do you think the level of your understanding is correct?
            </Typography>
          </Box>
          <div>
            <RadioGroup
              name="ratingFeedback"
              value={ratingFeedback}
              onChange={(e) => setRatingFeedback(e.target.value)}
              row
            >
              <FormControlLabel
                value="yes"
                control={<Radio />}
                label="Yes"
                labelPlacement="end"
              />
              <FormControlLabel
                value="no"
                control={<Radio />}
                label="No"
                labelPlacement="end"
              />
              <FormControlLabel
                value="maybe"
                control={<Radio />}
                label="Maybe"
                labelPlacement="end"
              />
            </RadioGroup>
            <p>Please Submit the Feedback</p>
          </div>
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdate}
              disabled={feedbackButtonDisabled}
            >
              Send Feedback
            </Button>
          </Box>
        </div>
      ) : (
        <div>
          <ViewRecommendationModal
            open={isRecommendationViewsModalOpen}
            onClose={() => setIsRecommendationViewsModalOpen(false)}
            onRecommendationFeedbackSubmit={
              handleRecommendationViewFeedbackSubmit
            }
          />
          <Typography align="center" sx={{ fontWeight: "bold" }}>
            The System will use this information to improve the system in the
            future!
          </Typography>
        </div>
      )}
    </div>
  );
}

export default RatingScale;
