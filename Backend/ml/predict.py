
import io
import json
import joblib
import numpy as np
import tensorflow as tf

from threading import Lock
from PIL import Image

from config import (
    CNN_MODEL_PATH,
    FEATURE_MODEL_PATH,
    SVM_MODEL_PATH,
    DT_MODEL_PATH,
    KNN_MODEL_PATH,
    CLASS_NAMES_PATH,
    IMG_SIZE,
)

from ml.vehicle_detector import VehicleDetector


class VehiclePredictor:

    # ==========================================
    # INITIALIZE ALL MODELS
    # ==========================================

    def __init__(self):

        print("Loading trained models...")

        # Load class names
        with open(CLASS_NAMES_PATH, "r") as file:

            self.class_names = json.load(file)

        print("Class names loaded successfully.")


        # Load YOLO vehicle detector
        self.vehicle_detector = VehicleDetector()


        # Load MobileNetV2 classification model
        self.cnn_model = tf.keras.models.load_model(
            CNN_MODEL_PATH,
            compile=False,
        )

        print("MobileNetV2 model loaded successfully.")


        # Load feature extraction model
        self.feature_extractor = tf.keras.models.load_model(
            FEATURE_MODEL_PATH,
            compile=False,
        )

        print("Feature extractor loaded successfully.")


        # Load SVM model
        self.svm_model = joblib.load(SVM_MODEL_PATH)

        print("SVM model loaded successfully.")


        # Load Decision Tree model
        self.dt_model = joblib.load(DT_MODEL_PATH)

        print("Decision Tree model loaded successfully.")


        # Load KNN model
        self.knn_model = joblib.load(KNN_MODEL_PATH)

        print("KNN model loaded successfully.")


        # Prevent simultaneous classification inference
        self.prediction_lock = Lock()

        print("All models loaded successfully!")


    # ==========================================
    # IMAGE PREPROCESSING
    # ==========================================

    def preprocess_image(self, image_bytes):

        with Image.open(io.BytesIO(image_bytes)) as image:

            image = image.convert("RGB")

            image = image.resize(
                IMG_SIZE,
                Image.Resampling.NEAREST,
            )

            image_array = np.array(
                image,
                dtype=np.float32,
            )

        image_array = np.expand_dims(
            image_array,
            axis=0,
        )

        return image_array


    # ==========================================
    # COMPLETE PREDICTION PIPELINE
    # ==========================================

    def predict(self, image_bytes):

        # ======================================
        # STEP 1: YOLO VEHICLE VALIDATION
        # ======================================

        detection_result = self.vehicle_detector.detect(
            image_bytes
        )


        # Reject unsupported images
        if not detection_result["is_vehicle"]:

            return {
                "is_vehicle": False,
                "message": detection_result["message"],
                "prediction": None,
                "primary_model": None,
                "detection": detection_result,
                "models": {},
            }


        # ======================================
        # STEP 2: PREPROCESS VALID VEHICLE IMAGE
        # ======================================

        image_array = self.preprocess_image(
            image_bytes
        )


        with self.prediction_lock:

            # ==================================
            # STEP 3: MOBILENETV2 PREDICTION
            # ==================================

            cnn_output = self.cnn_model.predict(
                image_array,
                verbose=0,
            )[0]

            cnn_index = int(np.argmax(cnn_output))

            cnn_label = self.class_names[cnn_index]

            cnn_confidence = (
                float(cnn_output[cnn_index]) * 100
            )


            # ==================================
            # STEP 4: FEATURE EXTRACTION
            # ==================================

            features = self.feature_extractor.predict(
                image_array,
                verbose=0,
            )


            # ==================================
            # STEP 5: SVM PREDICTION
            # ==================================

            svm_index = int(
                self.svm_model.predict(features)[0]
            )

            svm_label = self.class_names[svm_index]


            # ==================================
            # STEP 6: DECISION TREE PREDICTION
            # ==================================

            dt_index = int(
                self.dt_model.predict(features)[0]
            )

            dt_label = self.class_names[dt_index]


            # ==================================
            # STEP 7: KNN PREDICTION
            # ==================================

            knn_index = int(
                self.knn_model.predict(features)[0]
            )

            knn_label = self.class_names[knn_index]


        # ======================================
        # STEP 8: RETURN COMPLETE RESPONSE
        # ======================================

        return {
            "is_vehicle": True,

            "message": "Vehicle classified successfully.",

            "prediction": svm_label,

            "primary_model": "SVM",

            "detection": detection_result,

            "models": {

                "MobileNetV2": {
                    "prediction": cnn_label,
                    "confidence": round(
                        cnn_confidence, 2
                    ),
                },

                "SVM": {
                    "prediction": svm_label,
                },

                "DecisionTree": {
                    "prediction": dt_label,
                },

                "KNN": {
                    "prediction": knn_label,
                },
            },
        }
