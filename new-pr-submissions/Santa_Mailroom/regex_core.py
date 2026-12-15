"""Transport-independent activity logic. Standard library only."""
import re, itertools
from postal_rules import POSTAL_RULES

def evaluate(d):
    if d.get('op') == 'dispatch_batch':
        letters = d.get('letters', [])
        patterns = d.get('patterns', {})
        if not isinstance(letters, list) or not 1 <= len(letters) <= 20 or any(not isinstance(v, str) for v in letters):
            raise ValueError('Supply 1–20 fictional letters as text.')
        if sum(map(len, letters)) > 16000 or not isinstance(patterns, dict):
            raise ValueError('Use at most 16000 letter characters and a field-pattern dictionary.')
        records = [evaluate({'op':'dispatch', 'text':v, 'patterns':patterns}) for v in letters]
        needs_review = sum(row['formatReview'] for row in records)
        return {'records':records, 'formatMatched':len(records)-needs_review, 'needsReview':needs_review}
    if d.get('op') == 'letter_search':
        letters = d.get('letters', [])
        word = d.get('word', '')
        if not isinstance(letters, list) or not 1 <= len(letters) <= 20 or any(not isinstance(v, str) for v in letters):
            raise ValueError('Supply 1–20 fictional letters as text.')
        if sum(map(len, letters)) > 8000 or not isinstance(word, str) or not word.strip() or len(word) > 200:
            raise ValueError('Enter a nonblank search term and at most 8000 letter characters.')
        rx = re.compile(re.escape(word), re.I if d.get('ignore') else 0)
        rows = []
        for index, letter in enumerate(letters):
            match = rx.search(letter)
            rows.append({'index': index, 'matched': match is not None,
                         'span': [match.start(), match.end()] if match else None})
        return {'letters': rows, 'count': sum(row['matched'] for row in rows)}
    text = str(d.get('text','')); p = str(d.get('pattern',''))
    if len(text)>8000 or len(p)>500: raise ValueError('Use at most 8000 text characters and 500 pattern characters.')
    if d.get('op') == 'dispatch' and any(len(str(v))>500 for v in d.get('patterns',{}).values()): raise ValueError('Extraction patterns must be at most 500 characters.')
    op = d.get('op','find'); flags = re.I if d.get('ignore') else 0
    if op == 'dispatch':
        fields = {k: re.findall(str(v), text, re.I) for k,v in d.get('patterns',{}).items() if k in ('Name','Wishes','Country','Postal')}
        def single_value(key):
            values = fields.get(key, [])
            return values[0].strip() if len(values) == 1 and isinstance(values[0], str) else ''
        def useful_wishes():
            values = fields.get('Wishes', [])
            return bool(values) and all(isinstance(v,str) and v.strip() for v in values)
        country = single_value('Country').lower()
        postal = single_value('Postal')

        rule = POSTAL_RULES.get(country); valid = bool(rule and re.fullmatch(rule, postal, re.I | re.ASCII))
        reasons = []
        for key in ('Name', 'Country', 'Postal'):
            if not single_value(key): reasons.append(f'{key}: missing, blank or repeated field')
        if country and rule is None: reasons.append('Country: unsupported postal format')
        if postal and rule and not valid: reasons.append('Postal: format mismatch')
        if not useful_wishes(): reasons.append('Wishes: missing or blank candidate')
        return {'fields':fields, 'postalValid':valid, 'formatReview':bool(reasons), 'reasons':reasons,
                'status':'Manual review required' if reasons else 'Format matched; address and wishes need human confirmation'}
    rx = re.compile(re.escape(p) if op == 'literal' else p,flags)
    sample = list(itertools.islice(rx.finditer(text),501))
    matches = sample[:500]
    values = [m.group(0) if rx.groups == 0 else (m.group(1) or '') if rx.groups == 1 else tuple(v or '' for v in m.groups()) for m in matches]
    out = {'matches':values, 'spans':[[m.start(),m.end()] for m in matches], 'search':bool(matches), 'full':bool(rx.fullmatch(text)), 'truncated':len(sample)>500}
    if op == 'split': out['result'] = rx.split(text)[:500]
    elif op == 'sub': out['result'] = rx.sub(str(d.get('replacement',''))[:500],text)
    
    elif op == 'sort': out['remaining'] = rx.sub('',text)
    return out

