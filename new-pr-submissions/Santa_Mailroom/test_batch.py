import unittest
from regex_core import evaluate

PATTERNS={'Name':r'^Name: ([^\n]+)','Country':r'Country: ([^\n]+)','Postal':r'Postal: ([^\n]+)','Wishes':r'I want ([^.!?\n]+)'}

def example(country,postal):
    return f'Name: Sam\nCountry: {country}\nPostal: {postal}\nI want a book.'

class BatchReviewTests(unittest.TestCase):
    def test_mixed(self):
        records=[example('Japan','100-0001'), example('India','6000289'),example('Unknown','10001')]
        out=evaluate({'op':'dispatch_batch','letters':records,'patterns':PATTERNS})
        self.assertEqual((out['formatMatched'],out['needsReview']),(1,2))
        self.assertEqual([r['formatReview'] for r in out['records']],[False,True,True])
    def test_matches_individual(self):
        records=[example('Canada','K1A 0B1'),example('USA','10001')]
        out=evaluate({'op':'dispatch_batch','letters':records,'patterns':PATTERNS})
        self.assertEqual(out['records'],[evaluate({'op':'dispatch','text':t,'patterns':PATTERNS}) for t in records])
    def test_limits(self):
        for records in ([],['a']*21,[None],['a'*8001,'b'*8001]):
            with self.assertRaises(ValueError):evaluate({'op':'dispatch_batch','letters':records,'patterns':PATTERNS})
    def test_invalid_regex(self):
        import re
        with self.assertRaises(re.error):evaluate({'op':'dispatch_batch','letters':[example('Japan','100-0001')],'patterns':{'Name':'['}})
