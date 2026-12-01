
import logging

from contextlib import asynccontextmanager

from fastapi import (
    FastAPI,
    File,
    UploadFile,
    HTTPException,
)

from fastapi.middleware.cors import CORSMiddleware

from starlette.concurrency import run_in_threadpool

from PIL import Image, UnidentifiedImageError

from config import (
    ALLOWED_ORIGINS,
    CLASS_NAMES,
    CNN_MODEL_PATH,
    FEATURE_MODEL_PATH,
    SVM_MODEL_PATH,
    DT_MODEL_PATH,
    KNN_MODEL_PATH,
    CLASS_NAMES_PATH,
    YOLO_MODEL_PATH,
    YOLO_CONFIDENCE_THRESHOLD,
    MAX_FILE_SIZE,
)

from ml.predict import VehiclePredictor


logger = logging.getLogger(__name__)


# ==========================================
# APPLICATION LIFESPAN
# ==========================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Starting VehicleVision AI...")

    app.state.predictor = VehiclePredictor()

    print("Prediction engine is ready!")

    try:

        yield

    finally:

        app.state.predictor = None

        print("VehicleVision AI stopped.")


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="VehicleVision AI",
    description=(
        "Vehicle Classification, Object Detection "
        "and Continuous Learning API"
    ),
    version="1.1.0",
    lifespan=lifespan,
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Welcome to VehicleVision AI",
        "status": "running",
        "version": "1.1.0",
    }


# ==========================================
# HEALTH CHECK ENDPOINT
# ==========================================

@app.get("/api/health")
def health_check():

    predictor = getattr(
        app.state,
        "predictor",
        None,
    )

    return {
        "status": "success",
        "message": "Backend is connected successfully",
        "models_loaded": predictor is not None,
        "vehicle_detector_loaded": (
            predictor is not None
            and predictor.vehicle_detector is not None
        ),
        "classes": CLASS_NAMES,
    }


# ==========================================
# MODEL FILE AVAILABILITY
# ==========================================

def is_model_available(path):

    return (
        path.is_file()
        and path.stat().st_size > 0
    )


# ==========================================
# MODEL STATUS ENDPOINT
# ==========================================

@app.get("/api/models")
def model_status():

    return {
        "MobileNetV2": is_model_available(
            CNN_MODEL_PATH
        ),

        "FeatureExtractor": is_model_available(
            FEATURE_MODEL_PATH
        ),

        "SVM": is_model_available(
            SVM_MODEL_PATH
        ),

        "DecisionTree": is_model_available(
            DT_MODEL_PATH
        ),

        "KNN": is_model_available(
            KNN_MODEL_PATH
        ),

        "ClassNames": is_model_available(
            CLASS_NAMES_PATH
        ),

        "YOLO": is_model_available(
            YOLO_MODEL_PATH
        ),
    }


# ==========================================
# VEHICLE DETECTOR STATUS ENDPOINT
# ==========================================

@app.get("/api/detector")
def detector_status():

    predictor = getattr(
        app.state,
        "predictor",
        None,
    )

    detector_loaded = (
        predictor is not None
        and predictor.vehicle_detector is not None
    )

    return {
        "model": "YOLO11n",
        "status": (
            "ready" if detector_loaded
            else "unavailable"
        ),
        "model_available": is_model_available(
            YOLO_MODEL_PATH
        ),
        "model_loaded": detector_loaded,
        "confidence_threshold": (
            YOLO_CONFIDENCE_THRESHOLD * 100
        ),
        "supported_classes": CLASS_NAMES,
        "purpose": "Vehicle image validation",
    }


# ==========================================
# VEHICLE PREDICTION ENDPOINT
# ==========================================

@app.post("/api/predict")
async def predict_vehicle(
    file: UploadFile = File(...)
):

    try:

        # ----------------------------------
        # STEP 1: VALIDATE FILE TYPE
        # ----------------------------------

        allowed_types = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ]

        if file.content_type not in allowed_types:

            raise HTTPException(
                status_code=415,
                detail=(
                    "Only JPG, PNG and WEBP "
                    "images are allowed."
                ),
            )


        # ----------------------------------
        # STEP 2: READ UPLOADED IMAGE
        # ----------------------------------

        image_bytes = await file.read(
            MAX_FILE_SIZE + 1
        )


        # ----------------------------------
        # STEP 3: VALIDATE FILE SIZE
        # ----------------------------------

        if not image_bytes:

            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty.",
            )

        if len(image_bytes) > MAX_FILE_SIZE:

            raise HTTPException(
                status_code=413,
                detail=(
                    "Image size must not exceed 10 MB."
                ),
            )


        # ----------------------------------
        # STEP 4: CHECK MODEL AVAILABILITY
        # ----------------------------------

        predictor = getattr(
            app.state,
            "predictor",
            None,
        )

        if predictor is None:

            raise HTTPException(
                status_code=503,
                detail=(
                    "Prediction engine is unavailable. "
                    "Please try again later."
                ),
            )


        # ----------------------------------
        # STEP 5: RUN PREDICTION PIPELINE
        # ----------------------------------

        result = await run_in_threadpool(
            predictor.predict,
            image_bytes,
        )


        # ----------------------------------
        # STEP 6: REJECT UNSUPPORTED IMAGES
        # ----------------------------------

        if not result["is_vehicle"]:

            raise HTTPException(
                status_code=422,
                detail=result["message"],
            )


        # ----------------------------------
        # STEP 7: RETURN SUCCESSFUL PREDICTION
        # ----------------------------------

        return {
            "status": "success",
            "filename": file.filename,
            **result,
        }


    # ======================================
    # ERROR HANDLING
    # ======================================

    except HTTPException:

        raise


    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        OSError,
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid or unsupported image file.",
        )


    except Exception:

        logger.exception(
            "Vehicle prediction failed"
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Prediction failed. "
                "Check backend logs."
            ),
        )


    finally:

        await file.close()
