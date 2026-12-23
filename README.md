# Certify AI

Certify AI traces regulated software from regulation to requirement to code to test. It builds a
Neo4j graph from your documents and Git history, and shows where the evidence has gaps.

```
certify/         graph, parsing, mining and AI code (Python)
api_server.py    JSON API over it (Flask)
certify-ai-ui/   web interface (Next.js)
golden_set/      made-up demo project; not text from a real standard
```

The same backend with a Streamlit interface is in
[CertifyAI](https://github.com/BhaveshBhardwaj/CertifyAI).

## What it does

- **Gaps**: requirements with no test, requirements with no commit, and failing tests
- **Ask**: turns a plain-English question into a read-only Cypher query and answers from the result
- **Reports**: writes a compliance summary for one requirement, and finds similarly worded ones
- **Suggested tests**: proposes a test for each gap, saved only when you approve it. It can also use
  association rules (Apriori) to pick out requirements that break a pattern most others follow
- **Graph**: an interactive drawing of the whole project

## Run it

You need Python 3.10+, Node 20.9+ and Neo4j 5.

```bash
docker run -d -p 7474:7474 -p 7687:7687 -e NEO4J_AUTH=neo4j/choose-a-password neo4j:5

pip install -r requirements.txt
cp .env.example .env      # set NEO4J_PASSWORD, and GROQ_API_KEY for the AI features
python api_server.py
```

In a second terminal:

```bash
cd certify-ai-ui
npm ci
npm run dev
```

Open http://localhost:3000 and click **Load the demo project**.

The UI forwards `/api/*` to `http://127.0.0.1:5000`. Set `BACKEND_URL` to change that.

## Your own project

Upload four documents (PDF, DOCX, TXT or CSV) and give an HTTPS URL on GitHub, GitLab or Bitbucket.
Files already in the format used in `golden_set/` are read directly. Anything else is sent to Groq
for extraction, **so don't upload confidential documents unless your Groq agreement allows it**.

Commits are linked when their message names a requirement:

```
Reject doses above the limit [IMPLEMENTS: 005]
```

Set `SECRET_KEY` (create one with `python get_key.py`) to keep an encrypted copy of the extracted
text in `processed_set/`.

## Tests

```bash
pip install -r requirements-dev.txt
pytest
cd certify-ai-ui && npm run typecheck && npm run build
```

The graph tests need a throwaway Neo4j, since they replace its data. Set `TEST_NEO4J_URI` and
`TEST_NEO4J_PASSWORD` to run them. CI always does.

## Limits

- The graph holds one project at a time
- There is no login. Don't expose the API or the UI to the internet as they are
- AI output is a draft for a qualified reviewer. It is not evidence of compliance
