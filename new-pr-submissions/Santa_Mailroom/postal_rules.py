"""Illustrative postal format rules shared by the activities and assessment.
These are format checks only, not official address validation.
"""
POSTAL_RULES = {'india':r'[1-9][0-9]{5}', 'japan':r'[0-9]{3}-[0-9]{4}', 'usa':r'[0-9]{5}(?:-[0-9]{4})?', 'canada':r'[A-Z][0-9][A-Z] [0-9][A-Z][0-9]', 'germany':r'[0-9]{5}', 'uk':r'(?:GIR 0AA|[A-Z]{1,2}[0-9][A-Z0-9]? [0-9][A-Z]{2})', 'australia':r'[0-9]{4}', 'france':r'[0-9]{5}', 'brazil':r'[0-9]{5}-[0-9]{3}', 'south korea':r'[0-9]{5}'}
