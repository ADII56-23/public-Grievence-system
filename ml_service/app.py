#!/usr/bin/env python3
"""
CivicFlow (JanSamadhan AI) - Machine Learning Microservice API
==============================================================
Provides high-speed local HTTP REST endpoints for the Node.js backend.
Default Port: 8000

Endpoints:
  GET  /health       - Service and model loading status
  GET  /model-info   - Model architecture, accuracy, and training metrics
  POST /predict      - Predict department, category, priority, and SLA
"""

import os
import json
from predict import predict_complaint, load_models

try:
    from flask import Flask, request, jsonify
    from flask_cors import CORS
    USE_FLASK = True
except ImportError:
    USE_FLASK = False

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")

def get_metadata():
    meta_path = os.path.join(MODELS_DIR, "model_metadata.json")
    if os.path.exists(meta_path):
        with open(meta_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "status": "uninitialized",
        "message": "Run train_model.py to generate models."
    }

if USE_FLASK:
    app = Flask(__name__)
    CORS(app)

    @app.route("/health", methods=["GET"])
    def health():
        vec, dept, prio, _ = load_models()
        is_ready = bool(vec and dept)
        return jsonify({
            "status": "healthy" if is_ready else "models_missing",
            "model_loaded": is_ready,
            "port": 8000,
            "framework": "Scikit-Learn (Python)"
        })

    @app.route("/model-info", methods=["GET"])
    def model_info():
        return jsonify(get_metadata())

    @app.route("/predict", methods=["POST"])
    def predict():
        data = request.get_json(silent=True) or {}
        text = data.get("text") or f"{data.get('title', '')} {data.get('description', '')}".strip()
        if not text:
            return jsonify({"success": False, "error": "Field 'text' or 'title/description' is required"}), 400

        res = predict_complaint(text)
        return jsonify(res)

    def run_server():
        print("=" * 60)
        print("🚀 CivicFlow Local Python ML Microservice")
        print("📡 Listening at: http://127.0.0.1:8000")
        print("⚡ Endpoints: POST /predict  |  GET /health  |  GET /model-info")
        print("=" * 60)
        app.run(host="127.0.0.1", port=8000, debug=False)

else:
    # Standard library fallback server if Flask is not yet installed
    from http.server import HTTPServer, BaseHTTPRequestHandler

    class MLHandler(BaseHTTPRequestHandler):
        def _set_headers(self, code=200):
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.end_headers()

        def do_OPTIONS(self):
            self._set_headers(200)

        def do_GET(self):
            if self.path == "/health":
                self._set_headers(200)
                self.wfile.write(json.dumps({"status": "healthy", "engine": "standard_http"}).encode())
            elif self.path == "/model-info":
                self._set_headers(200)
                self.wfile.write(json.dumps(get_metadata()).encode())
            else:
                self._set_headers(404)
                self.wfile.write(json.dumps({"error": "Not Found"}).encode())

        def do_POST(self):
            if self.path == "/predict":
                content_len = int(self.headers.get("Content-Length", 0))
                body = self.rfile.read(content_len).decode("utf-8")
                try:
                    data = json.loads(body)
                    text = data.get("text") or f"{data.get('title', '')} {data.get('description', '')}".strip()
                    res = predict_complaint(text)
                    self._set_headers(200)
                    self.wfile.write(json.dumps(res).encode())
                except Exception as e:
                    self._set_headers(400)
                    self.wfile.write(json.dumps({"error": str(e)}).encode())
            else:
                self._set_headers(404)
                self.wfile.write(json.dumps({"error": "Not Found"}).encode())

    def run_server():
        print("=" * 60)
        print("🚀 CivicFlow Local Python ML Microservice (Standard HTTP)")
        print("📡 Listening at: http://127.0.0.1:8000")
        print("=" * 60)
        httpd = HTTPServer(("127.0.0.1", 8000), MLHandler)
        httpd.serve_forever()

if __name__ == "__main__":
    run_server()

