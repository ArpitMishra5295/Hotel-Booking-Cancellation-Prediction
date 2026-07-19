![Python](https://img.shields.io/badge/Python-3.11-blue)
![Flask](https://img.shields.io/badge/Flask-Web_App-black)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-ML-orange)
![License](https://img.shields.io/badge/License-MIT-green)

# 🏨 Hotel Booking Cancellation Prediction System

An end-to-end Machine Learning web application that predicts whether a hotel booking is likely to be cancelled. The project combines data analysis, machine learning, and Flask web development to provide real-time cancellation predictions along with risk levels and recommendations.

---

## 🚀 Features

- 📊 Exploratory Data Analysis (EDA)
- 🧹 Data Cleaning & Preprocessing
- 🤖 Random Forest Classification Model
- 🔤 Label Encoding for Categorical Features
- 📈 Standard Scaling
- 💾 Model Serialization using Joblib (.pkl files)
- 🌐 Flask Web Application
- ⚡ Real-time Booking Cancellation Prediction
- 🎯 Cancellation Probability
- 🚦 Risk Level Classification
- 💡 Smart Recommendation System

---

## 🛠️ Tech Stack

### Machine Learning
- Python
- Pandas
- NumPy
- Scikit-learn
- Joblib

### Web Development
- Flask
- HTML5
- CSS3
- Bootstrap
- JavaScript

### Data Visualization
- Matplotlib
- Seaborn

---

## 📂 Project Structure

```text
Hotel-Booking-Cancellation-Prediction/
│
├── app.py
├── requirements.txt
├── README.md
│
├── models/
│   ├── random_forest.pkl
│   ├── standard_scaler.pkl
│   ├── label_encoders.pkl
│   ├── feature_columns.pkl
│   ├── categorical_columns.pkl
│   ├── numerical_columns.pkl
│   └── metadata.pkl
│
├── templates/
│   ├── index.html
│   ├── dashboard.html
│   ├── prediction.html
│   ├── performance.html
│   └── about.html
│
├── static/
│   ├── css/
│   ├── js/
│   └── images/
│
├── utils/
│   └── predictor.py
│
├── notebook/
│   └── hotel_booking_prediction.ipynb
│
└── dataset/
    └── hotel_bookings.csv
```

---

## 📊 Machine Learning Workflow

1. Data Collection
2. Data Cleaning
3. Exploratory Data Analysis
4. Feature Engineering
5. Encoding Categorical Variables
6. Feature Scaling
7. Model Training
8. Model Evaluation
9. Model Saving
10. Flask Deployment

---

## 🤖 Model Used

- **Random Forest Classifier**

### Preprocessing
- Label Encoding
- Standard Scaling

### Output

The model predicts:

- Booking Status
- Cancellation Probability
- Risk Level
- Recommendation

---

## 📈 Evaluation Metrics

- Accuracy
- Precision
- Recall
- F1 Score
- ROC-AUC

*(Detailed evaluation is available in the Jupyter Notebook.)*

---

## 🌐 Web Application

The application includes:

- 🏠 Home Page
- 📊 Analytics Dashboard
- 🤖 Live Prediction Page
- 📈 Model Performance Page
- ℹ️ About Project Page

---

## 📸 Screenshots

### Home Page

![Home](static/images/Home.png)

---


### Prediction Page

![Prediction](static/images/Prediction.png)

---

### Model Performance

![Performance](static/images/performance.png)

---

## ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/your-username/Hotel-Booking-Cancellation-Prediction.git
```

Move into the project directory

```bash
cd Hotel-Booking-Cancellation-Prediction
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run the application

```bash
python app.py
```

Open in your browser

```
http://127.0.0.1:5000
```

---

## 📓 Jupyter Notebook

The complete machine learning pipeline including:

- Data Cleaning
- EDA
- Feature Engineering
- Model Training
- Evaluation
- Model Saving

is available in the notebook included in this repository.

---

## 🔮 Future Improvements

- Interactive Analytics Dashboard
- Feature Importance Visualization
- SHAP Explainability
- User Authentication
- Cloud Deployment
- Docker Support
- REST API

---

## 👨‍💻 Author

**Arpit Mishra**


---

## ⭐ If you found this project helpful, consider giving it a star!