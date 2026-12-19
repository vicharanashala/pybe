"""Shared request boundary: learner code always uses the guided AST interpreter."""
from code_lab import run
from regex_core import evaluate


def evaluate_request(data):
    try:
        if not isinstance(data, dict):
            raise ValueError('Expected a request object.')
        return run(data) if data.get('op') == 'code' else evaluate(data)
    except Exception as exc:
        return {'error': f'{type(exc).__name__}: {exc}', 'passed': False} if isinstance(data, dict) and data.get('op') == 'code' else {'error': f'{type(exc).__name__}: {exc}'}
