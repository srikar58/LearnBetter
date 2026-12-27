import * as React from "react";
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import CssBaseline from "@mui/material/CssBaseline";
import FormControlLabel from "@mui/material/FormControlLabel";
import Modal from "@mui/material/Modal";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";

const style = {
  position: "absolute" as const,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
};

interface RecommendationFeedbackModalProps {
  open: boolean;
  onClose: () => void;
  onRecommendationFeedbackSubmit: (feedback: string) => void;
}

export default function ViewRecommendationModal({
  open,
  onClose,
  onRecommendationFeedbackSubmit,
}: RecommendationFeedbackModalProps): React.ReactElement {
  const [recommendationViewFeedback, setRecommendationViewFeedback] =
    useState<string>("");

  const handleSubmit = () => {
    onRecommendationFeedbackSubmit(recommendationViewFeedback);
  };

  return (
    <div className="overlay hidden">
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Container component="main" maxWidth="xs">
            <CssBaseline />
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Typography component="h1" variant="h5">
                Feedback
              </Typography>
              <Typography component="h2" sx={{ textAlign: "left" }}>
                How willing are you to view the recommended item?
              </Typography>
              <div style={{ position: "relative", width: "100%" }}>
                <RadioGroup
                  name="ratingFeedback"
                  value={recommendationViewFeedback}
                  onChange={(e) =>
                    setRecommendationViewFeedback(e.target.value)
                  }
                >
                  <FormControlLabel
                    value="not willing"
                    control={<Radio />}
                    label="Not willing"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="not really willing"
                    control={<Radio />}
                    label="Not really willing"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="undecided"
                    control={<Radio />}
                    label="undecided"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="somewhat willing"
                    control={<Radio />}
                    label="Somewhat willing"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="willing"
                    control={<Radio />}
                    label="Willing"
                    labelPlacement="end"
                  />
                </RadioGroup>
              </div>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                onClick={handleSubmit}
                disabled={recommendationViewFeedback === ""}
              >
                Submit
              </Button>
            </Box>
          </Container>
        </Box>
      </Modal>
    </div>
  );
}
