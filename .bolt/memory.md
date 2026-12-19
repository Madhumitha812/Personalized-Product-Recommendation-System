# Project memory

## Product intent & audience

- Internship project: "Personalized Product Recommendation System Using Machine Learning" — professional dashboard web app demonstrating the user's existing ML recommender (Amazon Electronics reviews dataset), built in Kaggle.
- User's explicit goal: preserve and integrate the original trained system; no retraining or replacement models. No-fabrication policy: only real recovered code/metrics shown.
- Audience: internship evaluators; demo locally on user's Windows laptop; GitHub-publication ready.
- Core pages: Home dashboard, Personalized recommendations (user ID), Product-based (similar items), ML models explainer, Model evaluation, Data analysis (real EDA).

## Brand personality & voice

- Professional, credible, technical AI/ML dashboard aesthetic; ML approaches explained in simple language alongside real metrics.

## Visual design & UX direction

- Clean ML-dashboard layout: nav sidebar, stat cards, charts, responsive components.
- Charts render real data only; explicit "not available" empty states for missing metrics; graceful error/empty states (invalid user IDs, missing products, server errors).
- Recommendations show product ID, name, similarity/recommendation score; top 5–10, excluding already-rated items.

## Decisions, constraints & rationale

- Stack: Vite + React + TS + Tailwind frontend; Python Flask backend with user's `recommendation_models.pkl`. Bolt preview is Node-only; frontend calls local Flask (`http://127.0.0.1:5000`) at demo time.
- Notebook HTML (`results.html`) inspected: code cells present but runtime outputs stripped. Two generations of work exist; **Generation 2 ("AI-ML-081") is the final pipeline** matching the ZIP: 5-core filtering, TF-IDF content model, user/item KNN, hybrid RRF, SVD(50), official train/val/test split, Flask API. Generation 1 (Surprise KNNWithMeans, SVD-10 demo) is superseded — preserve as reference only, don't wire in.
- **Fully recoverable from HTML:** `app.py` (via `%%writefile`; Flask JSON API `/` and `/recommend?user_id=&top_n=`, hybrid SVD prediction + TF-IDF similarity, excludes seen items), `requirements.txt` (flask, numpy, pandas, scipy, scikit-learn, joblib), `README.md`, and `evaluation_results.json` schema (`project`, `svd_validation` with MAE/MSE/RMSE/accuracy_within_0.5, `hybrid_candidate_ranking` with Precision@10/Recall@10/NDCG@10/evaluated users, `evaluation_note`).
- **Not recoverable from HTML:** the `.pkl` binary (recover by reassembling user's 8 ZIP chunks in part order, or fallback Kaggle re-run with both datasets attached), exact runtime JSON values, Gen-1 Surprise RMSE, EDA chart images (charts must be re-rendered from recovered real plotting code — not fabricated).
- **Authoritative recorded results (from README hardcoded text):** SVD MAE 0.7166, MSE 1.1227, RMSE 1.0596, accuracy-within-0.5 49.92%; Hybrid P@10 0.6444, R@10 0.9375, NDCG@10 0.9409, 4,994 evaluated users. Dataset (after 5-core): 192,403 users · 63,001 products · 1,689,188 ratings. 5-fold tables: baseline (100k sample) MAE 0.9277; user-CF (20k sample) MAE 0.9306.
- **Pickle key checklist** (for load verification): `tfidf`, `tfidf_matrix`, `content_df`, `product_indices`, `svd_model`, `svd_*_factors/maps/means`, `global_mean`, `user_item_matrix`, `item_user_matrix`, `user_knn`, `item_knn`, plus parallel `hybrid_*` versions, `svd_metrics`, `hybrid_metrics`, `hybrid_positive_items`, `hybrid_seen_items`.
- **Flagged discrepancy:** a `final_results` DataFrame hardcodes baseline MAE ~0.80–0.81 conflicting with the 5-fold tables (different experiments; outputs stripped, unverifiable). Evaluation page shows only verifiable values; mark the rest "not available."
- Input dataset paths (must be re-attached in Kaggle if re-running): `ratings_Electronics (1).csv` and Amazon Electronics Metadata CSV (asin, title, description, categories, brand).
- Planned API route design from earlier planning (user/product, evaluation, EDA) may need to adapt to the recovered `app.py`'s actual `/recommend` endpoint; reconcile during integration.
- GitHub readiness: `.gitignore` the `.pkl`; Git LFS or external storage for large files (explain, don't commit directly). Work incrementally; never delete/overwrite user's working files without explanation.
- Integration plan: inspect all files on arrival, produce reuse/wrap/placement report, wait for user confirmation before structural changes.

## Open questions & assumptions

- Awaiting user decision: (a) reconstruct the four text files from HTML now, or (b) wait until ZIP chunks are reassembled and pickle verified first. **No frontend work started yet.**
- Whether the 8 reassembled chunks yield a loadable pickle (verify against key checklist); fallback is one clean Kaggle re-run.
- Whether the dashboard should call the recovered `app.py`'s `/recommend` endpoint directly or wrap it with additional `/api/evaluation` and `/api/eda` routes serving recovered data.
- Assumption: README's hardcoded metrics are authoritative until re-run confirms byte-for-byte; frontend built with real-structure wiring but no fake values — data fetched from local Flask at demo time.
- UI inputs (user/product ID dropdowns fed by API) still unconfirmed.