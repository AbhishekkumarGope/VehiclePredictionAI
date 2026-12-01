
import { useState, useEffect } from "react";

import {
    Box,
    Container,
    Paper,
    Typography,
    Stack,
    Chip,
    Alert,
    Button,
    Divider,
    LinearProgress,
    CircularProgress,
} from "@mui/material";

import StorageIcon from "@mui/icons-material/Storage";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ShieldIcon from "@mui/icons-material/Shield";
import SchoolIcon from "@mui/icons-material/School";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import ModelTrainingIcon from "@mui/icons-material/ModelTraining";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import TwoWheelerIcon from "@mui/icons-material/TwoWheeler";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import LockIcon from "@mui/icons-material/Lock";

import {
    getModelStatus,
    getDetectorStatus,
} from "../api/api";


// ==========================================
// HISTORICAL DATASET INFORMATION
// ==========================================

const DATASET = [
    {
        name: "Bike",
        count: 1500,
        color: "#2563eb",
        icon: <TwoWheelerIcon />,
    },
    {
        name: "Car",
        count: 1500,
        color: "#0d9488",
        icon: <DirectionsCarIcon />,
    },
    {
        name: "Truck",
        count: 466,
        color: "#d97706",
        icon: <LocalShippingIcon />,
    },
];

const TOTAL_IMAGES = DATASET.reduce(
    (total, item) => total + item.count,
    0
);


// ==========================================
// HISTORICAL CLASSIFICATION PERFORMANCE
// ==========================================

const MODEL_PERFORMANCE = [
    {
        name: "SVM",
        accuracy: 96.11,
        primary: true,
    },
    {
        name: "KNN",
        accuracy: 93.80,
        primary: false,
    },
    {
        name: "MobileNetV2",
        accuracy: 90.00,
        primary: false,
    },
    {
        name: "Decision Tree",
        accuracy: 84.58,
        primary: false,
    },
];


// ==========================================
// INDEPENDENT YOLO TEST RESULTS
// ==========================================

const YOLO_EVALUATION = {
    truePositive: 5,
    trueNegative: 5,
    falsePositive: 0,
    falseNegative: 0,
};

const MODEL_FILES = [
    { key: "MobileNetV2", name: "MobileNetV2" },
    { key: "FeatureExtractor", name: "Feature Extractor" },
    { key: "SVM", name: "SVM" },
    { key: "DecisionTree", name: "Decision Tree" },
    { key: "KNN", name: "KNN" },
    { key: "ClassNames", name: "Class Names" },
    { key: "YOLO", name: "YOLO11n" },
];


// ==========================================
// REUSABLE DASHBOARD SECTION
// ==========================================

function Section({ title, icon, children }) {

    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                border: "1px solid #e2e8f0",
                minWidth: 0,
            }}
        >
            <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ mb: 2 }}
            >
                <Box
                    sx={{
                        color: "#2563eb",
                        display: "flex",
                    }}
                >
                    {icon}
                </Box>

                <Typography
                    variant="h6"
                    fontWeight={700}
                    color="#14243c"
                >
                    {title}
                </Typography>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            {children}
        </Paper>
    );
}


// ==========================================
// REUSABLE STAT CARD
// ==========================================

function StatCard({ title, value, icon }) {

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid #e2e8f0",
            }}
        >
            <Stack
                direction="row"
                spacing={2}
                alignItems="center"
            >
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#eff6ff",
                        color: "#2563eb",
                        display: "flex",
                        flexShrink: 0,
                    }}
                >
                    {icon}
                </Box>

                <Box>
                    <Typography
                        variant="h5"
                        fontWeight={800}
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
// REUSABLE EVALUATION METRIC
// ==========================================

function MetricCard({ title, value }) {

    return (
        <Box
            sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: "#f8fafc",
                border: "1px solid #e2e8f0",
            }}
        >
            <Typography
                variant="h5"
                fontWeight={800}
                color="#14243c"
            >
                {value}
            </Typography>

            <Typography
                variant="caption"
                color="text.secondary"
            >
                {title}
            </Typography>
        </Box>
    );
}


// ==========================================
// SAFE PERCENTAGE CALCULATION
// ==========================================

function percentage(numerator, denominator) {

    return denominator > 0
        ? (numerator / denominator) * 100
        : 0;
}


// ==========================================
// TRAINING PAGE
// ==========================================

export default function Training() {

    const [modelStatus, setModelStatus] =
        useState(null);

    const [detectorStatus, setDetectorStatus] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // ======================================
    // FETCH LIVE BACKEND INFORMATION
    // ======================================

    const fetchStatus = async () => {

        setLoading(true);
        setError("");
        setModelStatus(null);
        setDetectorStatus(null);

        try {

            const [models, detector] =
                await Promise.allSettled([
                    getModelStatus(),
                    getDetectorStatus(),
                ]);

            if (models.status === "fulfilled") {

                setModelStatus(models.value);
            }

            if (detector.status === "fulfilled") {

                setDetectorStatus(detector.value);
            }

            if (
                models.status === "rejected" ||
                detector.status === "rejected"
            ) {

                setError(
                    "Some live model information could not " +
                    "be retrieved. Make sure FastAPI is running."
                );
            }

        } catch (err) {

            console.error(
                "Training dashboard error:",
                err
            );

            setError(
                "Unable to retrieve model information."
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {

        fetchStatus();

    }, []);


    // ======================================
    // CALCULATE MODEL AVAILABILITY
    // ======================================

    const availableFiles = MODEL_FILES.filter(
        (item) =>
            modelStatus?.[item.key] === true
    ).length;

    const detectorReady =
        detectorStatus?.model_loaded === true &&
        detectorStatus?.status === "ready";


    // ======================================
    // CALCULATE YOLO EVALUATION METRICS
    // ======================================

    const {
        truePositive: tp,
        trueNegative: tn,
        falsePositive: fp,
        falseNegative: fn,
    } = YOLO_EVALUATION;

    const totalTests = tp + tn + fp + fn;

    const passedTests = tp + tn;

    const validationAccuracy =
        percentage(passedTests, totalTests);

    const precision =
        percentage(tp, tp + fp);

    const recall =
        percentage(tp, tp + fn);

    const specificity =
        percentage(tn, tn + fp);

    const f1Score =
        percentage(2 * tp, 2 * tp + fp + fn);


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
                    direction={{
                        xs: "column",
                        md: "row",
                    }}
                    justifyContent="space-between"
                    alignItems={{
                        xs: "flex-start",
                        md: "center",
                    }}
                    spacing={2}
                    sx={{ mb: 4 }}
                >

                    <Box>

                        <Typography
                            variant="h4"
                            fontWeight={800}
                            color="#14243c"
                        >
                            Model Training Dashboard
                        </Typography>

                        <Typography
                            color="text.secondary"
                            sx={{ mt: 1 }}
                        >
                            Monitor dataset information,
                            model performance, vehicle
                            validation and continuous learning.
                        </Typography>

                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={
                            loading
                                ? <CircularProgress size={16} />
                                : <RefreshIcon />
                        }
                        onClick={fetchStatus}
                        disabled={loading}
                    >
                        {loading
                            ? "Refreshing..."
                            : "Refresh Status"}
                    </Button>

                </Stack>


                {/* ERROR MESSAGE */}

                {error && (

                    <Alert
                        severity="warning"
                        sx={{ mb: 3, borderRadius: 3 }}
                        onClose={() => setError("")}
                    >
                        {error}
                    </Alert>

                )}


                {/* DASHBOARD STAT CARDS */}

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, minmax(0, 1fr))",
                            lg: "repeat(4, minmax(0, 1fr))",
                        },
                        gap: 2.5,
                        mb: 4,
                    }}
                >

                    <StatCard
                        title="Original Dataset Images"
                        value={TOTAL_IMAGES.toLocaleString()}
                        icon={<StorageIcon />}
                    />

                    <StatCard
                        title="Classification Models"
                        value="4"
                        icon={<PsychologyIcon />}
                    />

                    <StatCard
                        title="Vehicle Detector"
                        value="YOLO11n"
                        icon={<ShieldIcon />}
                    />

                    <StatCard
                        title="Continuous Learning"
                        value="Pending"
                        icon={<SchoolIcon />}
                    />

                </Box>


                <Stack spacing={3}>

                    {/* DATASET AND MODEL PERFORMANCE */}

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                lg: "repeat(2, minmax(0, 1fr))",
                            },
                            gap: 3,
                        }}
                    >

                        {/* DATASET DISTRIBUTION */}

                        <Section
                            title="Original Dataset Distribution"
                            icon={<StorageIcon />}
                        >

                            <Stack spacing={3}>

                                {DATASET.map((item) => (

                                    <Box key={item.name}>

                                        <Stack
                                            direction="row"
                                            justifyContent="space-between"
                                            alignItems="center"
                                            sx={{ mb: 1 }}
                                        >

                                            <Stack
                                                direction="row"
                                                spacing={1}
                                                alignItems="center"
                                            >
                                                <Box
                                                    sx={{
                                                        color: item.color,
                                                        display: "flex",
                                                    }}
                                                >
                                                    {item.icon}
                                                </Box>

                                                <Typography
                                                    fontWeight={600}
                                                >
                                                    {item.name}
                                                </Typography>
                                            </Stack>

                                            <Typography
                                                fontWeight={700}
                                            >
                                                {item.count.toLocaleString()}
                                            </Typography>

                                        </Stack>

                                        <LinearProgress
                                            variant="determinate"
                                            value={percentage(
                                                item.count,
                                                TOTAL_IMAGES
                                            )}
                                            sx={{
                                                height: 10,
                                                borderRadius: 5,
                                                bgcolor: "#e2e8f0",
                                                "& .MuiLinearProgress-bar": {
                                                    bgcolor: item.color,
                                                    borderRadius: 5,
                                                },
                                            }}
                                        />

                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                        >
                                            {percentage(
                                                item.count,
                                                TOTAL_IMAGES
                                            ).toFixed(2)}
                                            % of original dataset
                                        </Typography>

                                    </Box>

                                ))}

                            </Stack>

                            <Divider sx={{ my: 3 }} />

                            <Stack
                                direction="row"
                                justifyContent="space-between"
                            >
                                <Typography fontWeight={600}>
                                    Total Images
                                </Typography>

                                <Typography fontWeight={800}>
                                    {TOTAL_IMAGES.toLocaleString()}
                                </Typography>
                            </Stack>

                            <Alert
                                severity="info"
                                sx={{ mt: 2 }}
                            >
                                These are historical dataset
                                counts from the original
                                training experiment, not a
                                live scan of local folders.
                            </Alert>

                        </Section>


                        {/* HISTORICAL PERFORMANCE */}

                        <Section
                            title="Classification Performance"
                            icon={<PsychologyIcon />}
                        >

                            <Stack spacing={2.5}>

                                {MODEL_PERFORMANCE.map(
                                    (model) => (

                                    <Box key={model.name}>

                                        <Stack
                                            direction="row"
                                            justifyContent="space-between"
                                            alignItems="center"
                                            spacing={1}
                                            sx={{ mb: 1 }}
                                        >

                                            <Stack
                                                direction="row"
                                                spacing={1}
                                                alignItems="center"
                                                useFlexGap
                                                flexWrap="wrap"
                                            >

                                                <Typography
                                                    fontWeight={600}
                                                >
                                                    {model.name}
                                                </Typography>

                                                {model.primary && (

                                                    <Chip
                                                        label="Primary"
                                                        size="small"
                                                        color="primary"
                                                    />

                                                )}

                                            </Stack>

                                            <Typography
                                                fontWeight={800}
                                                color="primary.main"
                                            >
                                                {model.accuracy.toFixed(2)}%
                                            </Typography>

                                        </Stack>

                                        <LinearProgress
                                            variant="determinate"
                                            value={model.accuracy}
                                            sx={{
                                                height: 10,
                                                borderRadius: 5,
                                            }}
                                        />

                                    </Box>

                                ))}

                            </Stack>

                            <Alert
                                severity="info"
                                sx={{ mt: 3 }}
                            >
                                Historical evaluation results.
                                MobileNetV2 accuracy is rounded.
                                Models were not all evaluated
                                using the same data split.
                                These scores are not a fair
                                head-to-head comparison.
                            </Alert>

                        </Section>

                    </Box>


                    {/* LIVE MODEL AND DETECTOR STATUS */}

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                lg: "repeat(2, minmax(0, 1fr))",
                            },
                            gap: 3,
                        }}
                    >

                        {/* MODEL FILE STATUS */}

                        <Section
                            title="Model File Availability"
                            icon={<CheckCircleIcon />}
                        >

                            {loading ? (

                                <Stack
                                    alignItems="center"
                                    spacing={2}
                                    sx={{ py: 4 }}
                                >
                                    <CircularProgress />

                                    <Typography
                                        color="text.secondary"
                                    >
                                        Checking model files...
                                    </Typography>
                                </Stack>

                            ) : (

                                <Stack spacing={1.5}>

                                    {MODEL_FILES.map((item) => {

                                        const available =
                                            modelStatus?.[item.key];

                                        return (

                                            <Box
                                                key={item.key}
                                                sx={{
                                                    p: 1.5,
                                                    borderRadius: 2,
                                                    border:
                                                        "1px solid #e2e8f0",
                                                }}
                                            >

                                                <Stack
                                                    direction="row"
                                                    justifyContent="space-between"
                                                    alignItems="center"
                                                    spacing={1}
                                                >

                                                    <Typography
                                                        fontWeight={600}
                                                        variant="body2"
                                                    >
                                                        {item.name}
                                                    </Typography>

                                                    <Chip
                                                        size="small"
                                                        icon={
                                                            available === true
                                                                ? <CheckCircleIcon />
                                                                : <ErrorOutlineIcon />
                                                        }
                                                        label={
                                                            available === true
                                                                ? "Available"
                                                                : available === false
                                                                ? "Missing"
                                                                : "Unknown"
                                                        }
                                                        color={
                                                            available === true
                                                                ? "success"
                                                                : available === false
                                                                ? "error"
                                                                : "default"
                                                        }
                                                        variant="outlined"
                                                    />

                                                </Stack>

                                            </Box>
                                        );
                                    })}

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {modelStatus
                                            ? `${availableFiles} of ` +
                                              `${MODEL_FILES.length} files available`
                                            : "Live file status unavailable"}
                                    </Typography>

                                </Stack>

                            )}

                            <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                sx={{ mt: 2 }}
                            >
                                File availability confirms
                                that a non-empty file exists.
                                It does not verify model
                                accuracy or checkpoint integrity.
                            </Typography>

                        </Section>


                        {/* YOLO DETECTOR STATUS */}

                        <Section
                            title="YOLO Detector Status"
                            icon={<ShieldIcon />}
                        >

                            {loading ? (

                                <Stack
                                    alignItems="center"
                                    sx={{ py: 4 }}
                                >
                                    <CircularProgress />
                                </Stack>

                            ) : detectorStatus ? (

                                <Stack spacing={2.5}>

                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >

                                        <Typography
                                            variant="h5"
                                            fontWeight={800}
                                        >
                                            {detectorStatus.model}
                                        </Typography>

                                        <Chip
                                            label={
                                                detectorReady
                                                    ? "Ready"
                                                    : "Unavailable"
                                            }
                                            color={
                                                detectorReady
                                                    ? "success"
                                                    : "error"
                                            }
                                        />

                                    </Stack>

                                    <Divider />

                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                    >
                                        <Typography
                                            color="text.secondary"
                                        >
                                            Model Loaded
                                        </Typography>

                                        <Typography fontWeight={700}>
                                            {detectorStatus.model_loaded
                                                ? "Yes"
                                                : "No"}
                                        </Typography>
                                    </Stack>

                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                    >
                                        <Typography
                                            color="text.secondary"
                                        >
                                            Confidence Threshold
                                        </Typography>

                                        <Typography fontWeight={700}>
                                            {typeof detectorStatus
                                                .confidence_threshold
                                                === "number"
                                                ? `${detectorStatus
                                                    .confidence_threshold}%`
                                                : "Unknown"}
                                        </Typography>
                                    </Stack>

                                    <Box>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mb: 1 }}
                                        >
                                            Supported Vehicle Classes
                                        </Typography>

                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            useFlexGap
                                            flexWrap="wrap"
                                        >

                                            {(detectorStatus
                                                .supported_classes || [])
                                                .map((item) => (

                                                <Chip
                                                    key={item}
                                                    label={item.toUpperCase()}
                                                    color="primary"
                                                    variant="outlined"
                                                />

                                            ))}

                                        </Stack>

                                    </Box>

                                    <Alert severity="info">
                                        YOLO validates vehicle
                                        presence before the four
                                        classification models run.
                                    </Alert>

                                </Stack>

                            ) : (

                                <Alert severity="warning">
                                    Live detector status
                                    is unavailable.
                                </Alert>

                            )}

                        </Section>

                    </Box>


                    {/* YOLO EVALUATION SECTION */}

                    <Section
                        title="YOLO Independent Validation Results"
                        icon={<ShieldIcon />}
                    >

                        <Alert
                            severity="success"
                            sx={{ mb: 3 }}
                        >
                            {passedTests} out of {totalTests}
                            {" "}independent image validation
                            tests passed.
                        </Alert>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "repeat(2, minmax(0, 1fr))",
                                    md: "repeat(4, minmax(0, 1fr))",
                                },
                                gap: 2,
                                mb: 3,
                            }}
                        >

                            <MetricCard
                                title="Validation Accuracy"
                                value={
                                    `${validationAccuracy.toFixed(0)}%`
                                }
                            />

                            <MetricCard
                                title="Precision"
                                value={`${precision.toFixed(0)}%`}
                            />

                            <MetricCard
                                title="Recall"
                                value={`${recall.toFixed(0)}%`}
                            />

                            <MetricCard
                                title="Specificity"
                                value={`${specificity.toFixed(0)}%`}
                            />

                            <MetricCard
                                title="F1 Score"
                                value={(f1Score / 100).toFixed(2)}
                            />

                            <MetricCard
                                title="Images Tested"
                                value={totalTests}
                            />

                            <MetricCard
                                title="False Acceptances"
                                value={fp}
                            />

                            <MetricCard
                                title="False Rejections"
                                value={fn}
                            />

                        </Box>


                        {/* CONFUSION MATRIX */}

                        <Typography
                            variant="subtitle1"
                            fontWeight={700}
                            sx={{ mb: 2 }}
                        >
                            Vehicle Validation Confusion Matrix
                        </Typography>

                        <Box sx={{ overflowX: "auto" }}>

                            <Box
                                component="table"
                                sx={{
                                    width: "100%",
                                    minWidth: 300,
                                    maxWidth: 650,
                                    borderSpacing: 4,
                                    textAlign: "center",
                                }}
                            >

                                <thead>
                                    <tr>
                                        <th>Actual / Decision</th>
                                        <th>Accepted</th>
                                        <th>Rejected</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    <tr>

                                        <th scope="row">
                                            Vehicle
                                        </th>

                                        <Box
                                            component="td"
                                            sx={{
                                                p: 2,
                                                bgcolor: "#dcfce7",
                                                borderRadius: 2,
                                                color: "#166534",
                                            }}
                                        >
                                            <Typography
                                                variant="h5"
                                                fontWeight={800}
                                            >
                                                {tp}
                                            </Typography>

                                            <Typography variant="caption">
                                                True Positive
                                            </Typography>
                                        </Box>

                                        <Box
                                            component="td"
                                            sx={{
                                                p: 2,
                                                bgcolor: "#f8fafc",
                                                borderRadius: 2,
                                            }}
                                        >
                                            <Typography
                                                variant="h5"
                                                fontWeight={800}
                                            >
                                                {fn}
                                            </Typography>

                                            <Typography variant="caption">
                                                False Negative
                                            </Typography>
                                        </Box>

                                    </tr>

                                    <tr>

                                        <th scope="row">
                                            Other
                                        </th>

                                        <Box
                                            component="td"
                                            sx={{
                                                p: 2,
                                                bgcolor: "#f8fafc",
                                                borderRadius: 2,
                                            }}
                                        >
                                            <Typography
                                                variant="h5"
                                                fontWeight={800}
                                            >
                                                {fp}
                                            </Typography>

                                            <Typography variant="caption">
                                                False Positive
                                            </Typography>
                                        </Box>

                                        <Box
                                            component="td"
                                            sx={{
                                                p: 2,
                                                bgcolor: "#dcfce7",
                                                borderRadius: 2,
                                                color: "#166534",
                                            }}
                                        >
                                            <Typography
                                                variant="h5"
                                                fontWeight={800}
                                            >
                                                {tn}
                                            </Typography>

                                            <Typography variant="caption">
                                                True Negative
                                            </Typography>
                                        </Box>

                                    </tr>

                                </tbody>

                            </Box>

                        </Box>

                        <Alert
                            severity="warning"
                            sx={{ mt: 3 }}
                        >
                            These results are from a small
                            historical test of 10 images using
                            a 50% detection threshold.
                            They measure supported vehicle
                            acceptance and rejection, not
                            vehicle classification accuracy
                            or general YOLO performance.
                        </Alert>

                    </Section>


                    {/* CONTINUOUS LEARNING */}

                    <Section
                        title="Continuous Learning"
                        icon={<ModelTrainingIcon />}
                    >

                        <Alert
                            severity="info"
                            sx={{ mb: 3 }}
                        >
                            Feedback storage and model
                            retraining will be implemented
                            in the upcoming development steps.
                        </Alert>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "repeat(3, minmax(0, 1fr))",
                                },
                                gap: 2,
                                mb: 3,
                            }}
                        >

                            <MetricCard
                                title="Feedback Images"
                                value="Unknown"
                            />

                            <MetricCard
                                title="Retraining Status"
                                value="Pending"
                            />

                            <MetricCard
                                title="Last Retraining"
                                value="Not recorded"
                            />

                        </Box>

                        <Button
                            variant="contained"
                            startIcon={<LockIcon />}
                            disabled
                        >
                            Retrain Models
                        </Button>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            sx={{ mt: 1.5 }}
                        >
                            Retraining will be enabled after
                            feedback collection, dataset
                            validation and model backup
                            functionality are implemented.
                        </Typography>

                    </Section>

                </Stack>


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
                        VehicleVision AI — Model Training
                        and Performance Monitoring
                    </Typography>

                </Box>

            </Container>

        </Box>
    );
}
