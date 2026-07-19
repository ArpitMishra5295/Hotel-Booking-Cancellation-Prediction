import os
import joblib
import pandas as pd
import numpy as np

# ======================================================
# Paths
# ======================================================

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "models")

# ======================================================
# Load Saved Files
# ======================================================

model = joblib.load(os.path.join(MODEL_DIR, "random_forest.pkl"))

scaler = joblib.load(os.path.join(MODEL_DIR, "standard_scaler.pkl"))

label_encoders = joblib.load(
    os.path.join(MODEL_DIR, "label_encoders.pkl")
)

feature_columns = joblib.load(
    os.path.join(MODEL_DIR, "feature_columns.pkl")
)

categorical_columns = joblib.load(
    os.path.join(MODEL_DIR, "categorical_columns.pkl")
)

numerical_columns = joblib.load(
    os.path.join(MODEL_DIR, "numerical_columns.pkl")
)

metadata = joblib.load(
    os.path.join(MODEL_DIR, "metadata.pkl")
)


def get_loaded_information():
    """
    Returns all loaded metadata.
    Useful for debugging.
    """

    return {
        "Model": type(model).__name__,
        "Total Features": len(feature_columns),
        "Categorical Features": categorical_columns,
        "Numerical Features": numerical_columns,
        "Target": metadata["target_column"],
    }

# ======================================================
# Preprocessing
# ======================================================

def preprocess_input(form_data):
    """
    Converts raw HTML form input into
    model-ready dataframe.
    """

    data = {}

    # -------------------------
    # Numerical Features
    # -------------------------

    for col in numerical_columns:

        value = form_data.get(col, 0)

        if value == "":
            value = 0

        data[col] = float(value)

    # -------------------------
    # Categorical Features
    # -------------------------

    for col in categorical_columns:

        value = form_data.get(col)

        encoder = label_encoders[col]

        try:
            encoded = encoder.transform([value])[0]

        except ValueError:
            # Unknown category
            encoded = 0

        data[col] = encoded

    # -------------------------
    # Create DataFrame
    # -------------------------

    df = pd.DataFrame([data])

    # -------------------------
    # Feature Order
    # -------------------------

    df = df[feature_columns]

    # -------------------------
    # Scale Entire DataFrame
    # -------------------------

    df = pd.DataFrame(
        scaler.transform(df),
        columns=scaler.feature_names_in_
    )

    return df

# ======================================================
# Prediction
# ======================================================

def predict_booking(form_data):
    """
    Predict whether a booking will be cancelled.
    """

    df = preprocess_input(form_data)

    prediction = model.predict(df)[0]

    probability = model.predict_proba(df)[0][1]

    risk_percentage = round(probability * 100, 2)

    if risk_percentage >= 80:
        risk = "Very High"
    elif risk_percentage >= 60:
        risk = "High"
    elif risk_percentage >= 40:
        risk = "Medium"
    else:
        risk = "Low"

    recommendation = (
        "Customer is likely to cancel. Consider requesting advance payment."
        if prediction == 1
        else
        "Booking appears safe. No additional action needed."
    )

    return {
        "prediction": int(prediction),
        "status": "Cancelled" if prediction == 1 else "Not Cancelled",
        "probability": risk_percentage,
        "risk_level": risk,
        "recommendation": recommendation,
    }