"""Regression tests for the local regex worker; run python -m unittest -v test_mailroom."""
import unittest, json, subprocess, sys
from pathlib import Path
from code_lab import cases, run
from regex_core import evaluate
ROOT=Path(__file__).resolve().parent
PATTERNS={'Name':r'My name is ([^.!?\n]+)','Wishes':r'I want ([^.!?\n]+)','Country':r'(?m)^Country:[ \t]*([^\n]+)','Postal':r'(?m)^Postal:[ \t]*([^\n]+)'}
class TestMailroom(unittest.TestCase):
    def test_unicode_spans(self):
        r=evaluate({'text':'🎄３ 2','pattern':r'\d'})
        self.assertEqual(r['matches'],['３','2']); self.assertEqual(r['spans'],[[1,2],[3,4]])
    def test_literal_punctuation(self):
        self.assertTrue(evaluate({'text':'C++ book','pattern':'c++','op':'literal','ignore':True})['search'])
    def test_fullmatch(self):
        r=evaluate({'text':'6000289','pattern':r'[1-9][0-9]{5}','op':'full'})
        self.assertTrue(r['search']);self.assertFalse(r['full'])
    def test_newline(self):
        self.assertFalse(evaluate({'text':'600028\n','pattern':r'^[1-9][0-9]{5}$'})['full'])
    def test_preserve_original(self):
        d={'text':'Dear    Santa','pattern':r' {2,}','op':'sub','replacement':' '}
        self.assertEqual(evaluate(d)['result'],'Dear Santa');self.assertEqual(d['text'],'Dear    Santa')
    def test_capture(self):
        self.assertEqual(evaluate({'text':'I want a science kit.','pattern':r'I want ([^.]+)'})['matches'],['a science kit'])
    def test_dispatch_cases(self):
        for country,postal,valid in [('Japan','100-0001',True),('Australia','2000',True),('Brazil','01001-000',True),('Canada','K1A 0B',False),('Unknown','12345',False)]:
            with self.subTest(country=country):
                r=evaluate({'op':'dispatch','text':f'My name is Noor.\nI want a kite.\nCountry: {country}\nPostal: {postal}','patterns':PATTERNS})
                self.assertEqual(r['postalValid'],valid)
                self.assertIn('confirmation' if valid else 'review',r['status'])
    def test_duplicate_fields(self):
        r=evaluate({'op':'dispatch','text':'My name is Noor.\nI want a kite.\nCountry: Japan\nPostal: 100-0001\nPostal: 100-0002','patterns':PATTERNS})
        self.assertFalse(r['postalValid']);self.assertIn('review',r['status'])
    def test_invalid_regex(self):
        p=subprocess.run([sys.executable,str(ROOT/'server.py'),'--worker'],input=json.dumps({'text':'abc','pattern':'['}),text=True,capture_output=True,timeout=3)
        self.assertIn('error',json.loads(p.stdout))
    def test_input_limit(self):
        with self.assertRaises(ValueError): evaluate({'text':'a'*8001,'pattern':'a'})
    def test_hardcoded_rejection(self):
        self.assertFalse(run({'chapter':0,'code':'found = True'})['passed'])
    def test_unsafe_import_rejection(self):
        self.assertIn('error',run({'chapter':0,'code':'import os'}))
    def test_blank_and_conflicting_fields(self):
        for text in ['My name is   .\nI want a kite.\nCountry: Japan\nPostal: 100-0001','My name is Noor.\nMy name is Ava.\nI want a kite.\nCountry: Japan\nPostal: 100-0001','My name is Noor.\nI want   .\nCountry: Japan\nPostal: 100-0001']:
            with self.subTest(text=text):
                result=evaluate({'op':'dispatch','text':text,'patterns':PATTERNS})
                self.assertTrue(result['postalValid']);self.assertIn('review',result['status'])
    def test_capture_semantics(self):
        for pattern in [r'(a)?b',r'(a)?(b)',r'(?=b)',r'b']:
            with self.subTest(pattern=pattern):
                import re
                self.assertEqual(evaluate({'text':'b ab','pattern':pattern})['matches'],re.findall(pattern,'b ab'))
    def test_match_preview_limit(self):
        result=evaluate({'text':'a'*600,'pattern':'a'})
        self.assertEqual(len(result['spans']),500);self.assertTrue(result['truncated'])
    def test_non_ascii_postal_letter(self):
        result=evaluate({'op':'dispatch','text':'My name is Noor.\nI want a kite.\nCountry: Canada\nPostal: K1A 0B1','patterns':PATTERNS})
        self.assertFalse(result['postalValid'])
if __name__=='__main__':unittest.main()
