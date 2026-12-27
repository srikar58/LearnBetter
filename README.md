# LearnBetter

An educational search and recommendation web application built with **Django 6.1**, **MongoEngine / MongoDB 8**, **React 19**, **Material UI 9**, and **Vite 8**. The repository contains the root app plus three experimental variants under `versions/Application_1`, `versions/Application_2`, and `versions/Application_3`, each mapped to its own ports and MongoDB database.

## Prerequisites
- **Python** 3.12+ (tested with Python 3.13)
- **Node.js** LTS (tested with Node.js v26 LTS) & npm
- **MongoDB** 8 (recommended via Docker)

## Versions & Port Mapping
| Version | Frontend | Backend | MongoDB DB | Key Features |
|---|---|---|---|---|
| **Root app** | `http://localhost:3000` | `http://127.0.0.1:8000` | `recommendation` | Match-score ranked results, editable `0–5` rating slider (`Disagree`/`Agree`), `Yes`/`No`/`Maybe` feedback, `FeedbackModal` |
| **Application_1** | `http://localhost:3001` | `http://127.0.0.1:8001` | `recommendation_app_1` | DB-ordered results, `ViewRecommendationModal` on click, `FeedbackModal` on `PageOverview`, wrong-recommendation tracking |
| **Application_2** | `http://localhost:3002` | `http://127.0.0.1:8002` | `recommendation_app_2` | DB-ordered results, circular `ProgressBar`, `Yes`/`No`/`Maybe` feedback, `ViewRecommendationModal`, `FeedbackModal` on `PageOverview` |
| **Application_3** | `http://localhost:3003` | `http://127.0.0.1:8003` | `recommendation_app_3` | DB-ordered results, circular `ProgressBar`, editable `0–5` slider (`Low`/`High`), `Yes` radio (Send Feedback disabled until updated), `ViewRecommendationModal`, `FeedbackModal` on `PageOverview` |

## Screenshots

### Root App (`:3000` / `:8000`)
![Root App screenshot](docs/screenshots/root_app.png)

### Application_1 (`:3001` / `:8001`)
![Application_1 screenshot](docs/screenshots/application_1.png)

### Application_2 (`:3002` / `:8002`)
![Application_2 screenshot](docs/screenshots/application_2.png)

### Application_3 (`:3003` / `:8003`)
![Application_3 screenshot](docs/screenshots/application_3.png)

## Quick Start

### 1. Start MongoDB (Docker)
```bash
docker run -d --name learnbetter-mongo -p 127.0.0.1:27017:27017 mongo:8
```

### 2. Backend Setup (Django)
Repeat for `recommendation_backend` (port `8000`) or `versions/Application_{1,2,3}/recommendation_backend` (ports `8001`–`8003`):

```bash
cd recommendation_backend

# Create and activate a virtual environment
python3 -m venv .venv
source .venv/bin/activate        # macOS / Linux
# .\.venv\Scripts\Activate.ps1   # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Populate MongoDB from the sample dataset
python populate.py ../Book1.ods

# Run the backend server (use 8001/8002/8003 for Application_1/2/3)
python manage.py runserver 127.0.0.1:8000
```

#### Optional Environment Variables
- `DJANGO_SECRET_KEY` — required when `DJANGO_ENV=production`
- `DJANGO_DEBUG` — `"true"` or `"false"` (default: `"false"`)
- `DJANGO_ALLOWED_HOSTS` — comma-separated list (default: `localhost,127.0.0.1`)
- `CORS_ALLOWED_ORIGINS` — comma-separated allowed frontend origins
- `MONGO_DB_NAME`, `MONGO_DB_HOST`, `MONGO_DB_PORT` — MongoDB connection settings

### 3. Frontend Setup (React + Vite)
Repeat for `recommendation_frontend` (port `3000`) or `versions/Application_{1,2,3}/recommendation_frontend` (ports `3001`–`3003`):

```bash
cd recommendation_frontend
npm install
npm run dev
```

*(Override the backend target via `VITE_API_BASE_URL` if needed.)*

### 4. Exporting Study Data (`DB_export/`)
```bash
cd DB_export
python Extract.py <mongo_db_name>
```

## API Endpoints
All endpoints accept the `Username` header to associate activity and recommendations with a user.

| Endpoint | Method | Parameters | Description |
|---|---|---|---|
| `/filter_results/` | `GET` | Query: `search_term` | Search articles and fetch/update recommendation |
| `/get_page/` | `GET` | Query: `pageID` | Fetch full content for a single article |
| `/get_recommendation/` | `POST` | Form: `search_term` | Compute or retrieve the active recommendation |
| `/process_activity/` | `POST` | Form: `search_term`, `accessed_page_Id` | Record a page view and update user level |
| `/update_feedback/` | `POST` | Form: `recommendation`, `rating_feedback`, `updated_rating` | Save user feedback on predicted knowledge level |
| `/update_recommendation_feedback/` | `POST` | Form: `recommendation`, `recommendation_feedback` (plus `willingness_feedback` on Apps 1–3) | Save relevance and willingness feedback |
| `/update_recommendation_view_feedback/` | `POST` | Form: `recommendation`, `recommendation_feedback` | Save willingness-to-view feedback *(Apps 1–3)* |
| `/test-mongoengine/` | `GET` | — | Simple MongoEngine connectivity check |

### Example
```bash
curl -H "Username: demo" "http://127.0.0.1:8000/filter_results/?search_term=uncanny"
```
