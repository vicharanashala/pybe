"""Educator/reference tests; never used to determine learner feedback in the UI."""
import unittest
from code_lab import run
from request_router import evaluate_request
from pathlib import Path
import json

class ReferenceMissions(unittest.TestCase):
    def test_nine_missions_through_guided_router(self):
        solutions=json.loads(Path(__file__).with_name('reference_solutions.json').read_text())
        for i,code in enumerate(solutions):
            with self.subTest(chapter=i+1):
                data={'chapter':i,'code':code}
                local=run(data)
                routed=evaluate_request(dict(data,op="code"))
                self.assertTrue(local.get('passed'),local)
                self.assertTrue(routed.get('passed'),routed)
                self.assertEqual(local['checks'],routed['checks'])
