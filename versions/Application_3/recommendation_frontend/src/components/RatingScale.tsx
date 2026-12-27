import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  FormControlLabel,
  Radio,
  RadioGroup,
  Slider,
  Typography,
} from "@mui/material";
import { API_BASE_URL } from "../config";
import type { RecommendationObject } from "../types";
import CircularProgressBar from "./ProgressBar";
import ViewRecommendationModal from "./ViewRecommendationModal";

const marks = [
  { value: 0, label: "0" },
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5" },
];

interface RatingScaleProps {
  recommendationObj: RecommendationObject;
  onFeedbackSent: () => void;
}

function RatingScale({
  recommendationObj,
  onFeedbackSent,
}: RatingScaleProps): React.ReactElement {
  const [ratings, setRatings] = useState(recommendationObj.PredictedKnowledge);
  const [updatedRating, setUpdatedRating] = useState<number>(
    recommendationObj.PredictedKnowledge
  );
  const [ratingFeedback, setRatingFeedback] = useState<string>("");
  const [feedbackTabEnable, setFeedbackTabEnable] = useState<boolean>(true);
  const [feedbackButtonDisabled, setFeedbackButtonDisabled] =
    useState<boolean>(true);
  const [isRecommendationViewsModalOpen, setIsRecommendationViewsModalOpen] =
    useState<boolean>(false);

  useEffect(() => {
    setRatings(recommendationObj.PredictedKnowledge);
    setUpdatedRating(recommendationObj.PredictedKnowledge);
    setRatingFeedback("");
    setFeedbackTabEnable(true);
    setFeedbackButtonDisabled(true);
    setIsRecommendationViewsModalOpen(false);
  }, [recommendationObj]);

  const handleRatingChange = (newValue: number | number[]) => {
    if (typeof newValue === "number") {
      setUpdatedRating(newValue);
      setRatingFeedback(newValue === ratings ? "yes" : "no");
      setFeedbackButtonDisabled(false);
    }
  };

  const handleRatingFeedbackChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRatingFeedback(event.target.value);
    setFeedbackButtonDisabled(false);
  };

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
      formData.append("updated_rating", String(updatedRating));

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
          <Typography variant="body2" gutterBottom style={{ fontSize: "1rem" }}>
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
            <Typography style={{ fontSize: "1rem" }}>
              Do you think the level of your understanding is correct?
            </Typography>
          </Box>
          <div>
            <div style={{ position: "relative" }}>
              <Slider
                value={updatedRating}
                onChange={(_e, newValue) => handleRatingChange(newValue)}
                min={0}
                max={5}
                step={1}
                marks={marks}
              />
            </div>
            <div className="scaleValues">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>
          <div>
            <RadioGroup
              name="ratingFeedback"
              value={ratingFeedback}
              onChange={handleRatingFeedbackChange}
              row
            >
              <FormControlLabel
                value="yes"
                control={<Radio />}
                label="Yes"
                labelPlacement="end"
              />
            </RadioGroup>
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
