from flask import Flask, render_template, request, jsonify
import joblib
import pandas as pd


# =========================================
# Flask App
# =========================================

app = Flask(__name__)


# =========================================
# Load Machine Learning Model
# =========================================

model = joblib.load(
    "models/loan_approval_random_forest.pkl"
)

feature_names = joblib.load(
    "models/feature_names.pkl"
)


# =========================================
# Home Page
# =========================================

@app.route("/")
def home():
    return render_template("index.html")


# =========================================
# Loan Prediction API
# =========================================

@app.route("/predict", methods=["POST"])
def predict():

    try:

        # -------------------------------------
        # Get Data From Request
        # -------------------------------------

        data = request.get_json()

        no_of_dependents = int(
            data["no_of_dependents"]
        )

        education = int(
            data["education"]
        )

        self_employed = int(
            data["self_employed"]
        )

        income_annum = float(
            data["income_annum"]
        )

        loan_amount = float(
            data["loan_amount"]
        )

        loan_term = int(
            data["loan_term"]
        )

        cibil_score = int(
            data["cibil_score"]
        )

        residential_assets_value = float(
            data["residential_assets_value"]
        )

        commercial_assets_value = float(
            data["commercial_assets_value"]
        )

        luxury_assets_value = float(
            data["luxury_assets_value"]
        )

        bank_asset_value = float(
            data["bank_asset_value"]
        )


        # -------------------------------------
        # Validate Input
        # -------------------------------------

        if income_annum <= 0:

            return jsonify({
                "success": False,
                "message": "Annual income must be greater than zero."
            }), 400


        if loan_amount <= 0:

            return jsonify({
                "success": False,
                "message": "Loan amount must be greater than zero."
            }), 400


        if cibil_score < 0 or cibil_score > 900:

            return jsonify({
                "success": False,
                "message": "CIBIL score must be between 0 and 900."
            }), 400


        # -------------------------------------
        # Feature Engineering
        # -------------------------------------

        total_assets = (

            residential_assets_value
            + commercial_assets_value
            + luxury_assets_value
            + bank_asset_value

        )

        loan_to_income_ratio = (
            loan_amount / income_annum
        )

        assets_to_loan_ratio = (
            total_assets / loan_amount
        )


        # -------------------------------------
        # Create Input DataFrame
        # -------------------------------------

        input_data = {

            "no_of_dependents": no_of_dependents,

            "education": education,

            "self_employed": self_employed,

            "income_annum": income_annum,

            "loan_amount": loan_amount,

            "loan_term": loan_term,

            "cibil_score": cibil_score,

            "residential_assets_value":
                residential_assets_value,

            "commercial_assets_value":
                commercial_assets_value,

            "luxury_assets_value":
                luxury_assets_value,

            "bank_asset_value":
                bank_asset_value,

            "total_assets": total_assets,

            "loan_to_income_ratio":
                loan_to_income_ratio,

            "assets_to_loan_ratio":
                assets_to_loan_ratio

        }


        input_df = pd.DataFrame([input_data])


        # -------------------------------------
        # Ensure Correct Feature Order
        # -------------------------------------

        input_df = input_df[feature_names]


        # -------------------------------------
        # Model Prediction
        # -------------------------------------

        prediction = model.predict(input_df)[0]

        probabilities = model.predict_proba(input_df)[0]

        confidence = round(
            max(probabilities) * 100,
            2
        )


        # -------------------------------------
        # Prediction Result
        # -------------------------------------

        if prediction == 0:

            result = "approved"

            result_text = "Loan Approved"

        else:

            result = "rejected"

            result_text = "Loan Rejected"


        # -------------------------------------
        # Simple Financial Analysis
        # -------------------------------------

        if cibil_score >= 750:

            cibil_status = "Excellent"

        elif cibil_score >= 650:

            cibil_status = "Good"

        else:

            cibil_status = "Needs Attention"


        if loan_to_income_ratio <= 0.5:

            loan_status = "Healthy"

        elif loan_to_income_ratio <= 1:

            loan_status = "Moderate"

        else:

            loan_status = "High"


        if assets_to_loan_ratio >= 2:

            asset_status = "Strong"

        elif assets_to_loan_ratio >= 1:

            asset_status = "Moderate"

        else:

            asset_status = "Low"


        # -------------------------------------
        # Return Response
        # -------------------------------------

        return jsonify({

            "success": True,

            "result": result,

            "result_text": result_text,

            "confidence": confidence,

            "summary": {

                "income_annum": income_annum,

                "loan_amount": loan_amount,

                "cibil_score": cibil_score,

                "total_assets": total_assets

            },

            "analysis": {

                "cibil_status": cibil_status,

                "loan_status": loan_status,

                "asset_status": asset_status

            }

        })


    except Exception as error:

        print("Prediction Error:", error)


        return jsonify({

            "success": False,

            "message": "Something went wrong while processing the prediction."

        }), 500


# =========================================
# Run Application
# =========================================

if __name__ == "__main__":

    app.run(
        debug=True,
        use_reloader=False
    )