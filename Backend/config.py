
from pathlib import Path


# ==========================================
# BASE DIRECTORY
# ==========================================

BASE_DIR = Path(__file__).resolve().parent


# ==========================================
# PROJECT DIRECTORIES
# ==========================================

MODEL_DIR = BASE_DIR / "models"
BACKUP_DIR = BASE_DIR / "backups"

DATASET_DIR = BASE_DIR / "dataset"

ORIGINAL_DIR = DATASET_DIR / "original"
FEEDBACK_DIR = DATASET_DIR / "feedback"
VALIDATION_DIR = DATASET_DIR / "validation"


# ==========================================
# EXISTING TRAINED MODEL PATHS
# ==========================================

CNN_MODEL_PATH = MODEL_DIR / "vehicle_model.keras"

FEATURE_MODEL_PATH = MODEL_DIR / "feature_extractor.keras"

SVM_MODEL_PATH = MODEL_DIR / "svm_model.pkl"

DT_MODEL_PATH = MODEL_DIR / "dt_model.pkl"

KNN_MODEL_PATH = MODEL_DIR / "knn_model.pkl"

CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"


# ==========================================
# YOLO VEHICLE DETECTION CONFIGURATION
# ==========================================

YOLO_MODEL_PATH = MODEL_DIR / "yolo11n.pt"

# Minimum detection confidence
YOLO_CONFIDENCE_THRESHOLD = 0.50

# YOLO input image size
YOLO_IMG_SIZE = 640

# Run detection on CPU
YOLO_DEVICE = "cpu"

# Supported COCO vehicle classes
YOLO_VEHICLE_CLASSES = {
    2: "car",
    3: "motorcycle",
    7: "truck",
}

# Map YOLO labels to our project labels
YOLO_CLASS_MAPPING = {
    "motorcycle": "bike",
    "car": "car",
    "truck": "truck",
}


# ==========================================
# CLASSIFICATION CONFIGURATION
# ==========================================

IMG_SIZE = (224, 224)

BATCH_SIZE = 32

CLASS_NAMES = ["bike", "car", "truck"]


# ==========================================
# IMAGE UPLOAD CONFIGURATION
# ==========================================

# Maximum upload size: 10 MB
MAX_FILE_SIZE = 10 * 1024 * 1024


# ==========================================
# FRONTEND CORS CONFIGURATION
# ==========================================

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


# ==========================================
# AUTOMATIC DIRECTORY CREATION
# ==========================================

for directory in [
    MODEL_DIR,
    BACKUP_DIR,
    ORIGINAL_DIR,
    FEEDBACK_DIR,
    VALIDATION_DIR,
]:
    directory.mkdir(parents=True, exist_ok=True)


# Create class-specific dataset folders
for class_name in CLASS_NAMES:

    (ORIGINAL_DIR / class_name).mkdir(exist_ok=True)

    (FEEDBACK_DIR / class_name).mkdir(exist_ok=True)
