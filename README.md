# Personalized Product Recommendation System Using Machine Learning

An intelligent product recommendation project that explores machine learning techniques to provide personalized product suggestions using product information and user interaction patterns.

## Project Overview

This project focuses on developing a personalized product recommendation system using content-based filtering, collaborative filtering, Singular Value Decomposition (SVD), and hybrid recommendation techniques.

It combines machine learning experiments, model evaluation, and a web-based dashboard to demonstrate recommendation approaches and their performance.

## Technologies Used

- Python
- Pandas and NumPy
- Scikit-learn
- Flask
- React
- TypeScript
- Vite
- Chart.js
- Tailwind CSS

## Recommendation Techniques

1. **Content-Based Filtering:** Uses TF-IDF and product features to identify similar products.
2. **User-Based Collaborative Filtering:** Identifies users with similar preferences.
3. **Item-Based Collaborative Filtering:** Finds products with similar rating patterns.
4. **Singular Value Decomposition (SVD):** Applies matrix factorization to discover latent user-product relationships.
5. **Hybrid Recommendation:** Combines multiple recommendation approaches.

## Dataset

The project uses Amazon Electronics product review data.

Recorded dataset statistics after preprocessing:

- Users: 192,403
- Products: 63,001
- Interactions: 1,689,188

## Model Evaluation

Recorded experimental results:

| Model | MAE |
|---|---:|
| Baseline | 0.8124 |
| User-CF (Mean-Centred) | 0.7996 |
| Item-CF | 0.8075 |
| SVD (50 factors) | 0.6780 |

### SVD Validation Metrics

- MAE: 0.6780
- MSE: 0.9759
- RMSE: 0.9879
- Accuracy within ±0.5: 50.13%

## Web Application

The project includes a responsive web interface featuring:

- Project overview dashboard
- Machine learning model explanations
- Model performance comparison
- Evaluation metrics and visualizations
- Collaborative filtering experiment analysis
- TF-IDF feature visualization

## Run the Frontend

```bash
npm install
npm run dev
```

## Future Enhancements

- Personalized real-time product recommendations
- Improved hybrid recommendation techniques
- Backend integration
- Model optimization and deployment

## Author

**Madhumitha S**

B.Tech – Information Technology

GitHub: [@Madhumitha812](https://github.com/Madhumitha812)
