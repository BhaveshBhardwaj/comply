from flask import Flask, jsonify, request
from flask_cors import CORS
from graph_db import get_driver, run_query, get_raw_graph_data
from parsers import run_golden_set_parsers, run_custom_parsers
from llm import query_graph_rag, generate_report
from extractor import run_extraction
from suggestions import generate_suggestions, apply_suggestion_to_graph
import mining
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for Next.js frontend

# Initialize Neo4j driver
driver = get_driver()

@app.route('/api/dashboard-data', methods=['GET'])
def get_dashboard_data():
    """Get all dashboard statistics"""
    try:
        # Get all tests
        tests_query = "MATCH (t:Test) RETURN t.id as id, t.name as name, t.status as status"
        tests = run_query(driver, tests_query)
        
        # Get unverified requirements
        unverified_query = """
        MATCH (r:Requirement)
        WHERE NOT EXISTS((r)-[:VERIFIED_BY]->(:Test))
        RETURN r.id as id, r.text as text
        """
        unverified_reqs = run_query(driver, unverified_query)
        
        # Get unimplemented requirements
        unimplemented_query = """
        MATCH (r:Requirement)
        WHERE NOT EXISTS((r)-[:IMPLEMENTED_BY]->(:CodeCommit))
        RETURN r.id as id, r.text as text
        """
        unimplemented_reqs = run_query(driver, unimplemented_query)
        
        # Get failed tests
        failed_query = """
        MATCH (t:Test)-[v:VERIFIED_BY]-(r:Requirement)
        WHERE v.status = 'failed'
        RETURN t.id as test_id, r.id as req_id
        """
        failed_tests = run_query(driver, failed_query)
        
        # Get all requirements for dropdown
        req_query = "MATCH (r:Requirement) RETURN r.id as id, r.text as text"
        requirements = run_query(driver, req_query)
        
        return jsonify({
            'tests': tests,
            'unverifiedReqs': unverified_reqs,
            'unimplementedReqs': unimplemented_reqs,
            'failedTests': failed_tests,
            'requirements': requirements
        })
    except Exception as e:
        print(f"Error in dashboard-data: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/load-golden-set', methods=['POST'])
def load_golden_set():
    """Load the golden set demo data"""
    try:
        run_golden_set_parsers(driver)
        return jsonify({'success': True, 'message': 'Golden set loaded successfully'})
    except Exception as e:
        print(f"Error loading golden set: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/query', methods=['POST'])
def query_graph():
    """Natural language query using GraphRAG"""
    try:
        data = request.json
        question = data.get('question', '')
        answer = query_graph_rag(driver, question)
        return jsonify({'answer': answer})
    except Exception as e:
        print(f"Error in query: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/generate-report', methods=['POST'])
def gen_report():
    """Generate compliance report for a requirement"""
    try:
        data = request.json
        req_id = data.get('reqId', '')
        report = generate_report(driver, req_id)
        return jsonify({'report': report})
    except Exception as e:
        print(f"Error generating report: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/find-simple-gaps', methods=['POST'])
def find_simple_gaps():
    """Find simple gaps using rule-based approach"""
    try:
        suggestions_list = generate_suggestions(driver)
        return jsonify({'suggestions': suggestions_list})
    except Exception as e:
        print(f"Error finding gaps: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/discover-mining-gaps', methods=['POST'])
def discover_mining_gaps():
    """Discover gaps using data mining"""
    try:
        suggestions_list = mining.discover_gaps_with_mining(driver)
        return jsonify({'suggestions': suggestions_list})
    except Exception as e:
        print(f"Error in mining: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/approve-suggestion', methods=['POST'])
def approve_suggestion():
    """Apply an approved suggestion to the graph"""
    try:
        data = request.json
        suggestion = data.get('suggestion', {})
        apply_suggestion_to_graph(driver, suggestion)
        return jsonify({'success': True})
    except Exception as e:
        print(f"Error approving suggestion: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/generate-graph', methods=['POST'])
def generate_graph():
    """Generate graph visualization"""
    try:
        # This would generate the graph HTML
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/view-graph', methods=['GET'])
def view_graph():
    """Serve the generated graph HTML"""
    try:
        with open('graph.html', 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        return f"Error loading graph: {str(e)}", 500

if __name__ == '__main__':
    print("🚀 Starting Certify AI API Server...")
    print("📡 API will be available at: http://localhost:5000")
    print("🔗 Connect your Next.js frontend to this backend")
    app.run(debug=True, port=5000, host='0.0.0.0')
