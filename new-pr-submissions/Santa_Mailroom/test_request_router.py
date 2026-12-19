"""Verify that both transports reject unsupported code rather than evaluating it."""
import unittest
from request_router import evaluate_request

class GuidedRequestTests(unittest.TestCase):
    def code(self, source, chapter=0):
        return evaluate_request({'op':'code','chapter':chapter,'code':source})
    def test_function_rejected(self):
        self.assertIn('error',self.code('def check():\n    pass\ncheck()'))
    def test_comprehension_rejected(self):
        self.assertIn('error',self.code('digits = [m.group() for m in re.finditer(r"\\d", text)]',2))
    def test_hardcode(self):
        self.assertFalse(self.code('found=True')['passed'])
    def test_unsupported_exception(self):
        self.assertIn('error',self.code('raise RuntimeError("example")'))
    def test_output_limit(self):
        self.assertIn('error',self.code('print("a"*20000)'))
    def test_import_outside_allowlist(self):
        self.assertIn('error',self.code('import math'))
    def test_activity_and_invalid_request(self):
        self.assertEqual(evaluate_request({'op':'find','text':'a9','pattern':'[0-9]'})['matches'],['9'])
        self.assertIn('error',evaluate_request([]))

    def test_broken_learner_snippets_never_pass(self):
        for source in ('found =', 'found = missing_name', 'import re\nfound = bool(re.search("[", text))', 'found = True\nmissing_name'):
            with self.subTest(source=source):
                result = self.code(source)
                self.assertTrue(result['error'])
                self.assertIs(result['passed'], False)

    def test_invalid_chapter_is_not_a_pass(self):
        result = self.code('found = True', chapter=99)
        self.assertTrue(result['error'])
        self.assertIs(result['passed'], False)
