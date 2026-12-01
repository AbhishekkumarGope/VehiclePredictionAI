
import React, { useState, useRef, useEffect } from "react";

import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Alert,
  CircularProgress,
  Stack,
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ImageIcon from "@mui/icons-material/Image";
import DeleteIcon from "@mui/icons-material/Delete";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import CenterFocusStrongIcon from "@mui/icons-material/CenterFocusStrong";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const ImageUpload = ({
  selectedImage,
  onImageSelect,
  onPredict,
  loading = false,
}) => {

  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef(null);

  // Generate image preview
  useEffect(() => {
    if (!selectedImage) {
      setPreview(null);
      return;
    }

    const imageUrl = URL.createObjectURL(selectedImage);

    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);

  }, [selectedImage]);


  // Validate and select image
  const handleFile = (file) => {

    if (!file || loading) return;

    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size === 0) {
      setError("The selected image is empty.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size must not exceed 10 MB.");
      return;
    }

    onImageSelect(file);
  };


  // Browse file
  const handleFileChange = (event) => {

    const file = event.target.files[0];

    handleFile(file);

    event.target.value = "";
  };


  // Drag over upload area
  const handleDragOver = (event) => {

    event.preventDefault();

    if (!loading) {
      setDragging(true);
    }
  };


  // Drag leaves upload area
  const handleDragLeave = (event) => {

    event.preventDefault();

    setDragging(false);
  };


  // Drop image
  const handleDrop = (event) => {

    event.preventDefault();

    setDragging(false);

    if (loading) return;

    const file = event.dataTransfer.files[0];

    handleFile(file);
  };


  // Remove selected image
  const handleRemove = () => {

    onImageSelect(null);

    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };


  // Format file size
  const formatFileSize = (bytes) => {

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };


  return (
    <Paper
      elevation={2}
      sx={{
        p: { xs: 2, sm: 3 },
        borderRadius: 3,
        height: "100%",
        boxSizing: "border-box",
      }}
    >

      {/* Component heading */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        mb={1}
      >
        <ImageIcon
          sx={{ color: "#2563eb", fontSize: 30 }}
        />

        <Typography variant="h6" fontWeight={700}>
          Upload Vehicle Image
        </Typography>
      </Stack>

      <Typography
        variant="body2"
        color="text.secondary"
        mb={3}
      >
        Upload an image of a bike, car or truck
        to classify it using AI.
      </Typography>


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


      {/* Hidden file input */}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        ref={fileInputRef}
        onChange={handleFileChange}
        disabled={loading}
        hidden
      />


      {/* Upload area */}
      {!selectedImage ? (

        <Box
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          sx={{
            border: "2px dashed",
            borderColor: dragging
              ? "#2563eb"
              : "#94a3b8",

            backgroundColor: dragging
              ? "#eff6ff"
              : "#f8fafc",

            borderRadius: 3,
            p: 4,
            minHeight: 260,

            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",

            transition: "all 0.2s ease",
          }}
        >

          <CloudUploadIcon
            sx={{
              fontSize: 70,
              color: "#2563eb",
              mb: 2,
            }}
          />

          <Typography variant="h6" fontWeight={600}>
            Drag & drop your image here
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            my={1.5}
          >
            or
          </Typography>

          <Button
            variant="contained"
            startIcon={<FolderOpenIcon />}
            onClick={() => fileInputRef.current.click()}
            disabled={loading}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1.2,
              backgroundColor: "#2563eb",
            }}
          >
            Browse Files
          </Button>

          <Typography
            variant="caption"
            color="text.secondary"
            mt={2}
          >
            JPG, PNG, WEBP — Maximum 10 MB
          </Typography>

        </Box>

      ) : (

        /* Selected image preview */
        <Box>

          <Box
            component="img"
            src={preview || undefined}
            alt="Selected vehicle"
            sx={{
              width: "100%",
              height: 300,
              objectFit: "contain",
              borderRadius: 3,
              backgroundColor: "#f1f5f9",
            }}
          />

          {/* Image details */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{
              mt: 2,
              p: 1.5,
              border: "1px solid #e2e8f0",
              borderRadius: 2,
            }}
          >

            <ImageIcon sx={{ color: "#2563eb" }} />

            <Box sx={{ flexGrow: 1, minWidth: 0 }}>

              <Typography
                variant="body2"
                fontWeight={600}
                noWrap
              >
                {selectedImage.name}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {formatFileSize(selectedImage.size)}
              </Typography>

            </Box>

            <IconButton
              color="error"
              onClick={handleRemove}
              disabled={loading}
              aria-label="Remove selected image"
            >
              <DeleteIcon />
            </IconButton>

          </Stack>

          <Button
            fullWidth
            variant="outlined"
            onClick={() => fileInputRef.current.click()}
            disabled={loading}
            sx={{
              mt: 2,
              textTransform: "none",
              borderRadius: 2,
            }}
          >
            Change Image
          </Button>

        </Box>

      )}


      {/* Prediction button */}
      <Button
        fullWidth
        variant="contained"
        size="large"
        disabled={!selectedImage || loading}
        onClick={onPredict}
        startIcon={
          loading ? (
            <CircularProgress
              size={22}
              color="inherit"
            />
          ) : (
            <CenterFocusStrongIcon />
          )
        }
        sx={{
          mt: 3,
          py: 1.5,
          borderRadius: 2,
          textTransform: "none",
          fontSize: 16,
          fontWeight: 600,
          backgroundColor: "#2563eb",
        }}
      >
        {loading ? "Analyzing Vehicle..." : "Predict Vehicle"}
      </Button>

    </Paper>
  );
};

export default ImageUpload;

