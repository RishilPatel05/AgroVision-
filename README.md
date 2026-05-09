# AgroVision: Satellite-Based Orchard Stress Mapping

### Team: AgroVision
**Members:** Rishil Patel & Devarsh Shroff    

---

## 🚀 Project Overview
AgroVision is an AI-powered intelligence platform designed for precision agriculture. It leverages **Sentinel-2 Multi-Spectral Imagery** to detect and map vegetation stress in California orchards. By utilizing advanced machine learning (XGBoost), the platform identifies stress signals before they become visible to the naked eye.

## 🏗️ System Architecture & Pipeline
Our pipeline is designed for scalability and scientific integrity. Below is the end-to-end data flow:

```mermaid
graph TD
    A[GeoJSON Orchard Boundaries] --> B[Planetary Computer API]
    B --> C[Sentinel-2 L2A Median Composites]
    C --> D[3000 Samples / Tile Extraction]
    D --> E[Temporal Feature Engineering - EVI & GCI]
    E --> F{Feature Selection}
    F -->|Included| G[Training: EVI/GCI Medians, Trends, Variance]
    F -->|Excluded| H[Labels: NDRE/NDMI Bottom 25%]
    G --> I[XGBoost Classifier Suite]
    I --> J[Actionable Intelligence Dashboard]
    J --> K[Spatial Stress Maps & Prioritized Action Plans]

 ``` 

## 🛠 Key Features
- **Predictive Engine:** Uses XGBoost to achieve **AUC ~0.91-0.97** in stress detection.
- **Leakage-Free Methodology:** Excludes labeling indices (NDVI/NDRE/NDMI) from training to ensure true signal recovery.
- **Spatial Robustness:** Validated via **Leave-One-Site-Out (LOSO)** to ensure the model generalizes across different geographical regions.
- **Actionable Dashboard:** - Interactive spatial stress maps.
  - NDVI/EVI time-series trajectories.
  - Feature Importance transparency.
  - Prioritized task management for farm managers.

## 📊 Data & Methodology
- **Data Source:** Microsoft Planetary Computer (Sentinel-2 L2A).
- **Timeframe:** 2021–2023 (Summer windows).
- **Features:** 12 engineered features from EVI and GCI families (Median, Trend, Variance, Min).
- **Target:** Stress labels derived from bottom 25th percentile of NDRE/NDMI.

## 📂 Repository Structure
- `/notebooks`: Contains the `Final_Competition_Pipeline.ipynb`.
- `/outputs`: Visualization results, model weights, and performance CSVs.
- `README.md`: Project documentation.

## 💻 Tech Stack
- **Languages:** Python
- **Libraries:** XGBoost, Scikit-learn, Geopandas, Stackstac, Planetary-Computer, Matplotlib.
- **Platform:** Google Colab / MS Planetary Computer.

## 📈 Results
Our findings confirm that vegetation stress is a multi-spectral response that can be independently recovered from indices not used in the labeling process, proving a robust

## 🙏 Acknowledgement
We are deeply grateful to Ryan DiNubilo for his steadfast support and dedicated mentorship. His willingness to help at every turn made a significant difference.

