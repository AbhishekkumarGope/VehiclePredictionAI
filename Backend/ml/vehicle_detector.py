
import io
from threading import Lock

from PIL import Image
from ultralytics import YOLO

from config import (
    YOLO_MODEL_PATH,
    YOLO_CONFIDENCE_THRESHOLD,
    YOLO_IMG_SIZE,
    YOLO_DEVICE,
    YOLO_VEHICLE_CLASSES,
    YOLO_CLASS_MAPPING,
)


class VehicleDetector:

    # ==========================================
    # INITIALIZE YOLO MODEL
    # ==========================================

    def __init__(self):

        print("Loading YOLO vehicle detection model...")

        if not YOLO_MODEL_PATH.is_file():
            raise FileNotFoundError(
                f"YOLO model not found: {YOLO_MODEL_PATH}"
            )

        self.model = YOLO(str(YOLO_MODEL_PATH))

        # Prevent simultaneous access to the YOLO model
        self.lock = Lock()

        self.confidence_threshold = YOLO_CONFIDENCE_THRESHOLD

        self.supported_classes = YOLO_VEHICLE_CLASSES

        print("YOLO vehicle detector loaded successfully!")


    # ==========================================
    # PREPROCESS IMAGE
    # ==========================================

    def preprocess_image(self, image_bytes):

        with Image.open(io.BytesIO(image_bytes)) as image:

            image = image.convert("RGB")

            return image


    # ==========================================
    # DETECT SUPPORTED VEHICLES
    # ==========================================

    def detect(self, image_bytes):

        image = self.preprocess_image(image_bytes)

        # Execute YOLO object detection
        with self.lock:

            results = self.model.predict(
                source=image,
                conf=self.confidence_threshold,
                imgsz=YOLO_IMG_SIZE,
                device=YOLO_DEVICE,
                verbose=False,
            )

        detections = []

        vehicle_detections = []


        # Process detected objects
        for result in results:

            if result.boxes is None:
                continue

            for box in result.boxes:

                class_id = int(box.cls.item())

                confidence = float(box.conf.item())

                class_name = result.names[class_id]


                # Extract bounding box coordinates
                coordinates = (
                    box.xyxy[0]
                    .detach()
                    .cpu()
                    .tolist()
                )

                x1, y1, x2, y2 = coordinates


                # Store detected object information
                detection = {
                    "class_id": class_id,
                    "class_name": class_name,
                    "confidence": round(
                        confidence * 100, 2
                    ),
                    "bounding_box": {
                        "x1": round(x1, 2),
                        "y1": round(y1, 2),
                        "x2": round(x2, 2),
                        "y2": round(y2, 2),
                    },
                }

                detections.append(detection)


                # Check whether object is a supported vehicle
                if (
                    class_id in self.supported_classes
                    and confidence >= self.confidence_threshold
                ):

                    vehicle_detection = {
                        **detection,
                        "vehicle_class": YOLO_CLASS_MAPPING[
                            self.supported_classes[class_id]
                        ],
                    }

                    vehicle_detections.append(
                        vehicle_detection
                    )


        # Sort detections by confidence
        detections.sort(
            key=lambda item: item["confidence"],
            reverse=True,
        )

        vehicle_detections.sort(
            key=lambda item: item["confidence"],
            reverse=True,
        )


        # ==========================================
        # REJECT UNSUPPORTED IMAGES
        # ==========================================

        if not vehicle_detections:

            return {
                "is_vehicle": False,
                "message": (
                    "No supported vehicle detected. "
                    "Please upload a bike, car or truck image."
                ),
                "vehicle_count": 0,
                "primary_detection": None,
                "vehicle_detections": [],
                "all_detections": detections,
            }


        # ==========================================
        # ACCEPT SUPPORTED VEHICLE IMAGES
        # ==========================================

        primary_detection = vehicle_detections[0]

        return {
            "is_vehicle": True,
            "message": "Supported vehicle detected successfully.",
            "vehicle_count": len(vehicle_detections),
            "primary_detection": primary_detection,
            "vehicle_detections": vehicle_detections,
            "all_detections": detections,
        }
