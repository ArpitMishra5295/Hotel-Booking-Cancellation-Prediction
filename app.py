from flask import Flask, render_template, request
from utils.predictor import predict_booking

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@app.route("/prediction", methods=["GET", "POST"])
def prediction():

    if request.method == "POST":

        form = request.form

        data = {
            "hotel": form["hotel"],
            "lead_time": int(form["lead_time"]),
            "arrival_date_month": form["arrival_date_month"],
            "arrival_date_day_of_month": 15,

            "stays_in_weekend_nights": int(form["stays_in_weekend_nights"]),
            "stays_in_week_nights": int(form["stays_in_week_nights"]),

            "adults": int(form["adults"]),
            "children": int(form["children"]),
            "babies": int(form["babies"]),

            "meal": form["meal"],
            "country": form["country"],
            "market_segment": form["market_segment"],
            "distribution_channel": form["distribution_channel"],

            "is_repeated_guest": 1 if form.get("is_repeated_guest") else 0,

            "previous_cancellations": int(form["previous_cancellations"]),
            "previous_bookings_not_canceled": int(form["previous_bookings_not_canceled"]),

            "reserved_room_type": form["reserved_room_type"],
            "assigned_room_type": form["assigned_room_type"],

            "booking_changes": int(form["booking_changes"]),
            "deposit_type": form["deposit_type"],

            "days_in_waiting_list": 0,

            "customer_type": form["customer_type"],

            "adr": float(form["adr"]),

            "required_car_parking_spaces": int(form["required_car_parking_spaces"]),

            "total_of_special_requests": int(form["total_of_special_requests"]),

            "total_nights": (
                int(form["stays_in_weekend_nights"])
                + int(form["stays_in_week_nights"])
            ),

            "total_guests": (
                int(form["adults"])
                + int(form["children"])
                + int(form["babies"])
            ),
        }

        result = predict_booking(data)

        print(result)

        return render_template(
            "prediction.html",
            cancellation_probability=result["probability"],
            risk_level=result["risk_level"],
            booking_status=result["status"],
            recommendation=result["recommendation"],
            model_confidence=95.2,
            result_label="Live Prediction",
        )

    return render_template("prediction.html")


@app.route("/performance")
def performance():
    return render_template("performance.html")


@app.route("/about")
def about():
    return render_template("about.html")


if __name__ == "__main__":
    app.run(debug=True)