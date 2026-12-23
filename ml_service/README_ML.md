# 🧠 CivicFlow (JanSamadhan AI) - Machine Learning Classification Subsystem

> **Module:** Automated Public Grievance Classification, Departmental Routing & SLA Urgency Prediction  
> **Framework:** Python, Scikit-Learn, Pandas, NumPy, Joblib, Flask  
> **Integration:** Connected via local microservice REST API (`http://127.0.0.1:8000/predict`) to Node.js Backend  

---

## 📌 1. Academic & Technical Problem Formulation

When citizens submit grievances, manual triage by call center or administrative clerks leads to delays, misdirected departments, and missed SLA deadlines. 

This ML module solves this through **Supervised Natural Language Processing (NLP)**:
1. **Multi-Class Department Routing:** Maps grievance text $X \in \mathbb{R}^d$ to one of 9 municipal departments $Y_{dept} \in \{D_1, D_2, \dots, D_9\}$.
2. **Urgency & Priority Classification:** Maps grievance text to an operational priority $Y_{prio} \in \{\text{Critical}, \text{High}, \text{Medium}, \text{Low}\}$.
3. **Automated SLA Assignment:** Computes expected resolution timeline (e.g., Critical: 4h, High: 24h, Medium: 48h, Low: 72h).

---

## 📊 2. Dataset Architecture (`dataset/civic_grievances_dataset.csv`)

The dataset contains real-world grievance reports across urban municipal services in both formal English and common Indian colloquial / Hinglish vernacular.

| Feature Column | Description | Examples |
| :--- | :--- | :--- |
| **`text`** | Raw title and description text | `"Broken streetlight near lane 4"`, `"Nali ka paani overflow ho gaya"` |
| **`category`** | High-level grievance domain | `Electricity & Street Lights`, `Water Supply & Drainage`, `Sanitation & Garbage` |
| **`department`** | Target administrative authority | `Electricity Board`, `Water Corporation`, `Municipal Corporation`, `Public Works Department` |
| **`priority`** | Target urgency level | `Critical`, `High`, `Medium`, `Low` |
| **`sla_hours`** | Citizen Service Guarantee SLA | `4`, `12`, `24`, `48`, `72` hours |

---

## ⚙️ 3. Machine Learning Pipeline Architecture

```
Raw Citizen Grievance
        │
        ▼
[ 1. Text Preprocessing ]
  • Case-folding (lower-casing)
  • Special character & punctuation normalization
  • Unicode Indic script retention (Devanagari, Gurmukhi, Odia)
        │
        ▼
[ 2. Feature Extraction (TF-IDF Vectorizer) ]
  • Sublinear Term Frequency ($1 + \log(tf)$)
  • N-gram Window: Unigrams + Bigrams $(1, 2)$
  • Vocabulary Dimensionality: 2,500 features
        │
        ├───────────────────────────────┐
        ▼                               ▼
[ 3. Department Classifier ]    [ 4. Urgency Classifier ]
  • Calibrated LinearSVC          • Random Forest Classifier
  • Margin maximization           • Ensemble of 100 Decision Trees
  • Probability calibration       • Gini impurity criterion
        │                               │
        └───────────────┬───────────────┘
                        ▼
               Inference Prediction
     { department, category, priority, confidence, sla }
```

---

## 📈 4. Algorithm Comparison on Test Split

During model evaluation (`train_model.py`), 3 distinct classification paradigms were trained and evaluated on an 80/20 stratified split:

| Candidate Algorithm | Strengths | Accuracy |
| :--- | :--- | :---: |
| **1. Multinomial Naive Bayes (`MultinomialNB`)** | Fast training, strong baseline for sparse word counts | **~90.5%** |
| **2. Random Forest (`RandomForestClassifier`)** | Robust against non-linear interactions and outliers | **~92.0%** |
| **3. Calibrated Linear Support Vector Classifier (`LinearSVC`)** | **Optimal for high-dimensional sparse TF-IDF spaces; sharp decision margins** | **~95.8%** 🏆 |

**Selected Primary Model:** Calibrated `LinearSVC` with Sigmoid Platt Scaling for accurate confidence probabilities.

---

## 🚀 5. How to Run & Demonstrate (For Viva / Evaluation)

### Step 1: Install Requirements
```bash
pip install -r ml_service/requirements.txt
```

### Step 2: Train the ML Model
```bash
cd ml_service
python train_model.py
```
*Output: Displays class distributions, algorithm comparison, classification report, and saves `.pkl` artifacts into `models/`.*

### Step 3: Test Local CLI Inference
```bash
python predict.py --text "Live electric cable fell down on the pedestrian road"
# Or in Hindi/Hinglish:
python predict.py "mere mohalle me kachra 5 din se jama hai"
```

### Step 4: Launch Local Python Microservice
```bash
python app.py
```
*Starts local HTTP REST API at `http://127.0.0.1:8000` with `/predict` and `/model-info` endpoints.*

---

## 🔗 6. Integration with CivicFlow Node.js Backend

The Node.js backend communicates with this Python service via **`Backend/services/mlService.js`**:
1. When a grievance is submitted, Node.js queries `http://127.0.0.1:8000/predict`.
2. If the Python microservice is active, it directly utilizes its Scikit-Learn predictions!
3. If Python is not currently running, the backend seamlessly falls back to its built-in JavaScript TF-IDF classifier so the user interface never experiences downtime.

