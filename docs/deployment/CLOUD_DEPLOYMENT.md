# ZYNTHEOR Q+ Sovereign Cloud Deployment Guide
**100% Online Native Intelligence Platform**

This guide provides end-to-end instructions for deploying ZYNTHEOR Q+ as an independent, sovereign online platform with zero external AI dependencies.

---

## Architecture Overview

```
                                      [ Internet / Client ]
                                                │
                                                ▼ HTTPS (Port 443 -> 3000)
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ Docker Container (Google Cloud Run / Railway / Render / AWS ECS)                            │
│                                                                                             │
│  ┌───────────────────────────────────────────┐      ┌────────────────────────────────────┐  │
│  │ Node.js Gateway & Orchestrator (Port 3000)│      │ Python Inference Microservice      │  │
│  │ ───────────────────────────────────────── │      │ (Port 8000)                        │  │
│  │ • React SPA Frontend (Vite)               │      │ ────────────────────────────────── │  │
│  │ • 4-Role TaskOrchestrator                 │ HTTP │ • 33.7M Native Transformer Model   │  │
│  │ • Multi-Run Comparison Engine             │─────▶│ • Learned Checkpoint Weights       │  │
│  │ • SHA-256 Chained Audit Ledger            │      │ • Online Autograd Backpropagation  │  │
│  │ • HMAC Token RBAC & Rate Limiter          │      │ • /api/v1/generate REST API        │  │
│  └───────────────────────────────────────────┘      └────────────────────────────────────┘  │
│                        │                                                                    │
│                        ▼ PostgreSQL Connection Pool                                         │
└────────────────────────┼────────────────────────────────────────────────────────────────────┘
                         ▼
       [ Cloud SQL / Managed PostgreSQL ]
         • audit_ledger (SHA-256 chain)
         • knowledge_documents & chunks
         • multi_run_executions
         • episodic_memory
```

---

## 1. Google Cloud Run (Recommended for Enterprise)

Google Cloud Run provides serverless container execution with auto-scaling, scale-to-zero cost efficiency, and native Cloud SQL socket mounts.

### Prerequisites
* Google Cloud CLI (`gcloud`) installed and authenticated
* A GCP Project with Cloud Run and Artifact Registry enabled
* Cloud SQL for PostgreSQL instance (optional, for persistent storage)

### Step 1: Build & Push Container Image
```bash
# Set project and region variables
PROJECT_ID="your-gcp-project-id"
REGION="asia-southeast1" # or us-central1
REPO="zyntheor-repo"
IMAGE_NAME="zyntheor-platform:latest"

# Configure Docker authentication
gcloud auth configure-docker ${REGION}-docker.pkg.dev

# Create Artifact Registry repository if not exists
gcloud artifacts repositories create ${REPO} \
    --repository-format=docker \
    --location=${REGION} \
    --description="ZYNTHEOR Sovereign Intelligence Artifacts"

# Build and tag the Docker container
docker build -t ${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${IMAGE_NAME} .

# Push image to GCP
docker push ${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${IMAGE_NAME}
```

### Step 2: Deploy to Cloud Run
```bash
gcloud run deploy zyntheor-engine \
    --image=${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO}/${IMAGE_NAME} \
    --platform=managed \
    --region=${REGION} \
    --memory=4Gi \
    --cpu=2 \
    --port=3000 \
    --min-instances=1 \
    --max-instances=10 \
    --allow-unauthenticated \
    --set-env-vars="NODE_ENV=production,PYTHON_INFERENCE_PORT=8000,PYTHON_INFERENCE_URL=http://127.0.0.1:8000"
```

### Step 3: (Optional) Attach Cloud SQL Database
```bash
# Connect Cloud SQL Unix Domain Socket
gcloud run services update zyntheor-engine \
    --region=${REGION} \
    --add-cloudsql-instances=${PROJECT_ID}:${REGION}:zyntheor-db \
    --update-env-vars="DATABASE_URL=postgres://zyntheor_user:DB_PASSWORD@/zyntheor_db?host=/cloudsql/${PROJECT_ID}:${REGION}:zyntheor-db"
```

---

## 2. Railway Deployment (Zero-Config One-Click)

Railway automatically detects the `Dockerfile` and provisions an attached PostgreSQL database.

1. Connect your GitHub repository to [Railway.app](https://railway.app).
2. Click **+ New** $\to$ **Database** $\to$ **Add PostgreSQL**.
3. In your Web Service settings, set:
   * **Build**: Dockerfile
   * **Variables**:
     * `DATABASE_URL`: `${{Postgres.DATABASE_URL}}`
     * `NODE_ENV`: `production`
     * `PORT`: `3000`
4. Click **Deploy**. Railway will run `Dockerfile`, launch both microservices via `entrypoint.sh`, and bind public HTTPS.

---

## 3. Render Deployment

1. Create a new **Web Service** on [Render.com](https://render.com).
2. Connect your Git repository.
3. Select **Environment**: `Docker`.
4. Configure instance type: **Standard (2GB+ RAM recommended for PyTorch weights)**.
5. Set Environment Variables:
   * `NODE_ENV`: `production`
   * `PYTHON_INFERENCE_URL`: `http://127.0.0.1:8000`
   * `DATABASE_URL`: `postgres://user:pass@host/db` (optional)
6. Click **Create Web Service**.

---

## 4. Database Setup & Initialization

Run the provided SQL schema against your Cloud PostgreSQL instance:

```bash
psql $DATABASE_URL -f src/db/schema.sql
```

The schema automatically initializes:
* `audit_ledger`: SHA-256 chained tamper-evident blockchain
* `knowledge_documents` & `knowledge_chunks`: Multi-format knowledge store
* `multi_run_executions`: Multi-seed comparison experiment results
* `episodic_memory`: User sessions and semantic associations

---

## 5. Health Verification Endpoints

Once deployed, verify your online deployment:

| Endpoint | Method | Description | Expected Response |
|---|---|---|---|
| `/health` | GET | Platform Health & Checkpoint Status | `{"status": "online", "model": "ZYNTHEOR Q+ 33.7M", ...}` |
| `/api/v1/health` | GET | Detailed Parameter & Storage Audit | Total params: 33,958,400, Learned: 231,168 (0.68%) |
| `/api/v1/generate` | POST | Neural Forward Pass | Generated tokens with latent norm & latency |
| `/api/agent/multi-run` | POST | Multi-Seed Autonomous Goal Run | Comparative evaluation report & stability verdict |
