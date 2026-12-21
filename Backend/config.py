
from pathlib import Path


# ==========================================
# BASE DIRECTORY
# ==========================================

BASE_DIR = Path(__file__).resolve().parent


# ==========================================
# MAIN PROJECT DIRECTORIES
# ==========================================

MODEL_DIR = BASE_DIR / "models"

BACKUP_DIR = BASE_DIR / "backups"

DATASET_DIR = BASE_DIR / "dataset"


# ==========================================
# DATASET DIRECTORIES
# ==========================================

ORIGINAL_DIR = DATASET_DIR / "original"

FEEDBACK_DIR = DATASET_DIR / "feedback"

PENDING_DIR = DATASET_DIR / "pending"

VALIDATION_DIR = DATASET_DIR / "validation"

METADATA_DIR = DATASET_DIR / "metadata"


# ==========================================
# METADATA FILE PATHS
# ==========================================

FEEDBACK_LOG_PATH = (
    METADATA_DIR / "feedback_log.jsonl"
)

TRAINING_HISTORY_PATH = (
    METADATA_DIR / "training_history.jsonl"
)


# ==========================================
# CLASSIFICATION MODEL PATHS
# ==========================================

CNN_MODEL_PATH = (
    MODEL_DIR / "vehicle_model.keras"
)

FEATURE_MODEL_PATH = (
    MODEL_DIR / "feature_extractor.keras"
)

SVM_MODEL_PATH = (
    MODEL_DIR / "svm_model.pkl"
)

DT_MODEL_PATH = (
    MODEL_DIR / "dt_model.pkl"
)

KNN_MODEL_PATH = (
    MODEL_DIR / "knn_model.pkl"
)

CLASS_NAMES_PATH = (
    MODEL_DIR / "class_names.json"
)


# ==========================================
# YOLO CONFIGURATION
# ==========================================

YOLO_MODEL_PATH = MODEL_DIR / "yolo11n.pt"

YOLO_CONFIDENCE_THRESHOLD = 0.50

YOLO_IMG_SIZE = 640

YOLO_DEVICE = "cpu"

YOLO_VEHICLE_CLASSES = {
    2: "car",
    3: "motorcycle",
    7: "truck",
}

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

CLASS_NAMES = [
    "bike",
    "car",
    "truck",
]


# ==========================================
# IMAGE UPLOAD CONFIGURATION
# ==========================================

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

ALLOWED_IMAGE_FORMATS = {
    "JPEG",
    "PNG",
    "WEBP",
}

MIN_IMAGE_WIDTH = 64

MIN_IMAGE_HEIGHT = 64

MAX_IMAGE_PIXELS = 25_000_000


# ==========================================
# FEEDBACK CONFIGURATION
# ==========================================

FEEDBACK_IMAGE_FORMAT = "JPEG"

FEEDBACK_IMAGE_EXTENSION = ".jpg"

FEEDBACK_JPEG_QUALITY = 95

FEEDBACK_MAX_IMAGE_SIZE = (1920, 1920)

FEEDBACK_REQUIRE_REVIEW = True

FEEDBACK_REJECT_MULTIPLE_VEHICLES = True

FEEDBACK_HASH_ALGORITHM = "sha256"


# ==========================================
# RETRAINING CONFIGURATION
# ==========================================

MIN_FEEDBACK_IMAGES_FOR_RETRAINING = 30

MIN_FEEDBACK_IMAGES_PER_CLASS = 5

RETRAIN_EPOCHS = 10

RETRAIN_LEARNING_RATE = 0.00001

RANDOM_STATE = 42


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

REQUIRED_DIRECTORIES = [
    MODEL_DIR,
    BACKUP_DIR,
    DATASET_DIR,
    ORIGINAL_DIR,
    FEEDBACK_DIR,
    PENDING_DIR,
    VALIDATION_DIR,
    METADATA_DIR,
]

for directory in REQUIRED_DIRECTORIES:

    directory.mkdir(
        parents=True,
        exist_ok=True
    )


# ==========================================
# CREATE CLASS-SPECIFIC FOLDERS
# ==========================================

CLASS_DATASET_DIRECTORIES = [
    ORIGINAL_DIR,
    FEEDBACK_DIR,
    PENDING_DIR,
    VALIDATION_DIR,
]

for directory in CLASS_DATASET_DIRECTORIES:

    for class_name in CLASS_NAMES:

        class_directory = (
            directory / class_name
        )

        class_directory.mkdir(
            parents=True,
            exist_ok=True
        )


# ==========================================
# INITIALIZE METADATA FILES
# ==========================================

FEEDBACK_LOG_PATH.touch(exist_ok=True)

TRAINING_HISTORY_PATH.touch(exist_ok=True)
