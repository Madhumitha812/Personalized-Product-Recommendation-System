
from flask import Flask, render_template_string, request
import pandas as pd
import numpy as np
import joblib
import os

app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

comparison = pd.read_csv(os.path.join(BASE_DIR, "final_model_comparison.csv"))
features = pd.read_csv(os.path.join(BASE_DIR, "top_7_features.csv"))

models = joblib.load(os.path.join(BASE_DIR, "recommendation_models.pkl"))
tfidf_matrix = models["tfidf_matrix"]
content_df = models["content_df"]

product_indices = {
    asin: idx for idx, asin in enumerate(content_df["asin"])
}

def get_content_recommendations(product_id, top_n=5):
    if product_id not in product_indices:
        return pd.DataFrame()

    idx = product_indices[product_id]
    scores = (tfidf_matrix[idx] @ tfidf_matrix.T).toarray().ravel()
    scores[idx] = -1
    indices = np.argsort(scores)[::-1][:top_n]

    results = content_df.iloc[indices][["asin", "title", "brand"]].copy()
    results["similarity"] = scores[indices].round(4)
    return results.reset_index(drop=True)

HTML = """
<!DOCTYPE html>
<html>
<head>
<title>Personalized Product Recommendation System</title>
<style>
body {font-family:Arial;background:#f4f6f9;margin:0;padding:30px}
.container {max-width:1000px;margin:auto}
h1 {color:#243b55}
.card {background:white;padding:20px;margin:15px 0;border-radius:10px;box-shadow:0 2px 8px #ddd}
input,button {padding:12px;margin:5px;border-radius:5px;border:1px solid #ccc}
button {background:#243b55;color:white;cursor:pointer}
table {width:100%;border-collapse:collapse}
th,td {padding:12px;border-bottom:1px solid #ddd;text-align:left}
th {background:#243b55;color:white}
</style>
</head>
<body>
<div class="container">
<h1>Personalized Product Recommendation System</h1>
<p>AI and Machine Learning based product discovery</p>

<div class="card">
<h2>Find Similar Products</h2>
<form method="POST">
<input name="product_id" placeholder="Enter Product ASIN" required>
<button type="submit">Recommend</button>
</form>
{% if message %}<p>{{ message }}</p>{% endif %}
{% if recommendations is not none %}
{{ recommendations|safe }}
{% endif %}
</div>

<div class="card">
<h2>Model Performance</h2>
{{ comparison|safe }}
</div>

<div class="card">
<h2>Top 7 Product Features</h2>
{{ features|safe }}
</div>
</div>
</body>
</html>
"""

@app.route("/", methods=["GET", "POST"])
def home():
    recommendations = None
    message = ""

    if request.method == "POST":
        product_id = request.form.get("product_id", "").strip()
        results = get_content_recommendations(product_id)

        if results.empty:
            message = "Product ID not found. Please try another ASIN."
        else:
            recommendations = results.to_html(index=False)

    return render_template_string(
        HTML,
        recommendations=recommendations,
        message=message,
        comparison=comparison.round(4).to_html(index=False),
        features=features.round(6).to_html(index=False)
    )

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
