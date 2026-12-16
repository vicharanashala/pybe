"""Regression tests for the envelope prediction activity."""
import unittest
from regex_core import evaluate

class LetterPredictionTests(unittest.TestCase):
    def check(self, letters, word, ignore=False):
        return evaluate({'op':'letter_search','letters':letters,'word':word,'ignore':ignore})
    def test_case_sensitive(self):
        self.assertEqual(self.check(['camera','CAMERA','Camera'],'camera')['count'],1)
    def test_case_insensitive(self):
        self.assertEqual(self.check(['camera','CAMERA','Camera'],'camera',True)['count'],3)
    def test_literal_metacharacters(self):
        self.assertEqual(self.check(['C++ guide','C guide','C+ guide'],'C++')['count'],1)
    def test_unicode_spans(self):
        self.assertEqual(self.check(['🎄 camera'],'camera')['letters'][0]['span'],[2,8])
    def test_no_match(self):
        self.assertEqual(self.check(['book'],'kite')['letters'][0],{'index':0,'matched':False,'span':None})
    def test_independent_letter_boundaries(self):
        self.assertEqual(self.check(['a','b'],'a\nb')['count'],0)
    def test_invalid_terms_and_bounds(self):
        for letters, word in [(['a'],' '), (['a']*21,'a'), (['a'*8001],'a'), (['a'], 'a'*201), ([], 'a'), ([1], 'a')]:
            with self.subTest(letters_type=type(letters),word_length=len(word)):
                with self.assertRaises(ValueError): self.check(letters,word)
