
import {
    Box,
    Paper,
    Typography,
    Stack,
    Chip,
    Divider,
    Alert,
    LinearProgress,
    CircularProgress,
} from "@mui/material";

import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import TwoWheelerIcon from "@mui/icons-material/TwoWheeler";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import PsychologyIcon from "@mui/icons-material/Psychology";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ShieldIcon from "@mui/icons-material/Shield";
import CenterFocusStrongIcon from "@mui/icons-material/CenterFocusStrong";
import ImageSearchIcon from "@mui/icons-material/ImageSearch";


// ==========================================
// VEHICLE ICON
// ==========================================

function VehicleIcon({ vehicle, sx = {} }) {

    switch (vehicle?.toLowerCase()) {

        case "bike":
        case "motorcycle":
            return <TwoWheelerIcon sx={sx} />;

        case "car":
            return <DirectionsCarIcon sx={sx} />;

        case "truck":
            return <LocalShippingIcon sx={sx} />;

        default:
            return <ImageSearchIcon sx={sx} />;
    }
}


// ==========================================
// MODEL DISPLAY NAMES
// ==========================================

const MODEL_NAMES = {

    MobileNetV2: "MobileNetV2",
    SVM: "SVM",
    DecisionTree: "Decision Tree",
    KNN: "KNN",

};


// ==========================================
// INDIVIDUAL CLASSIFICATION MODEL CARD
// ==========================================

function ModelCard({
    modelName,
    model,
    finalPrediction,
    primaryModel,
}) {

    const agrees =
        model.prediction === finalPrediction;

    const isPrimary =
        modelName === primaryModel;

    const hasConfidence =
        typeof model.confidence === "number" &&
        Number.isFinite(model.confidence);


    return (

        <Box
            sx={{
                p: 2,
                borderRadius: 2.5,
                border: "1px solid",
                borderColor: agrees
                    ? "#bbf7d0"
                    : "#fde68a",
                bgcolor: agrees
                    ? "#f0fdf4"
                    : "#fffbeb",
                minWidth: 0,
            }}
        >

            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mb: 1.5 }}
            >

                <Typography
                    variant="body2"
                    fontWeight={700}
                    color="#14243c"
                >
                    {MODEL_NAMES[modelName] || modelName}
                </Typography>

                {agrees ? (

                    <CheckCircleIcon
                        color="success"
                        fontSize="small"
                    />

                ) : (

                    <WarningAmberIcon
                        color="warning"
                        fontSize="small"
                    />

                )}

            </Stack>


            <Stack
                direction="row"
                spacing={1}
                alignItems="center"
            >

                <VehicleIcon
                    vehicle={model.prediction}
                    sx={{
                        fontSize: 28,
                        color: "#14243c",
                    }}
                />

                <Typography
                    variant="h6"
                    fontWeight={800}
                    color="#14243c"
                >
                    {model.prediction?.toUpperCase() || "N/A"}
                </Typography>

            </Stack>


            {isPrimary && (

                <Chip
                    label="Primary Model"
                    color="primary"
                    size="small"
                    sx={{ mt: 1.5 }}
                />

            )}


            {hasConfidence && (

                <Box sx={{ mt: 2 }}>

                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        spacing={1}
                        sx={{ mb: 0.7 }}
                    >

                        <Typography
                            variant="caption"
                            color="text.secondary"
                        >
                            Confidence
                        </Typography>

                        <Typography
                            variant="caption"
                            fontWeight={700}
                        >
                            {model.confidence.toFixed(2)}%
                        </Typography>

                    </Stack>

                    <LinearProgress
                        variant="determinate"
                        value={Math.min(
                            100,
                            Math.max(0, model.confidence)
                        )}
                        sx={{
                            height: 6,
                            borderRadius: 5,
                        }}
                    />

                </Box>

            )}


            <Typography
                variant="caption"
                display="block"
                sx={{
                    mt: 1.5,
                    color: agrees
                        ? "#15803d"
                        : "#b45309",
                }}
            >
                {agrees
                    ? "Agrees with primary prediction"
                    : "Different from primary prediction"}
            </Typography>

        </Box>
    );
}


// ==========================================
// YOLO DETECTION INFORMATION
// ==========================================

function DetectionCard({ detection, finalPrediction }) {

    if (!detection?.is_vehicle) {

        return null;
    }

    const primary = detection.primary_detection;

    if (!primary) {

        return null;
    }

    const confidence = primary.confidence;

    const hasConfidence =
        typeof confidence === "number" &&
        Number.isFinite(confidence);

    const vehicleCount =
        detection.vehicle_count ?? 0;

    const matchesPrediction =
        primary.vehicle_class === finalPrediction;

    const detectedClasses = [
        ...new Set(
            (detection.vehicle_detections || [])
                .map((item) => item.vehicle_class)
                .filter(Boolean)
        ),
    ];


    return (

        <Box
            sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid #bbf7d0",
                bgcolor: "#f0fdf4",
            }}
        >

            {/* DETECTION HEADER */}

            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2.5 }}
            >

                <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                >

                    <ShieldIcon color="success" />

                    <Typography
                        fontWeight={700}
                        color="#166534"
                    >
                        YOLO Vehicle Validation
                    </Typography>

                </Stack>

                <Chip
                    label="Passed"
                    color="success"
                    size="small"
                    icon={<CheckCircleIcon />}
                />

            </Stack>


            {/* DETECTION STATISTICS */}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 2,
                }}
            >

                <Box>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        Detected Object
                    </Typography>

                    <Typography
                        fontWeight={700}
                        sx={{ textTransform: "capitalize" }}
                    >
                        {primary.class_name || "N/A"}
                    </Typography>

                </Box>


                <Box>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        Mapped Vehicle Class
                    </Typography>

                    <Typography
                        fontWeight={700}
                        sx={{ textTransform: "capitalize" }}
                    >
                        {primary.vehicle_class || "N/A"}
                    </Typography>

                </Box>


                <Box>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        Detection Confidence
                    </Typography>

                    <Typography
                        variant="h6"
                        fontWeight={800}
                        color="success.main"
                    >
                        {hasConfidence
                            ? `${confidence.toFixed(2)}%`
                            : "N/A"}
                    </Typography>

                </Box>


                <Box>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        Vehicles Detected
                    </Typography>

                    <Typography
                        variant="h6"
                        fontWeight={800}
                    >
                        {vehicleCount}
                    </Typography>

                </Box>

            </Box>


            {/* DETECTION CONFIDENCE BAR */}

            {hasConfidence && (

                <LinearProgress
                    variant="determinate"
                    color="success"
                    value={Math.min(
                        100,
                        Math.max(0, confidence)
                    )}
                    sx={{
                        mt: 2,
                        height: 8,
                        borderRadius: 5,
                    }}
                />

            )}


            {/* YOLO AND SVM COMPARISON */}

            <Alert
                severity={
                    matchesPrediction
                        ? "success"
                        : "warning"
                }
                variant="outlined"
                sx={{
                    mt: 2,
                    borderRadius: 2,
                    fontSize: "0.8rem",
                }}
            >

                {matchesPrediction

                    ? "YOLO agrees with the primary classifier."

                    : `YOLO detected ${primary.vehicle_class}, ` +
                      `but the primary classifier predicted ` +
                      `${finalPrediction}. Review this result.`

                }

            </Alert>


            {/* MULTIPLE VEHICLE WARNING */}

            {vehicleCount > 1 && (

                <Alert
                    severity="warning"
                    sx={{
                        mt: 2,
                        borderRadius: 2,
                    }}
                >

                    Multiple vehicles were detected.

                    {detectedClasses.length > 0 && (

                        <>
                            {" "}Detected classes:{" "}
                            {detectedClasses.join(", ")}.
                        </>

                    )}

                    {" "}For a clearer classification result,
                    upload an image containing one vehicle.

                </Alert>

            )}


            <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mt: 1.5 }}
            >
                YOLO validates vehicle presence.
                The primary classifier determines
                the final prediction.
            </Typography>

        </Box>
    );
}


// ==========================================
// MAIN PREDICTION RESULT COMPONENT
// ==========================================

export default function PredictionResult({
    result = null,
    loading = false,
}) {

    const finalPrediction =
        result?.prediction || "";

    const primaryModel =
        result?.primary_model || "SVM";

    const models =
        Object.entries(result?.models || {});

    const totalModels =
        models.length;

    const agreeingModels =
        models.filter(
            ([, model]) =>
                model.prediction === finalPrediction
        ).length;

    const agreement =
        totalModels > 0
            ? (agreeingModels / totalModels) * 100
            : 0;


    return (

        <Paper
            elevation={0}
            sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                border: "1px solid #e2e8f0",
                minHeight: 420,
            }}
        >

            {/* COMPONENT HEADER */}

            <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ mb: 2 }}
            >

                <PsychologyIcon
                    sx={{
                        color: "#2563eb",
                        fontSize: 30,
                    }}
                />

                <Typography
                    variant="h6"
                    fontWeight={700}
                    color="#14243c"
                >
                    Prediction Result
                </Typography>

            </Stack>

            <Divider sx={{ mb: 3 }} />


            {/* LOADING STATE */}

            {loading ? (

                <Stack
                    alignItems="center"
                    justifyContent="center"
                    spacing={2}
                    sx={{
                        minHeight: 320,
                        textAlign: "center",
                    }}
                >

                    <CircularProgress size={50} />

                    <Typography
                        variant="h6"
                        fontWeight={600}
                    >
                        Analyzing Image...
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Validating vehicle presence and
                        running classification models.
                    </Typography>

                </Stack>


            /* EMPTY STATE */

            ) : !result || !finalPrediction ? (

                <Stack
                    alignItems="center"
                    justifyContent="center"
                    spacing={2}
                    sx={{
                        minHeight: 320,
                        textAlign: "center",
                    }}
                >

                    <CenterFocusStrongIcon
                        sx={{
                            fontSize: 75,
                            color: "#cbd5e1",
                        }}
                    />

                    <Typography
                        variant="h6"
                        color="text.secondary"
                    >
                        No Prediction Yet
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Upload a supported vehicle image
                        and click Predict Vehicle.
                    </Typography>

                </Stack>


            /* SUCCESSFUL PREDICTION */

            ) : (

                <Stack spacing={3}>

                    {/* FINAL PREDICTION */}

                    <Box
                        sx={{
                            p: 3,
                            bgcolor: "#eff6ff",
                            border: "1px solid #bfdbfe",
                            borderRadius: 3,
                        }}
                    >

                        <Stack
                            direction="row"
                            spacing={2}
                            alignItems="center"
                        >

                            <VehicleIcon
                                vehicle={finalPrediction}
                                sx={{
                                    fontSize: {
                                        xs: 55,
                                        sm: 70,
                                    },
                                    color: "#2563eb",
                                }}
                            />

                            <Box sx={{ minWidth: 0 }}>

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Final Prediction
                                </Typography>

                                <Typography
                                    variant="h3"
                                    fontWeight={800}
                                    color="#2563eb"
                                    sx={{
                                        fontSize: {
                                            xs: "2rem",
                                            sm: "2.5rem",
                                        },
                                    }}
                                >
                                    {finalPrediction.toUpperCase()}
                                </Typography>

                                <Chip
                                    label={
                                        `Primary Model: ${primaryModel}`
                                    }
                                    color="primary"
                                    size="small"
                                    sx={{ mt: 1 }}
                                />

                            </Box>

                        </Stack>

                        {result.filename && (

                            <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                sx={{
                                    mt: 2,
                                    overflowWrap: "anywhere",
                                }}
                            >
                                Image: {result.filename}
                            </Typography>

                        )}

                    </Box>


                    {/* YOLO DETECTION DETAILS */}

                    <DetectionCard
                        detection={result.detection}
                        finalPrediction={finalPrediction}
                    />


                    {/* MODEL AGREEMENT */}

                    <Box>

                        <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            spacing={1}
                            sx={{ mb: 1 }}
                        >

                            <Typography fontWeight={700}>
                                Model Agreement
                            </Typography>

                            <Typography
                                fontWeight={800}
                                color="primary.main"
                            >
                                {agreement.toFixed(0)}%
                            </Typography>

                        </Stack>

                        <LinearProgress
                            variant="determinate"
                            value={agreement}
                            sx={{
                                height: 8,
                                borderRadius: 5,
                            }}
                        />

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            sx={{ mt: 1 }}
                        >
                            {agreeingModels} of {totalModels}
                            {" "}classification models agree
                            with the primary prediction.
                        </Typography>

                    </Box>


                    {/* INDIVIDUAL CLASSIFICATION MODELS */}

                    <Box>

                        <Typography
                            variant="subtitle1"
                            fontWeight={700}
                            sx={{ mb: 2 }}
                        >
                            Individual Model Results
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "repeat(2, minmax(0, 1fr))",
                                },
                                gap: 2,
                            }}
                        >

                            {models.map(
                                ([modelName, model]) => (

                                    <ModelCard
                                        key={modelName}
                                        modelName={modelName}
                                        model={model}
                                        finalPrediction={
                                            finalPrediction
                                        }
                                        primaryModel={
                                            primaryModel
                                        }
                                    />

                                )
                            )}

                        </Box>

                    </Box>


                    {/* RESULT INTERPRETATION */}

                    <Alert
                        severity="info"
                        sx={{ borderRadius: 2 }}
                    >
                        Detection confidence, classification
                        confidence and model agreement are
                        different measurements. None guarantees
                        that the final prediction is correct.
                    </Alert>

                </Stack>

            )}

        </Paper>
    );
}
