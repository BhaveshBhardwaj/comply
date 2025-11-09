# Certify AI - Interactive Web UI

A modern, interactive web interface for the Certify AI compliance management system, built with Next.js, React, TypeScript, and TailwindCSS.

## Features

This UI implements all features from your original Streamlit app:

### 1. **Audit & Gap Analysis Dashboard**
- Test status overview
- Unverified requirements tracking
- Unimplemented requirements monitoring
- Failed test verification alerts

### 2. **Natural Language Query (GraphRAG)**
- Ask questions about compliance data in plain English
- Powered by your existing LLM integration

### 3. **Generative Compliance Reports**
- Generate detailed compliance summaries for any requirement
- AI-powered report generation

### 4. **AI Suggestion Engine**
- **Simple Gap Finder**: Find requirements missing test verification
- **Data Mining Engine**: Discover patterns using Apriori algorithm
- Review and approve AI-generated suggestions

### 5. **Knowledge Graph Visualization**
- Interactive visualization of your compliance knowledge graph
- Color-coded nodes for different entity types

### 6. **Project Management**
- Demo mode with golden set data
- Custom project upload with GitHub integration

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **UI Components**: Custom components with shadcn/ui patterns
- **Icons**: Lucide React
- **State Management**: React Hooks

## Project Structure

```
certify-ai-ui/
├── app/
│   ├── api/              # API routes (connect to Python backend)
│   │   ├── dashboard-data/
│   │   ├── query/
│   │   ├── generate-report/
│   │   ├── find-simple-gaps/
│   │   ├── discover-mining-gaps/
│   │   └── approve-suggestion/
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Main application page
├── components/
│   └── ui/               # Reusable UI components
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       └── tabs.tsx
├── lib/
│   └── utils.ts          # Utility functions
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## Installation

1. **Install dependencies**:
   ```bash
   cd certify-ai-ui
   npm install
   ```

2. **Run the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Connecting to Your Python Backend

The UI includes placeholder API routes in the `app/api/` directory. You need to connect these to your Python backend:

### Option 1: Create a Python API Server (Recommended)

Create a Flask/FastAPI server that exposes your Python functions:

```python
# backend_api.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from graph_db import get_driver, run_query
from parsers import run_golden_set_parsers
from llm import query_graph_rag, generate_report
from suggestions import find_unverified_req_patterns, generate_suggestions, apply_suggestion_to_graph

app = Flask(__name__)
CORS(app)
driver = get_driver()

@app.route('/api/dashboard-data', methods=['GET'])
def get_dashboard_data():
    tests = run_query(driver, "MATCH (t:Test) RETURN t.id, t.name, t.status")
    # ... fetch other data
    return jsonify({
        'tests': tests,
        'unverifiedReqs': unverified_reqs,
        # ... other data
    })

@app.route('/api/query', methods=['POST'])
def query():
    question = request.json['question']
    answer = query_graph_rag(question)
    return jsonify({'answer': answer})

# Add more routes for other functions...

if __name__ == '__main__':
    app.run(port=5000)
```

Then update the Next.js API routes to call this server:

```typescript
// app/api/dashboard-data/route.ts
const response = await fetch('http://localhost:5000/api/dashboard-data')
const data = await response.json()
return NextResponse.json(data)
```

### Option 2: Direct Neo4j Connection

Install the Neo4j JavaScript driver and connect directly from Next.js:

```bash
npm install neo4j-driver
```

```typescript
// lib/neo4j.ts
import neo4j from 'neo4j-driver'

const driver = neo4j.driver(
  process.env.NEO4J_URI!,
  neo4j.auth.basic(process.env.NEO4J_USER!, process.env.NEO4J_PASSWORD!)
)

export default driver
```

## Environment Variables

Create a `.env.local` file in the root directory:

```env
# Neo4j Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password

# Python Backend (if using Option 1)
PYTHON_BACKEND_URL=http://localhost:5000

# LLM Configuration (if connecting directly)
GROQ_API_KEY=your_groq_api_key
```

## Building for Production

```bash
npm run build
npm start
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Deploy to Netlify

1. Build the project: `npm run build`
2. Deploy the `.next` folder to Netlify
3. Configure environment variables

### Deploy with Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

## Key Differences from Streamlit

- **Better Performance**: React's virtual DOM provides faster updates
- **Modern UI**: Clean, professional design with smooth animations
- **Responsive**: Works perfectly on mobile, tablet, and desktop
- **Customizable**: Easy to modify and extend
- **Production-Ready**: Built for deployment at scale

## Next Steps

1. **Connect Backend**: Implement the API routes to connect to your Python functions
2. **Add Authentication**: Implement user authentication if needed
3. **Enhance Visualizations**: Add more interactive charts and graphs
4. **Add File Upload**: Implement the custom project file upload functionality
5. **Testing**: Add unit and integration tests

## Support

For issues or questions, refer to:
- [Next.js Documentation](https://nextjs.org/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [React Documentation](https://react.dev)

## License

Same as your original Certify AI project.
