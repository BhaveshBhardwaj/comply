"""JSON API used by the web UI. Run with: python api_server.py"""

import logging
import os
from pathlib import Path

from flask import Flask, Response, jsonify, request
from neo4j.exceptions import DriverError, Neo4jError
from werkzeug.exceptions import HTTPException

from certify import mining
from certify.config import ConfigError, get_settings
from certify.extraction import KINDS, extract_project, load_folder
from certify.graph import ComplianceGraph
from certify.llm import LanguageModel, answer_question, write_report
from certify.repository import read_remote_commits
from certify.similarity import similar_requirements
from certify.suggestions import apply_suggestion, suggest_tests
from certify.visualize import graph_html

ROOT = Path(__file__).parent
MAX_UPLOAD_BYTES = 20 * 1024 * 1024
log = logging.getLogger(__name__)


def create_app(graph=None, model=None) -> Flask:
    """Build the app. `graph` and `model` connect on first use unless given."""
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_BYTES
    services = {"graph": graph, "model": model}

    def get_graph() -> ComplianceGraph:
        if services["graph"] is None:
            services["graph"] = ComplianceGraph.connect(get_settings())
        return services["graph"]

    def get_model() -> LanguageModel:
        if services["model"] is None:
            services["model"] = LanguageModel.connect(get_settings())
        return services["model"]

    def text_field(name: str) -> str:
        body = request.get_json()
        value = body.get(name) if isinstance(body, dict) else None
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"{name} is required")
        return value.strip()

    @app.errorhandler(ValueError)
    def bad_request(error):
        return jsonify(error=str(error)), 400

    @app.errorhandler(ConfigError)
    def not_configured(error):
        return jsonify(error=str(error)), 503

    @app.errorhandler(DriverError)
    @app.errorhandler(Neo4jError)
    def database_error(error):
        log.error("Neo4j error: %s", error)
        return jsonify(error="The graph database could not complete the request"), 503

    @app.errorhandler(Exception)
    def unexpected(error):
        if isinstance(error, HTTPException):
            return jsonify(error=error.description), error.code
        log.exception("Unhandled error")
        return jsonify(error="Something went wrong. See the server log."), 500

    @app.get("/api/dashboard-data")
    def dashboard():
        graph = get_graph()
        return jsonify(
            tests=graph.tests(),
            requirements=graph.requirements(),
            unverifiedReqs=graph.unverified_requirements(),
            unimplementedReqs=graph.unimplemented_requirements(),
            failedTests=graph.failed_tests(),
        )

    @app.post("/api/load-golden-set")
    def load_golden_set():
        get_graph().replace_project(load_folder(ROOT / "golden_set"))
        return jsonify(success=True)

    @app.post("/api/process-custom")
    def process_custom():
        missing = [kind for kind in KINDS if not request.files.get(kind)]
        if missing:
            raise ValueError(f"Missing file(s): {', '.join(missing)}")
        files = {k: (request.files[k].filename or "", request.files[k].read()) for k in KINDS}
        # Read the history first: it is quick to fail, and extraction costs money.
        commits = read_remote_commits(request.form.get("repoUrl", ""))
        key = get_settings().secret_key
        project = extract_project(files, get_model, ROOT / "processed_set", key)
        project.commits = commits
        get_graph().replace_project(project)
        return jsonify(success=True)

    @app.post("/api/query")
    def query():
        question = text_field("question")
        return jsonify(answer=answer_question(get_graph(), get_model(), question))

    @app.post("/api/generate-report")
    def report():
        return jsonify(report=write_report(get_graph(), get_model(), text_field("reqId")))

    @app.post("/api/similar")
    def similar():
        req_id = text_field("reqId")
        return jsonify(similar=similar_requirements(get_graph().requirements(), req_id))

    @app.post("/api/find-simple-gaps")
    def simple_gaps():
        graph = get_graph()
        gaps = graph.unverified_requirements()
        return jsonify(suggestions=suggest_tests(graph, get_model(), gaps) if gaps else [])

    @app.post("/api/discover-mining-gaps")
    def mining_gaps():
        graph = get_graph()
        gaps = mining.find_exceptions(graph.requirement_links())
        return jsonify(suggestions=suggest_tests(graph, get_model(), gaps) if gaps else [])

    @app.post("/api/approve-suggestion")
    def approve():
        suggestion = (request.get_json() or {}).get("suggestion")
        if not isinstance(suggestion, dict):
            raise ValueError("suggestion is required")
        apply_suggestion(get_graph(), suggestion)
        return jsonify(success=True)

    @app.get("/api/view-graph")
    def view_graph():
        return Response(graph_html(*get_graph().elements()), mimetype="text/html")

    return app


if __name__ == "__main__":
    from waitress import serve

    logging.basicConfig(level=logging.INFO)
    get_settings()  # loads .env
    host, port = os.getenv("HOST", "127.0.0.1"), int(os.getenv("PORT", "5000"))
    log.info("Certify AI API on http://%s:%s", host, port)
    serve(create_app(), host=host, port=port)
