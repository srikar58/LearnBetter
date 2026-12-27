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
  const [updatedRating, setUpdatedRating] = useState<number>(-1);
  const [ratingFeedback, setRatingFeedback] = useState<string>("");
  const [feedbackTabEnable, setFeedbackTabEnable] = useState<boolean>(true);

  useEffect(() => {
    setRatings(recommendationObj.PredictedKnowledge);
    setUpdatedRating(-1);
    setRatingFeedback("");
    setFeedbackTabEnable(true);
  }, [recommendationObj]);

  const feedbackButtonDisabled = ratingFeedback === "";

  const handleRatingFeedbackChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRatingFeedback(event.target.value);
  };

  const handleRatingChange = (newValue: number | number[]) => {
    if (typeof newValue === "number") {
      setUpdatedRating(newValue);
      setRatings(newValue);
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
          <div style={{ position: "relative" }}>
            <Slider
              value={ratings}
              onChange={(_e, newValue) => handleRatingChange(newValue)}
              min={0}
              max={5}
              step={1}
              marks={marks}
              disabled
            />
            <div className="scaleValues">
              <span>Low</span>
              <span>High</span>
            </div>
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
              onChange={handleRatingFeedbackChange}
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
        <Typography align="center" sx={{ fontWeight: "bold" }}>
          Thank you for providing Feedback for this Item!
        </Typography>
      )}
    </div>
  );
}

export default RatingScale;
