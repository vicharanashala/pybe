"""New capstone checks, independent of the UI reference fixtures."""
import unittest, json
from pathlib import Path
from regex_core import evaluate
from code_lab import run, cases
from request_router import evaluate_request
FIELDS={'Name':r'My name is ([^.!?\n]+)','Wishes':r'I want ([^.!?\n]+)','Country':r'(?m)^Country:[ \t]*([^\n]*)','Postal':r'(?m)^Postal:[ \t]*([^\n]*)'}
class CapstoneTests(unittest.TestCase):
    def check(self, tail):
        return evaluate({'op':'dispatch','patterns':FIELDS,'text':'My name is Noor.\nI want a kite.\n'+tail})
    def test_duplicate_empty_postal(self):
        r=self.check('Country: Japan\nPostal: 100-0001\nPostal:')
        self.assertFalse(r['postalValid']);self.assertTrue(r['formatReview']);self.assertTrue(r['reasons'])
    def test_country_mismatch(self):
        r=self.check('Country: India\nPostal: 100-0001')
        self.assertTrue(r['formatReview']);self.assertIn('Postal: format mismatch',r['reasons'])
    def test_unknown_country(self):
        r=self.check('Country: Unknown\nPostal: 10001')
        self.assertTrue(r['formatReview']);self.assertIn('Country: unsupported postal format',r['reasons'])
    def test_no_preselected_rule(self):
        for inp,_ in cases(8):
            self.assertIn('postal_rules',inp);self.assertNotIn('postal_pattern',inp)
    def test_reference_country_lookup_is_required(self):
        solution=json.loads(Path(__file__).with_name('reference_solutions.json').read_text())[8]
        bad=solution.replace('postal_rules.get(country[0].strip().lower())',r'"[0-9]{3}-[0-9]{4}"')
        self.assertFalse(run({'chapter':8,'code':bad})['passed'])
        self.assertFalse(evaluate_request({'op':'code','chapter':8,'code':bad})['passed'])
    def test_postal_normalization_and_ascii(self):
        self.assertFalse(self.check('Country:  canada \nPostal: k1a 0b1 ')['formatReview'])
        self.assertTrue(self.check('Country: Canada\nPostal: K1A 0B1')['formatReview'])
