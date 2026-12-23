import io
from pathlib import Path

import pytest

import api_server
from certify.extraction import load_folder

GOLDEN = Path(__file__).parent.parent / "golden_set"


class FakeGraph:
    def __init__(self):
        self.project = load_folder(GOLDEN)
        self.added = []

    def replace_project(self, project):
        self.project = project

    def tests(self):
        return self.project.tests

    def requirements(self):
        return [{"id": r["id"], "text": r["text"]} for r in self.project.requirements]

    def unverified_requirements(self):
        return self.requirements()[5:]

    def unimplemented_requirements(self):
        return []

    def failed_tests(self):
        return []

    def evidence(self, req_id):
        return {"requirement": {"id": req_id}} if req_id == "001" else None

    def add_test(self, *fields):
        self.added.append(fields)

    def elements(self):
        return [{"key": "k", "label": "Risk", "properties": {"id": "R-1"}}], []


class FakeModel:
    def ask(self, instructions, content):
        return "Checks it"


@pytest.fixture
def graph():
    return FakeGraph()


@pytest.fixture
def client(graph):
    return api_server.create_app(graph, FakeModel()).test_client()


def test_dashboard(client):
    data = client.get("/api/dashboard-data").get_json()
    assert len(data["requirements"]) == 7
    assert len(data["unverifiedReqs"]) == 2


def test_suggest_then_approve(client, graph):
    suggestion = client.post("/api/find-simple-gaps").get_json()["suggestions"][0]
    assert suggestion["test_id"] == "T-006"
    response = client.post("/api/approve-suggestion", json={"suggestion": suggestion})
    assert response.get_json() == {"success": True}
    assert graph.added == [("T-006", "Checks it", "006")]


def test_report_and_similar(client):
    assert client.post("/api/generate-report", json={"reqId": "001"}).get_json()["report"]
    assert client.post("/api/generate-report", json={"reqId": "404"}).status_code == 400
    similar = client.post("/api/similar", json={"reqId": "004"}).get_json()["similar"]
    assert similar[0]["id"] == "006"


@pytest.mark.parametrize("body", [{}, [], {"question": " "}, {"question": 3}])
def test_bad_questions_are_rejected(client, body):
    response = client.post("/api/query", json=body)
    assert response.status_code == 400
    assert "question" in response.get_json()["error"]


def test_custom_project(client, graph, monkeypatch):
    commits = [{"id": "c", "message": "m", "author": "a", "requirements": ["001"]}]
    monkeypatch.setattr(api_server, "read_remote_commits", lambda url: commits)
    names = {"regulations": "reg.txt", "requirements": "reqs.txt"}
    names |= {"tests": "tests.csv", "risks": "risk.csv"}
    form = {k: (io.BytesIO((GOLDEN / n).read_bytes()), n) for k, n in names.items()}
    monkeypatch.setenv("SECRET_KEY", "")
    response = client.post("/api/process-custom", data={**form, "repoUrl": "x"})
    assert response.get_json() == {"success": True}
    assert graph.project.commits == commits
    assert client.post("/api/process-custom", data={"repoUrl": "x"}).status_code == 400


def test_errors_do_not_leak_details(client, graph, monkeypatch):
    def explode():
        raise RuntimeError("bolt://user:password@host")

    monkeypatch.setattr(graph, "tests", explode)
    response = client.get("/api/dashboard-data")
    assert response.status_code == 500
    assert "password" not in response.get_data(as_text=True)


def test_graph_page_and_unknown_route(client):
    assert "R-1" in client.get("/api/view-graph").get_data(as_text=True)
    assert client.get("/api/nope").status_code == 404
