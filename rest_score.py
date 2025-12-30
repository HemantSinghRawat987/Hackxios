import pandas as pd
import numpy as np
from transformers import pipeline
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.ensemble import GradientBoostingRegressor

# ----------------------------------
# STEP 1: LOAD DATA
# ----------------------------------
# Ensure the file path is correct for your environment
df = pd.read_csv(r"C:\Users\heman\Downloads\Hackxios_project\Hackxios_project\rest_quality.csv")

# ----------------------------------
# STEP 2: ENHANCED NLP & FEATURE ENGINEERING
# ----------------------------------
print("Initializing Sentiment Model...")
sentiment_pipeline = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")

def get_features(text):
    # Truncate text to 512 tokens to prevent model errors
    result = sentiment_pipeline(text[:512])[0]
    score = result["score"]
    # Convert to range -1 to 1 based on label
    final_score = score if result["label"] == "POSITIVE" else -score
    return pd.Series([final_score, len(text)])

print("Generating text features...")
df[["sentiment_score", "text_len"]] = df["text"].apply(get_features)

X = df[[
    "sentiment_score",
    "reply_delay",
    "shift_hours",
    "consecutive_days",
    "night_shift",
    "text_len"  # New Feature
]]

y = df["rest_score"]

# ----------------------------------
# STEP 3: TRAIN TEST SPLIT
# ----------------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# ----------------------------------
# STEP 4: MODEL TUNING (Grid Search)
# ----------------------------------
print("Tuning Hyperparameters...")

gb_model = GradientBoostingRegressor(random_state=42)

# Define the grid of parameters to search
param_grid = {
    'n_estimators': [100, 200, 300],
    'learning_rate': [0.01, 0.05, 0.1],
    'max_depth': [3, 4, 5],
    'subsample': [0.8, 1.0]
}

# Auto-tune the model to find the best options
grid_search = GridSearchCV(
    estimator=gb_model,
    param_grid=param_grid,
    cv=3,
    n_jobs=-1,
    scoring='r2',
    verbose=1
)

grid_search.fit(X_train, y_train)

best_model = grid_search.best_estimator_

print("\nBest Parameters Found:")
print(grid_search.best_params_)

# ----------------------------------
# STEP 5: EVALUATE PERFORMANCE
# ----------------------------------
preds = best_model.predict(X_test)

mae = mean_absolute_error(y_test, preds)
r2 = r2_score(y_test, preds)

print("\nMODEL PERFORMANCE")
print("-----------------")
print(f"R2 Score (Accuracy): {r2:.4f}")
print(f"Mean Absolute Error: {mae:.4f}")

# ----------------------------------
# STEP 6: TEST ON DATA (Actual vs Predicted)
# ----------------------------------
print("\nSAMPLE TEST RESULTS (First 5 Rows)")
print(f"{'Actual':<10} | {'Predicted':<10} | {'Error':<10}")
print("-" * 35)

for actual, predicted in zip(y_test[:5], preds[:5]):
    error = abs(actual - predicted)
    print(f"{actual:<10} | {predicted:<10.2f} | {error:<10.2f}")

# ----------------------------------
# STEP 7: LIVE PREDICTION DEMO
# ----------------------------------
sample_text = "Very exhausted after continuous night shifts"
# We must generate the same features for the sample as we did for training
sample_sentiment_data = get_features(sample_text)
sample_sentiment = sample_sentiment_data[0]
sample_len = sample_sentiment_data[1]

# Create a DataFrame with the same column names to avoid warnings
sample_input = pd.DataFrame([[sample_sentiment, 30, 11, 5, 1, sample_len]],
                            columns=["sentiment_score", "reply_delay", "shift_hours",
                                     "consecutive_days", "night_shift", "text_len"])

predicted_score = best_model.predict(sample_input)[0]

print(f"\nLive Prediction for: '{sample_text}'")
print(f"Predicted Rest Score: {predicted_score:.2f}")
