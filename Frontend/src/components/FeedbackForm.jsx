
import React, { useState, useEffect } from "react";

import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  Alert,
  Divider,
  FormControl,
  FormControlLabel,
  RadioGroup,
  Radio,
  CircularProgress,
} from "@mui/material";

import FeedbackIcon from "@mui/icons-material/Feedback";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import ThumbDownAltIcon from "@mui/icons-material/ThumbDownAlt";
import TwoWheelerIcon from "@mui/icons-material/TwoWheeler";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";


const VEHICLE_CLASSES = [
  {
    value: "bike",
    label: "Bike",
    icon: TwoWheelerIcon,
  },
  {
    value: "car",
    label: "Car",
    icon: DirectionsCarIcon,
  },
  {
    value: "truck",
    label: "Truck",
    icon: LocalShippingIcon,
  },
];


const FeedbackForm = ({
  result = null,
  selectedImage = null,
  onSubmitFeedback,
  loading = false,
}) => {

  const [isCorrect, setIsCorrect] = useState(null);
  const [correctLabel, setCorrectLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");


  // Reset feedback when prediction or image changes
  useEffect(() => {
    setIsCorrect(null);
    setCorrectLabel("");
    setSubmitted(false);
    setError("");
  }, [result, selectedImage]);


  // Hide feedback until prediction is available
  if (!result || !selectedImage) {
    return null;
  }


  const predictedLabel = result.prediction;

  const feedbackAvailable =
    typeof onSubmitFeedback === "function";

  const busy = loading || submitting;


  // Format vehicle name
  const formatLabel = (label) => {
    if (!label) return "Unknown";

    return (
      label.charAt(0).toUpperCase() +
      label.slice(1)
    );
  };


  // Handle correct prediction
  const handleCorrect = () => {
    setIsCorrect(true);
    setCorrectLabel(predictedLabel);
    setError("");
  };


  // Handle incorrect prediction
  const handleIncorrect = () => {
    setIsCorrect(false);
    setCorrectLabel("");
    setError("");
  };


  // Submit feedback
  const handleSubmit = async () => {

    setError("");

    if (busy || submitted) return;

    if (isCorrect === null) {
      setError("Please confirm whether the prediction is correct.");
      return;
    }

    if (!correctLabel) {
      setError("Please select the correct vehicle type.");
      return;
    }

    if (!VEHICLE_CLASSES.some(
      (vehicle) => vehicle.value === correctLabel
    )) {
      setError("Invalid vehicle class.");
      return;
    }

    if (!feedbackAvailable) {
      setError("Feedback service is not connected yet.");
      return;
    }

    try {

      setSubmitting(true);

      // Prepare feedback data
      const feedbackData = {
        image: selectedImage,
        predicted_label: predictedLabel,
        correct_label: correctLabel,
        is_correct: isCorrect,
        primary_model: result.primary_model,
      };

      // Send feedback through parent component
      await onSubmitFeedback(feedbackData);

      setSubmitted(true);

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : err.message || "Failed to submit feedback."
      );

    } finally {

      setSubmitting(false);

    }
  };


  return (
    <Paper
      elevation={2}
      sx={{
        p: { xs: 2, sm: 3 },
        borderRadius: 3,
      }}
    >

      {/* Component heading */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        mb={1}
      >

        <FeedbackIcon
          sx={{
            color: "#2563eb",
            fontSize: 30,
          }}
        />

        <Typography variant="h6" fontWeight={700}>
          Improve Our AI
        </Typography>

      </Stack>

      <Typography
        variant="body2"
        color="text.secondary"
        mb={3}
      >
        Your feedback helps us improve future
        vehicle predictions.
      </Typography>


      {/* Success message */}
      {submitted ? (

        <Alert
          severity="success"
          icon={<CheckCircleIcon />}
          sx={{ borderRadius: 2 }}
        >

          <Typography fontWeight={600}>
            Thank you for your feedback!
          </Typography>

          <Typography variant="body2">
            Your feedback has been submitted
            successfully.
          </Typography>

        </Alert>

      ) : (

        <>

          {/* Predicted vehicle */}
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              backgroundColor: "#f1f5f9",
              mb: 3,
            }}
          >

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Predicted Vehicle
            </Typography>

            <Typography
              variant="h5"
              fontWeight={700}
              sx={{ color: "#1e40af" }}
            >
              {formatLabel(predictedLabel)}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Primary Model: {result.primary_model}
            </Typography>

          </Box>


          {/* Error message */}
          {error && (
            <Alert
              severity="error"
              onClose={() => setError("")}
              sx={{ mb: 2 }}
            >
              {error}
            </Alert>
          )}


          {/* Prediction confirmation */}
          <Typography fontWeight={600} mb={2}>
            Is this prediction correct?
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 2,
            }}
          >

            <Button
              variant={
                isCorrect === true
                  ? "contained"
                  : "outlined"
              }
              color="success"
              startIcon={<ThumbUpAltIcon />}
              onClick={handleCorrect}
              disabled={busy}
              aria-pressed={isCorrect === true}
              sx={{
                py: 1.5,
                borderRadius: 2,
                textTransform: "none",
              }}
            >
              Yes, Correct
            </Button>

            <Button
              variant={
                isCorrect === false
                  ? "contained"
                  : "outlined"
              }
              color="error"
              startIcon={<ThumbDownAltIcon />}
              onClick={handleIncorrect}
              disabled={busy}
              aria-pressed={isCorrect === false}
              sx={{
                py: 1.5,
                borderRadius: 2,
                textTransform: "none",
              }}
            >
              No, Incorrect
            </Button>

          </Box>


          {/* Correct vehicle selection */}
          {isCorrect === false && (

            <Box sx={{ mt: 3 }}>

              <Divider sx={{ mb: 2 }} />

              <Typography fontWeight={600} mb={1}>
                Select the correct vehicle type
              </Typography>

              <FormControl
                fullWidth
                disabled={busy}
              >

                <RadioGroup
                  value={correctLabel}
                  aria-label="Correct vehicle type"
                  onChange={(event) => {
                    setCorrectLabel(event.target.value);
                    setError("");
                  }}
                >

                  {VEHICLE_CLASSES.filter(
                    (vehicle) =>
                      vehicle.value !== predictedLabel
                  ).map((vehicle) => {

                    const VehicleIcon = vehicle.icon;

                    return (
                      <Box
                        key={vehicle.value}
                        sx={{
                          border: "1px solid",
                          borderColor:
                            correctLabel === vehicle.value
                              ? "#2563eb"
                              : "#e2e8f0",

                          backgroundColor:
                            correctLabel === vehicle.value
                              ? "#eff6ff"
                              : "transparent",

                          borderRadius: 2,
                          px: 1.5,
                          py: 0.5,
                          mb: 1.5,
                        }}
                      >

                        <FormControlLabel
                          value={vehicle.value}
                          control={<Radio />}
                          label={
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1.5}
                            >

                              <VehicleIcon
                                sx={{ color: "#2563eb" }}
                              />

                              <Typography fontWeight={500}>
                                {vehicle.label}
                              </Typography>

                            </Stack>
                          }
                          sx={{
                            width: "100%",
                            m: 0,
                          }}
                        />

                      </Box>
                    );
                  })}

                </RadioGroup>

              </FormControl>

            </Box>

          )}


          {/* Feedback confirmation */}
          {isCorrect === true && (

            <Alert
              severity="success"
              sx={{ mt: 2 }}
            >
              Confirmed vehicle: {formatLabel(predictedLabel)}
            </Alert>

          )}


          {/* Backend availability */}
          {!feedbackAvailable && (

            <Alert
              severity="info"
              sx={{ mt: 2 }}
            >
              Feedback collection will be enabled
              when the backend feedback API is connected.
            </Alert>

          )}


          {/* Submit feedback button */}
          <Button
            fullWidth
            variant="contained"
            onClick={handleSubmit}
            disabled={
              isCorrect === null ||
              !correctLabel ||
              busy ||
              !feedbackAvailable
            }
            startIcon={
              submitting ? (
                <CircularProgress
                  size={20}
                  color="inherit"
                />
              ) : (
                <SendIcon />
              )
            }
            sx={{
              mt: 3,
              py: 1.5,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              backgroundColor: "#2563eb",
            }}
          >
            {submitting
              ? "Submitting Feedback..."
              : "Submit Feedback"}
          </Button>

          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            textAlign="center"
            mt={2}
          >
            Feedback will be used for future model
            improvement after verification.
          </Typography>

        </>

      )}

    </Paper>
  );
};

export default FeedbackForm;
