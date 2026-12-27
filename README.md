# 🧬 Project Genome
### AI-Assisted Battery Material Discovery & Analysis Platform

**Project Genome** is a data-driven platform designed to explore, analyze, and compare battery materials using scientific datasets and crystallographic information.

It aims to make battery material research more accessible by bringing material properties, structural information, evidence coverage, and discovery tools together in one platform.

🌐 **Live Demo:** https://project-genome-zeta.vercel.app/  
💻 **GitHub Repository:** https://github.com/ChayaBL/Project-Genome

---

## 🚀 Key Features

- **Overview Dashboard:** Get a summary of the dataset, material families, conductivity records, and evidence coverage.
- **Materials Explorer:** Browse and explore battery materials and their properties.
- **Material DNA:** Visualize available crystallographic information and material structures.
- **Material Comparison:** Compare different materials based on their available properties.
- **Discovery:** Explore materials and identify potential candidates for further investigation.
- **Failure Analysis:** Examine material-related failure information and available evidence.
- **Dataset Analysis:** Explore dataset statistics and data coverage.

---

## 📊 Dataset

Project Genome uses the **OBELiX dataset**.

| Dataset Metric | Value |
|---|---:|
| Total Records | 599 |
| Material Families | 42 |
| Numeric Conductivity Records | 562 |
| Censored Conductivity Records | 37 |
| Missing / Invalid Records | 0 |
| Records with DOI | 599 |
| Records with Space Group Information | 599 |
| Available CIF Structures | 321 |

**Note:** CIF structures are available for 321 records. Materials without available CIF files use a lattice-based visualization fallback rather than a full atomic structure visualization.

---

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- HTML & CSS

### Backend
- Python
- FastAPI
- Pandas
- Pymatgen

### Deployment
- Vercel

---

## 🏗️ Project Architecture

```text
Project-Genome/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── data/
│       ├── all.xlsx
│       └── CIF structures
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   ├── package.json
│   └── ...
│
└── vercel.json
```

---

## ⚙️ Run Locally

### Prerequisites
- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ChayaBL/Project-Genome.git
cd Project-Genome
```

### 2. Start the backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

| Endpoint | Description |
|---|---|
| `/api/health` | Backend health status |
| `/api/dataset/stats` | Dataset statistics |
| `/api/evidence/stats` | Evidence coverage statistics |
| `/api/materials` | Material records |
| `/api/materials/{id}/structure` | Material structure information |
| `/api/discovery` | Material discovery |

---

## 🎯 Vision

The goal of Project Genome is to simplify the exploration of battery materials by combining structured scientific data, material visualization, and analytical tools in a single platform.

By making material information easier to explore and compare, Project Genome aims to support researchers and innovators in investigating promising materials for next-generation battery technologies.

---

## 👩‍💻 Author

**Chaya B. L.**

- GitHub: https://github.com/ChayaBL
- LinkedIn: https://www.linkedin.com/in/chaya-b-l-a20426383/

---

⭐ If you find this project interesting, consider giving the repository a star!

**Project Genome — Exploring the building blocks of next-generation batteries.**
