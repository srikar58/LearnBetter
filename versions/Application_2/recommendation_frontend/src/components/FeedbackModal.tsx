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
  width: 600,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
};

interface RecommendationFeedbackModalProps {
  open: boolean;
  onClose: () => void;
  onFeedbackSubmit: (
    recommendationFeedback: string,
    willingFeedback: string
  ) => void;
}

export default function FeedbackModal({
  open,
  onClose,
  onFeedbackSubmit,
}: RecommendationFeedbackModalProps): React.ReactElement {
  const [recommendationFeedback, setRecommendationFeedback] =
    useState<string>("");
  const [willingFeedback, setWillingFeedback] = useState<string>("");

  const handleSubmit = () => {
    onFeedbackSubmit(recommendationFeedback, willingFeedback);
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
                How relevant do you find the information on this page?
              </Typography>
              <div style={{ position: "relative", width: "100%" }}>
                <RadioGroup
                  name="relevanceFeedback"
                  value={recommendationFeedback}
                  onChange={(e) => setRecommendationFeedback(e.target.value)}
                >
                  <FormControlLabel
                    value="irrelevant"
                    control={<Radio />}
                    label="Irrelevant"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="somewhat  irrelevant"
                    control={<Radio />}
                    label="Somewhat  irrelevant"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="neither irrelevant nor relevant"
                    control={<Radio />}
                    label="Neither irrelevant nor relevant"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="somewhat relevant"
                    control={<Radio />}
                    label="Somewhat relevant"
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="relevant"
                    control={<Radio />}
                    label="Relevant"
                    labelPlacement="end"
                  />
                </RadioGroup>
              </div>
              <Typography component="h2" sx={{ textAlign: "left" }}>
                How willing are you to view the next recommendation from the
                system?
              </Typography>
              <div style={{ position: "relative", width: "100%" }}>
                <RadioGroup
                  name="willingFeedback"
                  value={willingFeedback}
                  onChange={(e) => setWillingFeedback(e.target.value)}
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
                    label="Undecided"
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
                disabled={
                  recommendationFeedback === "" || willingFeedback === ""
                }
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
