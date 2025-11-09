# 🚀 Certify AI - Setup & Run Guide

## Overview
This is an impressive, modern UI for Certify AI built with Next.js, React, and TailwindCSS, connected to a Python Flask backend.

## Architecture
- **Frontend**: Next.js 14 + React + TailwindCSS + shadcn/ui
- **Backend**: Python Flask API
- **Database**: Neo4j Graph Database

## Prerequisites
1. Node.js (v18 or higher)
2. Python 3.8+
3. Neo4j Database running

## Setup Instructions

### 1. Install Python Dependencies
```bash
cd c:\Users\bhard\OneDrive\Desktop\CertifyAI
pip install -r requirements.txt
```

### 2. Install Node.js Dependencies
```bash
cd certify-ai-ui
npm install
```

### 3. Configure Environment
Make sure your `.env` file in the root directory has:
```
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password
GROQ_API_KEY=your_groq_api_key
```

## Running the Application

### Step 1: Start the Python Flask Backend
Open a terminal and run:
```bash
cd c:\Users\bhard\OneDrive\Desktop\CertifyAI
python api_server.py
```

The backend will start on `http://localhost:5000`

### Step 2: Start the Next.js Frontend
Open a **new terminal** and run:
```bash
cd c:\Users\bhard\OneDrive\Desktop\CertifyAI\certify-ai-ui
npm run dev
```

The frontend will start on `http://localhost:3000`

### Step 3: Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

## Features

### ✨ Impressive UI Elements
- **Gradient backgrounds** and **glassmorphism** effects
- **Animated cards** with hover effects
- **Real-time status indicators**
- **Smooth transitions** and loading states
- **Modern color schemes** with purple, blue, and cyan gradients

### 🎯 Core Functionality
1. **Quick Actions Panel**
   - Load Golden Set Demo
   - Upload Custom Projects

2. **Audit Dashboard**
   - Test Status Overview
   - Unverified Requirements
   - Unimplemented Requirements
   - Failed Tests

3. **Natural Language Query (GraphRAG)**
   - Ask questions about compliance data
   - AI-powered responses

4. **Generative Reports**
   - Create detailed compliance reports
   - Requirement-specific analysis

5. **AI Suggestion Engine**
   - Simple Gap Finder
   - Data Mining Engine (Apriori algorithm)
   - One-click approval system

6. **Graph Visualization**
   - Interactive knowledge graph
   - Color-coded nodes by type

## Troubleshooting

### Backend Not Connecting
- Ensure Flask server is running on port 5000
- Check that Neo4j is running
- Verify `.env` file configuration

### Frontend Errors
- Clear Next.js cache: `rm -rf .next`
- Reinstall dependencies: `npm install`
- Check browser console for errors

### Port Conflicts
- Backend uses port 5000
- Frontend uses port 3000
- Make sure these ports are available

## Development Tips

### Hot Reload
Both frontend and backend support hot reload:
- Frontend: Automatically reloads on file changes
- Backend: Flask debug mode reloads on Python file changes

### API Endpoints
All API endpoints are proxied through Next.js API routes at `/api/*`

Backend endpoints:
- `POST /api/load-golden-set` - Load demo data
- `GET /api/dashboard-data` - Get dashboard statistics
- `POST /api/query` - Natural language queries
- `POST /api/generate-report` - Generate compliance reports
- `POST /api/find-simple-gaps` - Find simple gaps
- `POST /api/discover-mining-gaps` - Data mining analysis
- `POST /api/approve-suggestion` - Apply suggestions

## Tech Stack Details

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Styling**: TailwindCSS
- **Components**: shadcn/ui
- **Icons**: Lucide React
- **Charts**: Recharts
- **Graph Viz**: vis-network

### Backend
- **Framework**: Flask
- **Database**: Neo4j (via neo4j-driver)
- **AI/LLM**: LangChain + Groq
- **Data Mining**: mlxtend (Apriori)
- **Document Parsing**: pypdf, python-docx

## Next Steps
1. Load the Golden Set demo to populate data
2. Explore the audit dashboard
3. Try natural language queries
4. Generate compliance reports
5. Use AI suggestions to fill gaps

Enjoy your impressive Certify AI interface! 🎉
