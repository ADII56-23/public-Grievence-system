#!/usr/bin/env python3
"""
CivicFlow ML Inference CLI
==========================
Usage:
  python predict.py --text "Broken streetlight on road"
  python predict.py "Nali ka pani overflow ho gaya hai"
"""

import sys
import os
import json
import argparse

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")

def load_models():
    import joblib
    vec_path = os.path.join(MODELS_DIR, "tfidf_vectorizer.pkl")
    dept_path = os.path.join(MODELS_DIR, "department_classifier.pkl")
    prio_path = os.path.join(MODELS_DIR, "priority_classifier.pkl")
    meta_path = os.path.join(MODELS_DIR, "model_metadata.json")

    if not os.path.exists(vec_path) or not os.path.exists(dept_path):
        return None, None, None, None

    vectorizer = joblib.load(vec_path)
    dept_model = joblib.load(dept_path)
    prio_model = joblib.load(prio_path) if os.path.exists(prio_path) else None

    meta = {}
    if os.path.exists(meta_path):
        with open(meta_path, "r", encoding="utf-8") as f:
            meta = json.load(f)

    return vectorizer, dept_model, prio_model, meta

def predict_complaint(text):
    vectorizer, dept_model, prio_model, meta = load_models()
    if not vectorizer or not dept_model:
        return {
            "error": "Models not trained yet. Run python train_model.py first."
        }

    X = vectorizer.transform([text.lower().strip()])
    dept = dept_model.predict(X)[0]

    confidence = 0.90
    if hasattr(dept_model, "predict_proba"):
        probs = dept_model.predict_proba(X)[0]
        confidence = round(float(max(probs)), 4)

    priority = "Medium"
    if prio_model:
        priority = prio_model.predict(X)[0]

    dept_meta = meta.get("dept_meta", {}).get(dept, {})
    category = dept_meta.get("category", "General Civic Grievance")
    sla_hours = dept_meta.get("sla", 24)

    return {
        "success": True,
        "input_text": text,
        "department": dept,
        "category": category,
        "priority": priority,
        "sla_hours": sla_hours,
        "confidence": confidence,
        "model": meta.get("model_name", "Scikit-Learn TF-IDF + LinearSVC"),
        "engine": "Python Scikit-Learn"
    }

def main():
    parser = argparse.ArgumentParser(description="Predict Civic Grievance Department & Priority")
    parser.add_argument("--text", type=str, help="Grievance text")
    parser.add_argument("args_text", nargs="*", help="Direct text without --text flag")
    args = parser.parse_args()

    input_text = args.text or " ".join(args.args_text)
    if not input_text.strip():
        # Read from stdin if piped
        if not sys.stdin.isatty():
            input_text = sys.stdin.read().strip()
        else:
            print(json.dumps({"error": "No text provided. Usage: python predict.py --text 'complaint text'"}))
            return

    result = predict_complaint(input_text)
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()

