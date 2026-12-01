
import { useState, useEffect } from "react";

import {
    Box,
    Container,
    Typography,
    Paper,
    Stack,
    Chip,
    Alert,
    AlertTitle,
    Button,
    CircularProgress,
} from "@mui/material";

import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import PsychologyIcon from "@mui/icons-material/Psychology";
import CenterFocusStrongIcon from "@mui/icons-material/CenterFocusStrong";
import MemoryIcon from "@mui/icons-material/Memory";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";import RefreshIcon from "@mui/icons-material/Refresh";
import ShieldIcon from "@mui/icons-material/Shield";

import ImageUpload from "../components/ImageUpload";
import PredictionResult from "../components/PredictionResult";
import FeedbackForm from "../components/FeedbackForm";

import {
    checkHealth,
    getDetectorStatus,
    predictVehicle,
} from "../api/api";


// ==========================================
// DASHBOARD STAT CARD
// ==========================================

function StatCard({ title, value, icon }) {

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid #e2e8f0",
                height: "100%",
            }}
        >
            <Stack
                direction="row"
                spacing={2}
                alignItems="center"
            >
                <Box
                    sx={{
                        width: 52,
                        height: 52,
                        borderRadius: 2,
                        bgcolor: "#eff6ff",
                        color: "#2563eb",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                    }}
                >
                    {icon}
                </Box>

                <Box>
                    <Typography
                        variant="h5"
                        fontWeight={700}
                        color="#14243c"
                    >
                        {value}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        {title}
                    </Typography>
                </Box>
            </Stack>
        </Paper>
    );
}


// ==========================================
// HOME PAGE
// ==========================================

export default function Home() {

    // ======================================
    // APPLICATION STATES
    // ======================================

    const [selectedImage, setSelectedImage] =
        useState(null);

    const [predictionResult, setPredictionResult] =
        useState(null);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [validationError, setValidationError] =
        useState("");

    const [backendStatus, setBackendStatus] =
        useState("checking");

    const [detectorStatus, setDetectorStatus] =
        useState(null);


    // ======================================
    // CHECK BACKEND CONNECTION
    // ======================================

    const checkBackendConnection = async () => {

        setBackendStatus("checking");

        try {

            const health = await checkHealth();

            if (
                health.status !== "success" ||
                !health.models_loaded
            ) {

                setBackendStatus("disconnected");
                setDetectorStatus(null);

                return;
            }

            setBackendStatus("connected");

            // Retrieve YOLO detector information
            try {

                const detector =
                    await getDetectorStatus();

                setDetectorStatus(detector);

            } catch (detectorError) {

                console.error(
                    "Detector status error:",
                    detectorError
                );

                setDetectorStatus(null);
            }

        } catch (err) {

            console.error(
                "Backend connection error:",
                err
            );

            setBackendStatus("disconnected");
            setDetectorStatus(null);
        }
    };


    // ======================================
    // INITIAL CONNECTION CHECK
    // ======================================

    useEffect(() => {

        checkBackendConnection();

    }, []);


    // ======================================
    // HANDLE IMAGE SELECTION
    // ======================================

    const handleImageSelect = (image) => {

        if (loading) return;

        setSelectedImage(image);

        setPredictionResult(null);

        setError("");

        setValidationError("");
    };


    // ======================================
    // HANDLE VEHICLE PREDICTION
    // ======================================

    const handlePredict = async () => {

        if (loading) return;

        if (!selectedImage) {

            setError(
                "Please select a vehicle image first."
            );

            return;
        }

        try {

            setLoading(true);

            setError("");

            setValidationError("");

            setPredictionResult(null);


            // Send image to FastAPI
            const response = await predictVehicle(
                selectedImage
            );


            // Handle successful prediction
            if (
                response.status === "success" &&
                response.is_vehicle === true
            ) {

                setPredictionResult(response);

                setBackendStatus("connected");

            } else {

                setError(
                    "Prediction failed. Please try again."
                );
            }

        } catch (err) {

            console.error(
                "Prediction error:",
                err
            );

            const status = err.response?.status;

            const detail =
                err.response?.data?.detail;

            const message =
                typeof detail === "string"
                    ? detail
                    : "";


            // ==============================
            // UNSUPPORTED VEHICLE IMAGE
            // ==============================

            if (
                status === 422 &&
                typeof detail === "string"
            ) {

                setValidationError(
                    message ||
                    "No supported vehicle detected. " +
                    "Please upload a bike, car or truck image."
                );

                setPredictionResult(null);

                setBackendStatus("connected");
            }


            // ==============================
            // REQUEST TIMEOUT
            // ==============================

            else if (
                err.code === "ECONNABORTED" ||
                err.code === "ETIMEDOUT"
            ) {

                setError(
                    "Prediction request timed out. " +
                    "Please try again."
                );
            }


            // ==============================
            // NETWORK ERROR
            // ==============================

            else if (!err.response) {

                setBackendStatus("disconnected");

                setDetectorStatus(null);

                setError(
                    "Unable to reach the backend. " +
                    "Make sure FastAPI is running on port 8000."
                );
            }


            // ==============================
            // SERVICE UNAVAILABLE
            // ==============================

            else if (status === 503) {

                setBackendStatus("disconnected");

                setDetectorStatus(null);

                setError(
                    message ||
                    "Prediction engine is currently unavailable."
                );
            }


            // ==============================
            // OTHER API ERRORS
            // ==============================

            else {

                setError(
                    message ||
                    "Something went wrong during prediction."
                );
            }

        } finally {

            setLoading(false);
        }
    };


    // ======================================
    // DETECTOR READINESS
    // ======================================

    const detectorReady =
        backendStatus === "connected" &&
        detectorStatus?.model_loaded === true &&
        detectorStatus?.status === "ready";


    // ======================================
    // DASHBOARD UI
    // ======================================

    return (

        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "#f1f5f9",
                py: { xs: 3, md: 5 },
            }}
        >

            <Container maxWidth="xl">

                {/* PAGE HEADER */}

                <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                    spacing={2}
                    sx={{ mb: 4 }}
                >

                    <Box>

                        <Typography
                            variant="h4"
                            fontWeight={800}
                            color="#14243c"
                            sx={{
                                fontSize: {
                                    xs: "1.7rem",
                                    md: "2.1rem",
                                },
                            }}
                        >
                            Vehicle Classification Dashboard
                        </Typography>

                        <Typography
                            color="text.secondary"
                            sx={{ mt: 1 }}
                        >
                            Intelligent vehicle detection and
                            classification using machine learning
                            and deep learning.
                        </Typography>

                    </Box>


                    {/* CONNECTION STATUS */}

                    <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        flexWrap="wrap"
                        alignItems="center"
                    >

                        <Chip
                            icon={
                                backendStatus === "checking"
                                    ? <CircularProgress size={16} />
                                    : backendStatus === "connected"
                                    ? <CheckCircleIcon />
                                    : <ErrorOutlineIcon />
                            }
                            label={
                                backendStatus === "checking"
                                    ? "Checking Backend"
                                    : backendStatus === "connected"
                                    ? "Backend Connected"
                                    : "Backend Unavailable"
                            }
                            color={
                                backendStatus === "connected"
                                    ? "success"
                                    : backendStatus === "disconnected"
                                    ? "error"
                                    : "default"
                            }
                            variant="outlined"
                        />

                        <Chip
                            icon={<ShieldIcon />}
                            label={
                                detectorReady
                                    ? "YOLO Active"
                                    : backendStatus === "checking"
                                    ? "Checking YOLO"
                                    : "YOLO Status Unavailable"
                            }
                            color={
                                detectorReady
                                    ? "success"
                                    : "default"
                            }
                            variant="outlined"
                        />

                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<RefreshIcon />}
                            onClick={checkBackendConnection}
                            disabled={
                                loading ||
                                backendStatus === "checking"
                            }
                        >
                            Refresh
                        </Button>

                    </Stack>

                </Stack>


                {/* DASHBOARD STATISTICS */}

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, 1fr)",
                            lg: "repeat(4, 1fr)",
                        },
                        gap: 2.5,
                        mb: 4,
                    }}
                >

                    <StatCard
                        title="Classification Models"
                        value="4"
                        icon={<PsychologyIcon />}
                    />

                    <StatCard
                        title="Vehicle Classes"
                        value="3"
                        icon={<DirectionsCarIcon />}
                    />

                    <StatCard
                        title="Vehicle Detector"
                        value="YOLO11n"
                        icon={<CenterFocusStrongIcon />}
                    />

                    <StatCard
                        title="Primary Classifier"
                        value="SVM"
                        icon={<MemoryIcon />}
                    />

                </Box>


                {/* VEHICLE VALIDATION WARNING */}

                {validationError && (

                    <Alert
                        severity="warning"
                        variant="outlined"
                        sx={{
                            mb: 3,
                            borderRadius: 3,
                            bgcolor: "#fffbeb",
                        }}
                        onClose={() =>
                            setValidationError("")
                        }
                    >

                        <AlertTitle>
                            Unsupported Vehicle Image
                        </AlertTitle>

                        {validationError}

                        <Typography
                            variant="body2"
                            sx={{ mt: 1 }}
                        >
                            Classification was skipped.
                            Please select a supported vehicle image.
                        </Typography>

                    </Alert>

                )}


                {/* GENERAL ERROR MESSAGE */}

                {error && (

                    <Alert
                        severity="error"
                        sx={{
                            mb: 3,
                            borderRadius: 3,
                        }}
                        onClose={() => setError("")}
                    >

                        <AlertTitle>
                            Prediction Error
                        </AlertTitle>

                        {error}

                    </Alert>

                )}


                {/* YOLO INFORMATION */}

                {detectorReady && (

                    <Alert
                        severity="info"
                        icon={<ShieldIcon />}
                        sx={{
                            mb: 3,
                            borderRadius: 3,
                        }}
                    >

                        <strong>
                            Vehicle validation enabled.
                        </strong>

                        {" "}YOLO11n checks uploaded images
                        before classification.

                        {typeof detectorStatus
                            ?.confidence_threshold === "number" && (

                            <>
                                {" "}Detection threshold:{" "}
                                {detectorStatus.confidence_threshold}%.
                            </>

                        )}

                    </Alert>

                )}


                {/* MAIN PREDICTION SECTION */}

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            lg: "repeat(2, minmax(0, 1fr))",
                        },
                        gap: 3,
                        alignItems: "start",
                    }}
                >

                    {/* IMAGE UPLOAD */}

                    <ImageUpload
                        selectedImage={selectedImage}
                        onImageSelect={handleImageSelect}
                        onPredict={handlePredict}
                        loading={loading}
                    />


                    {/* PREDICTION RESULT */}

                    <PredictionResult
                        result={predictionResult}
                        loading={loading}
                    />

                </Box>


                {/* FEEDBACK SECTION */}

                {predictionResult?.is_vehicle === true &&
                    selectedImage &&
                    !loading && (

                    <Box sx={{ mt: 3 }}>

                        <FeedbackForm
                            result={predictionResult}
                            selectedImage={selectedImage}
                        />

                    </Box>

                )}


                {/* FOOTER */}

                <Box
                    sx={{
                        mt: 5,
                        pt: 3,
                        borderTop: "1px solid #e2e8f0",
                        textAlign: "center",
                    }}
                >

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        VehicleVision AI — Vehicle Detection,
                        Classification and Continuous Learning
                    </Typography>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        Powered by YOLO11n, MobileNetV2,
                        SVM, Decision Tree and KNN.
                    </Typography>

                </Box>

            </Container>

        </Box>
    );
}
