
import json
import time

from pathlib import Path
from PIL import UnidentifiedImageError

from ml.vehicle_detector import VehicleDetector


def main():

    print("=" * 60)
    print("VehicleVision AI - YOLO Detection Testing")
    print("=" * 60)

    # Initialize YOLO only once
    detector = VehicleDetector()

    total_tests = 0
    passed_tests = 0
    failed_tests = 0

    while True:

        print("\n" + "=" * 60)

        image_path = input(
            "Enter image path (or 'exit' to stop): "
        ).strip().strip('"').strip("'")

        if image_path.lower() == "exit":
            break

        path = Path(image_path)

        if not path.is_file():

            print("Error: Image file not found.")
            continue

        expected_label = input(
            "Expected class (bike/car/truck/other): "
        ).strip().lower()

        if expected_label not in [
            "bike",
            "car",
            "truck",
            "other",
        ]:

            print("Invalid expected class.")
            continue

        try:

            # Read image
            image_bytes = path.read_bytes()

            # Measure detection time
            start_time = time.perf_counter()

            result = detector.detect(image_bytes)

            elapsed_time = (
                time.perf_counter() - start_time
            )

            # Display complete JSON result
            print("\nDETECTION RESPONSE")
            print("-" * 60)

            print(json.dumps(result, indent=4))

            # Display detection summary
            print("\nDETECTION SUMMARY")
            print("-" * 60)

            print(f"Image: {path.name}")
            print(f"Expected class: {expected_label}")

            print(
                f"Supported vehicle: "
                f"{result['is_vehicle']}"
            )

            print(
                f"Vehicle count: "
                f"{result['vehicle_count']}"
            )

            print(
                f"Detection time: "
                f"{elapsed_time:.3f} seconds"
            )

            if result["is_vehicle"]:

                primary = result["primary_detection"]

                detected_label = primary["vehicle_class"]

                print("Decision: ACCEPTED")

                print(
                    f"YOLO class: "
                    f"{primary['class_name']}"
                )

                print(
                    f"Mapped class: "
                    f"{detected_label}"
                )

                print(
                    f"Confidence: "
                    f"{primary['confidence']}%"
                )

            else:

                detected_label = "other"

                print("Decision: REJECTED")
                print(result["message"])


            # Evaluate vehicle validation
            expected_vehicle = (
                expected_label != "other"
            )

            validation_passed = (
                result["is_vehicle"] == expected_vehicle
            )

            total_tests += 1

            if validation_passed:

                passed_tests += 1

                print("\nValidation test: PASS")

            else:

                failed_tests += 1

                print("\nValidation test: FAIL")


            # Evaluate YOLO class separately
            if expected_vehicle:

                if detected_label == expected_label:

                    print("YOLO class match: YES")

                else:

                    print("YOLO class match: NO")


        except (
            UnidentifiedImageError,
            OSError,
            ValueError,
        ) as error:

            print(f"Image processing error: {error}")


    # Final testing summary
    print("\n" + "=" * 60)
    print("FINAL TEST SUMMARY")
    print("=" * 60)

    print(f"Total tests: {total_tests}")
    print(f"Passed tests: {passed_tests}")
    print(f"Failed tests: {failed_tests}")

    if total_tests > 0:

        accuracy = (
            passed_tests / total_tests
        ) * 100

        print(
            f"Validation pass rate: "
            f"{accuracy:.2f}%"
        )

    else:

        print("No images were tested.")

    print("=" * 60)


if __name__ == "__main__":

    main()
