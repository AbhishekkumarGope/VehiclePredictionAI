
import json

from pathlib import Path
from ml.predict import VehiclePredictor


def main():

    # Initialize all trained models
    predictor = VehiclePredictor()

    # Enter image path
    image_path = input(
        "\nEnter image path: "
    ).strip().strip('"')

    path = Path(image_path)

    if not path.is_file():
        print("Image file not found!")
        return

    # Read image
    with open(path, "rb") as file:
        image_bytes = file.read()

    # Predict
    result = predictor.predict(image_bytes)

    # Display result
    print("\n===== PREDICTION RESULT =====\n")

    print(json.dumps(result, indent=4))


if __name__ == "__main__":
    main()
