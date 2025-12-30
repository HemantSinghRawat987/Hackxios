import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import accuracy_score, r2_score

# ==========================================
# 1. Advanced Data Preprocessing Pipeline
# ==========================================
def load_and_clean_data(filepath):
    print("Loading dataset...")
    # Load messy data
    try:
        df = pd.read_csv(filepath)
    except FileNotFoundError:
        print(f"Error: File '{filepath}' not found. Please upload the file.")
        return None

    # Drop IDs usually not useful for prediction
    if 'Doctor_ID' in df.columns:
        df = df.drop(columns=['Doctor_ID'])

    # --- Handling "Messy" Data & Outliers ---
    # Cap Weekly hours at 168 (max hours in a week)
    df['Weekly_Shift_Hours'] = df['Weekly_Shift_Hours'].clip(upper=168)

    # Fix negative patient encounters (assume typo)
    df['Patient_Encounters'] = df['Patient_Encounters'].abs()

    # Impute missing values with Median (robust to outliers)
    imputer = SimpleImputer(strategy='median')
    df_clean = pd.DataFrame(imputer.fit_transform(df), columns=df.columns)

    print("Data cleaning complete.")
    return df_clean

# ==========================================
# 2. Target Engineering (Ground Truth Generation)
# ==========================================
def generate_ground_truth(df):
    """
    Since the raw data lacks a 'Burnout Score', we engineer one based on
    clinical risk factors to train the ML model.
    """
    scaler = MinMaxScaler()
    df_norm = pd.DataFrame(scaler.fit_transform(df), columns=df.columns)

    # Weighted formula for Burnout Risk (0-100)
    # High Stress Factors: Hours, Night Shifts, Encounters, EHR Time
    # Mitigation Factors: Shift Gap, Sentiment
    risk_index = (
        0.30 * df_norm['Weekly_Shift_Hours'] +
        0.20 * df_norm['Night_Shifts_Per_Week'] +
        0.20 * df_norm['Patient_Encounters'] +
        0.15 * df_norm['EHR_Time_Percent'] +
        0.10 * (1 - df_norm['Avg_Shift_Gap_Hours']) +  # Less gap = More risk
        0.25 * (1 - df_norm['Sentiment_Score'])        # Lower sentiment = More risk
    )

    # Scale to 0-100
    burnout_score = (risk_index - risk_index.min()) / (risk_index.max() - risk_index.min()) * 100
    return burnout_score

# ==========================================
# 3. Model Training & Logic
# ==========================================
def train_burnout_model(df, target):
    print("Training Random Forest Model...")
    X_train, X_test, y_train, y_test = train_test_split(df, target, test_size=0.2, random_state=42)

    # Using Random Forest (Ensemble Method) for high stability and accuracy
    model = RandomForestRegressor(n_estimators=150, max_depth=10, random_state=42)
    model.fit(X_train, y_train)

    # Evaluate
    predictions = model.predict(X_test)

    # Calculate Classification Accuracy (for "Risk Level")
    def get_level(score):
        if score < 40: return 'Low Risk'
        elif score < 70: return 'Moderate Risk'
        else: return 'High Risk'

    pred_levels = [get_level(p) for p in predictions]
    true_levels = [get_level(t) for t in y_test]

    acc = accuracy_score(true_levels, pred_levels)
    r2 = r2_score(y_test, predictions)

    return model, acc, r2

# ==========================================
# 4. Visualization (Gauge Chart)
# ==========================================
def visualize_risk(score, level, doctor_name="Doctor"):
    colors = {'Low Risk': '#00C851', 'Moderate Risk': '#ffbb33', 'High Risk': '#ff4444'}
    color = colors.get(level, '#33b5e5')

    fig, ax = plt.subplots(figsize=(6, 3))
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 1)

    # Draw Gauge Bar
    ax.barh(0.5, score, height=0.3, color=color, align='center')
    ax.barh(0.5, 100, height=0.3, color='#e0e0e0', align='center', zorder=0)

    # Text Labels
    plt.text(50, 0.9, f"Burnout Risk: {doctor_name}", ha='center', fontsize=12, color='#555')
    plt.text(50, 0.45, f"{int(score)}", ha='center', fontsize=40, fontweight='bold', color=color)
    plt.text(50, 0.2, "RISK SCORE", ha='center', fontsize=10, color='#888')

    # Risk Level Badge
    plt.text(50, -0.1, level, ha='center', fontsize=12, fontweight='bold',
             color='white', bbox=dict(facecolor=color, edgecolor='none', boxstyle='round,pad=0.5'))

    plt.axis('off')
    plt.show()

# ==========================================
# MAIN EXECUTION BLOCK
# ==========================================
if __name__ == "__main__":
    # 1. Load Data
    file_path = r"C:\Users\heman\Downloads\Hackxios_project\Hackxios_project\SwasthyaSetu_Raw_Messy_Data.csv"
    df_clean = load_and_clean_data(file_path)

    if df_clean is not None:
        # 2. Create Target
        y = generate_ground_truth(df_clean)

        # 3. Train Model
        model, acc, r2 = train_burnout_model(df_clean, y)

        print("\n" + "="*40)
        print("       MODEL PERFORMANCE       ")
        print("="*40)
        print(f"Classification Accuracy: {acc*100:.2f}%")
        print(f"Regression R2 Score:     {r2:.4f}")
        print("="*40)

        # 4. TEST ON NEW DATA (Simulation)
        print("\n" + "="*50)
        print("       TESTING ON NEW DATA       ")
        print("="*50)

        # Define new simulated data (2 distinct cases)
        new_test_data = pd.DataFrame({
            'Weekly_Shift_Hours':    [42.5,   88.0],   # Doctor A (Normal) vs Doctor B (Overworked)
            'Night_Shifts_Per_Week': [1,      4],      # Low vs High
            'Patient_Encounters':    [95.0,   210.0],  # Manageable vs High volume
            'Avg_Shift_Gap_Hours':   [14.0,   6.5],    # Good rest vs No sleep
            'EHR_Time_Percent':      [25.0,   55.0],   # Efficient vs Admin overload
            'Sentiment_Score':       [0.65,   0.15]    # Happy vs Stressed
        })

        print("Input Data for Testing:")
        print(new_test_data)
        print("-" * 50)

        # Generate Predictions
        predictions = model.predict(new_test_data)

        # Process and Display Results
        for i, score in enumerate(predictions):
            # Determine Level
            if score < 40: level = "Low Risk"
            elif score < 70: level = "Moderate Risk"
            else: level = "High Risk"

            # Output
            doctor_name = "Doctor A (Healthy)" if i == 0 else "Doctor B (Burnout)"
            print(f"\n{doctor_name}:")
            print(f"  > Predicted Risk Score : {score:.2f}")
            print(f"  > Risk Level           : {level}")

            # Visualize results
            visualize_risk(score, level, doctor_name)
