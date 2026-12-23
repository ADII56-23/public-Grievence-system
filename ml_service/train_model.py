#!/usr/bin/env python3
"""
CivicFlow (JanSamadhan AI) - Machine Learning Training Pipeline
==============================================================
Model Architecture:
  1. Text Preprocessing & Cleaning (lowercase, alphanumeric, tokenization)
  2. TF-IDF Feature Extraction (unigrams + bigrams, sublinear TF)
  3. Multi-class Classification:
     - Department & Category: Linear Support Vector Classifier (LinearSVC) & Naive Bayes
     - Priority & Urgency: Random Forest / Logistic Regression
  4. Model Persistence via Joblib (.pkl serialization)
  5. Metrics Export (Accuracy, Precision, Recall, F1, Confusion Matrix)

Run:
  python train_model.py
"""

import os
import json
import re
import pandas as pd
import numpy as np

try:
    import joblib
    from sklearn.model_selection import train_test_split, cross_val_score
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.svm import LinearSVC
    from sklearn.naive_bayes import MultinomialNB
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.calibration import CalibratedClassifierCV
    from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
except ImportError:
    print("Dependencies missing. Please install with: pip install scikit-learn pandas numpy joblib")
    exit(1)

DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset", "civic_grievances_dataset.csv")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODELS_DIR, exist_ok=True)

def clean_text(text):
    if not isinstance(text, str):
        return ""
    text = text.lower().strip()
    text = re.sub(r"[^\w\s\u0900-\u097F\u0A00-\u0A7F\u0B00-\u0B7F]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

def train():
    print("=" * 70)
    print("🏛️  CivicFlow (JanSamadhan AI) - ML Classifier Training Pipeline")
    print("=" * 70)

    if not os.path.exists(DATASET_PATH):
        print(f"❌ Error: Dataset not found at {DATASET_PATH}")
        return

    df = pd.read_csv(DATASET_PATH)
    print(f"📊 Loaded Dataset: {len(df)} labeled civic grievance samples.")
    print("📋 Class Distribution by Department:")
    print(df["department"].value_counts().to_string())
    print("\n📋 Class Distribution by Priority:")
    print(df["priority"].value_counts().to_string())

    df["clean_text"] = df["text"].apply(clean_text)

    # 1. Feature Extraction: TF-IDF Vectorizer
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=2500,
        sublinear_tf=True,
        min_df=1
    )
    X = vectorizer.fit_transform(df["clean_text"])
    y_dept = df["department"]
    y_prio = df["priority"]

    # 2. Train-Test Split (80% train, 20% test)
    X_train, X_test, y_dept_train, y_dept_test = train_test_split(
        X, y_dept, test_size=0.20, random_state=42, stratify=y_dept
    )
    _, _, y_prio_train, y_prio_test = train_test_split(
        X, y_prio, test_size=0.20, random_state=42, stratify=y_prio
    )

    print("\n🔍 Training & Comparing Candidate Algorithms for Department Routing...")

    # Candidate 1: Multinomial Naive Bayes
    nb_clf = MultinomialNB(alpha=0.5)
    nb_clf.fit(X_train, y_dept_train)
    nb_preds = nb_clf.predict(X_test)
    nb_acc = accuracy_score(y_dept_test, nb_preds)
    print(f"  [1] Multinomial Naive Bayes Accuracy: {nb_acc * 100:.2f}%")

    # Candidate 2: Random Forest
    rf_clf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf_clf.fit(X_train, y_dept_train)
    rf_preds = rf_clf.predict(X_test)
    rf_acc = accuracy_score(y_dept_test, rf_preds)
    print(f"  [2] Random Forest Classifier Accuracy: {rf_acc * 100:.2f}%")

    # Candidate 3: Calibrated Linear Support Vector Classifier (LinearSVC with probabilities)
    base_svm = LinearSVC(C=1.0, random_state=42, max_iter=2000)
    svm_clf = CalibratedClassifierCV(base_svm, cv=3)
    svm_clf.fit(X_train, y_dept_train)
    svm_preds = svm_clf.predict(X_test)
    svm_acc = accuracy_score(y_dept_test, svm_preds)
    print(f"  [3] Linear Support Vector Machine (LinearSVC): {svm_acc * 100:.2f}%")

    best_dept_clf = svm_clf if svm_acc >= nb_acc else nb_clf
    best_dept_name = "Linear Support Vector Classifier (LinearSVC)" if best_dept_clf == svm_clf else "Multinomial Naive Bayes"
    print(f"\n🏆 Best Department Classifier Selected: {best_dept_name}")

    # Retrain best classifier on full dataset for maximum accuracy
    best_dept_clf.fit(X, y_dept)

    # 3. Priority & Urgency Model
    print("\n⚡ Training Priority Classification Model (Random Forest)...")
    prio_clf = RandomForestClassifier(n_estimators=80, random_state=42)
    prio_clf.fit(X, y_prio)

    # 4. Evaluation Report on Test Split
    print("\n" + "=" * 70)
    print("📈 FINAL EVALUATION METRICS (Test Set)")
    print("=" * 70)
    print(classification_report(y_dept_test, svm_preds, zero_division=0))

    # 5. Save Artifacts (.pkl)
    joblib.dump(vectorizer, os.path.join(MODELS_DIR, "tfidf_vectorizer.pkl"))
    joblib.dump(best_dept_clf, os.path.join(MODELS_DIR, "department_classifier.pkl"))
    joblib.dump(prio_clf, os.path.join(MODELS_DIR, "priority_classifier.pkl"))

    # Map department to default category & SLA
    dept_to_meta = {
        "Electricity Board": {"category": "Electricity & Street Lights", "sla": 24},
        "Water Corporation": {"category": "Water Supply & Drainage", "sla": 24},
        "Municipal Corporation": {"category": "Sanitation & Garbage", "sla": 24},
        "Public Works Department": {"category": "Roads & Potholes", "sla": 48},
        "Traffic Police": {"category": "Traffic & Signal Issues", "sla": 12},
        "Pollution Control Board": {"category": "Noise & Pollution", "sla": 24},
        "Animal Welfare Board": {"category": "Stray Animals", "sla": 12},
        "Urban Development Authority": {"category": "Parks & Public Spaces", "sla": 72},
        "Town Planning Authority": {"category": "Illegal Construction", "sla": 72}
    }

    metadata = {
        "model_name": best_dept_name,
        "framework": "Scikit-Learn",
        "algorithm": "TF-IDF + Calibrated LinearSVC",
        "accuracy": round(float(svm_acc), 4),
        "total_training_samples": len(df),
        "classes": sorted(list(df["department"].unique())),
        "priorities": sorted(list(df["priority"].unique())),
        "dept_meta": dept_to_meta,
        "vocabulary_size": len(vectorizer.vocabulary_),
        "generated_at": pd.Timestamp.now().isoformat()
    }

    with open(os.path.join(MODELS_DIR, "model_metadata.json"), "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print("\n✅ Successfully trained and serialized ML model artifacts:")
    print(f"   • Vectorizer: {os.path.join(MODELS_DIR, 'tfidf_vectorizer.pkl')}")
    print(f"   • Department Model: {os.path.join(MODELS_DIR, 'department_classifier.pkl')}")
    print(f"   • Priority Model: {os.path.join(MODELS_DIR, 'priority_classifier.pkl')}")
    print(f"   • Metadata: {os.path.join(MODELS_DIR, 'model_metadata.json')}")
    print("=" * 70)

if __name__ == "__main__":
    train()

