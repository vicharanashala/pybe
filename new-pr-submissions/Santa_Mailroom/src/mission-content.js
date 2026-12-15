// Code workshop: the learner edits Python statements, not just a pattern field.
const labs=[
 {task:'Find whether a pattern appears in a letter. Store True or False in found.',inputs:{text:'I would love a telescope.',pattern:'telescope'},starter:'import re\n\nfound = ____\nprint(found)',answer:'import re\nfound = bool(re.search(pattern, text))\nprint(found)',hints:['Use re.search(pattern, text). It returns a match object or None.','Wrap the search in bool(...) and assign it to found.']},
 {task:'Find a literal gift name, regardless of capitalization. Store a Boolean in found.',inputs:{text:'Please bring me a CAMERA.',word:'camera'},starter:'import re\n\nfound = ____\nprint(found)',answer:'import re\nfound = bool(re.search(re.escape(word), text, re.IGNORECASE))\nprint(found)',hints:['Use re.escape(word) so symbols in a gift name are literal.','Use re.IGNORECASE as the third argument to re.search(), then convert to bool.']},
 {task:'Extract each digit from any address into a list named digits.',inputs:{text:'7 Pine Lane, 80331'},starter:'import re\n\ndigits = re.findall(____, text)\nprint(digits)',answer:R`import re
digits = re.findall(r"\d", text)
print(digits)`,hints:['The special symbol for a digit is \\d.','Use a raw string such as r"\\d" as the first argument.']},
 {task:'Collect only uppercase English letters from any postal code in letters.',inputs:{text:'SW1A 1AA'},starter:'import re\n\nletters = ____\nprint(letters)',answer:'import re\nletters = re.findall(r"[A-Z]", text)\nprint(letters)',hints:['A character class uses square brackets.','A-Z describes the uppercase English alphabet. Use findall to collect every match.']},
 {task:'Extract Japanese-style postal codes (three digits, hyphen, four digits) into codes.',inputs:{text:'Tokyo 100-0001; Osaka 530-0001'},starter:'import re\n\npattern = ____\ncodes = re.findall(pattern, text)\nprint(codes)',answer:R`import re
pattern = r"[0-9]{3}-[0-9]{4}"
codes = re.findall(pattern, text)
print(codes)`,hints:['Use {n} to repeat the previous character class exactly n times.','Join a three-digit pattern, a hyphen, and a four-digit pattern.']},
 {task:'Use the supplied postal format to check the whole postal code. Store a Boolean in valid.',inputs:{postal:'6000289',pattern:'[1-9][0-9]{5}'},starter:'import re\n\nvalid = ____\nprint(valid)',answer:'import re\nvalid = bool(re.fullmatch(pattern, postal))\nprint(valid)',hints:['search() may match only a substring.','Use fullmatch() and convert the result to a Boolean. The same code should work for other country patterns.']},
 {task:'Extract wish phrases after “I want”, “I wish for”, or “Please bring me”. Ignore case. Save the list as wishes.',inputs:{text:'I want a kite. I wish for a drum.'},starter:'import re\n\npattern = ____\nwishes = re.findall(pattern, text, re.IGNORECASE)\nprint(wishes)',answer:R`import re
pattern = r"\b(?:I want|I wish for|Please bring me)\s+([^.!?\n]+)"
wishes = re.findall(pattern, text, re.IGNORECASE)
print(wishes)`,hints:['Join the three introductory phrases with | inside a non-capturing group (?:...).','After whitespace, capture the wish with a group that stops at punctuation or newline.']},
 {task:'Replace repeated spaces with one space in cleaned. Split the separate structured gift list at commas or semicolons into items.',inputs:{text:'Dear    Santa!!!',list_text:'Guitar, Camera; Books'},starter:'import re\n\ncleaned = re.sub(____, " ", text)\nitems = re.split(____, list_text)\nprint(cleaned)\nprint(items)',answer:R`import re
cleaned = re.sub(r" {2,}", " ", text)
items = re.split(r"[,;]\s*", list_text)
print(cleaned)
print(items)`,hints:['Match two or more ordinary spaces using a quantifier.','Use a character class containing comma and semicolon, followed by optional whitespace.']},
 {task:'Extract the name, wishes, country and postal field as lists. Then validate the postal field with postal_pattern. Save the Boolean as valid. This practice uses labeled fictional letters.',inputs:{text:'My name is Haruto.\nI want a guitar.\nCountry: Japan\nPostal: 100-0001',postal_pattern:'[0-9]{3}-[0-9]{4}'},starter:R`import re

name = re.findall(r"My name is ([^.\n]+)", text)
wishes = ____
country = re.findall(r"Country:[ \t]*([^\n]+)", text)
postal = ____
valid = ____
print(name, wishes, country, postal, valid)`,answer:R`import re
name = re.findall(r"My name is ([^.\n]+)", text)
wishes = re.findall(r"I want ([^.\n]+)", text)
country = re.findall(r"Country:[ \t]*([^\n]+)", text)
postal = re.findall(r"Postal:[ \t]*([^\n]+)", text)
valid = bool(postal and re.fullmatch(postal_pattern, postal[0]))
print(name, wishes, country, postal, valid)`,hints:['Use capture groups to keep the value after each label. Use findall for lists.','Use the first extracted postal value with fullmatch. Check that the list is not empty first.']}
];
const labModes=[
 {title:'The first search',kind:'Predict, then run',question:'Will searching for telescope in the sample letter return a match?',options:['True','False'],correct:0,why:'The literal pattern occurs in the text. Python returns a match object; bool converts it to True.'},
 {title:'Repair the gift finder',kind:'Debug a broken program',question:'Why does the current code miss CAMERA?',options:['The case differs','The letter has no gift','The search needs a digit'],correct:0,why:'A literal case-sensitive search misses different capitalization. Also escape punctuation in the search word.'},
 {title:'Write your own scanner',kind:'Independent coding',question:'Which symbol describes one digit?',options:['\\w','\\d','\\s'],correct:1,why:'A digit is described by \\d. Use findall to collect every digit, not just the first.'},
 {title:'Two sorting trays',kind:'Construct a rule and route text',question:'For SW1A 1AA, what should remain after removing uppercase letters?',options:['SWAAA','1 1','11AA'],correct:1,why:'The uppercase letters are removed. The digits and the original space remain.'},
 {title:'Build two postal patterns',kind:'Pattern construction',question:'What distinguishes the two supplied formats?',options:['Both have six digits','Japan has a hyphen; the Indian example has six digits','All postal codes are identical'],correct:1,why:'Repetition and separators describe format. The country label supplies the rule; the code alone does not identify a country.'},
 {title:'Investigate the faulty gate',kind:'Compare and repair',question:'For 6000289, should the whole-field gate accept it?',options:['Yes, six digits exist inside it','No, the complete field has seven digits'],correct:1,why:'A substring can match while fullmatch fails. Both results are useful for explaining the bug.'},
 {title:'Extract the wish, not the greeting',kind:'Design an extraction pattern',question:'Which part should a capture group keep?',options:['I want','a kite','The entire greeting'],correct:1,why:'Keep the candidate wish phrase after a supported introduction. It still needs human confirmation.'},
 {title:'Restore and separate',kind:'Two-step transformation',question:'What must we preserve before cleaning?',options:['Only the cleaned letter','The original letter'],correct:1,why:'Keep the original unchanged. Make a processing copy, then split only an explicitly structured list.'},
 {title:'Process the final mailbag',kind:'Independent capstone',question:'What should happen if a postal field is missing?',options:['Guess a code','Send for manual review'],correct:1,why:'Do not invent missing information. Guard against an empty result and keep uncertain records for review.'}
];
Object.assign(labs[1],{starter:'import re\n\n# This program has a bug. Repair it.\nfound = bool(re.search(word, text))\nprint(found)'});
Object.assign(labs[2],{starter:'# Write your own program.\n# Input: text\n# Store a list of digits in digits.\n'});
Object.assign(labs[3],{task:'Sort uppercase letters into letters and preserve every other character in remaining. Use the same pattern for both trays.',starter:'import re\n\npattern = ____\nletters = re.findall(pattern, text)\nremaining = ____\nprint(letters, remaining)',answer:'import re\npattern = r"[A-Z]"\nletters = re.findall(pattern, text)\nremaining = re.sub(pattern, "", text)\nprint(letters, remaining)',hints:['Use a character class containing A-Z.','re.sub can remove each matching uppercase letter by replacing it with an empty string.']});
Object.assign(labs[4],{task:'Construct two reusable patterns. Extract Japanese-style codes into japan_codes and Indian-style six-digit codes into india_codes, using the two supplied text variables.',inputs:{japan_text:'Tokyo 100-0001; Osaka 530-0001',india_text:'Chennai 600028; Madurai 625001'},starter:R`import re

japan_pattern = ____
india_pattern = ____
japan_codes = re.findall(japan_pattern, japan_text)
india_codes = re.findall(india_pattern, india_text)
print(japan_codes, india_codes)`,answer:R`import re
japan_pattern = r"\b[0-9]{3}-[0-9]{4}\b"
india_pattern = r"\b[1-9][0-9]{5}\b"
japan_codes = re.findall(japan_pattern, japan_text)
india_codes = re.findall(india_pattern, india_text)
print(japan_codes, india_codes)`,hints:['Japan: three digits, a hyphen, four digits. India: nonzero first digit, then five digits.','Use word boundaries so you do not extract a code from a longer sequence of digits.']});
Object.assign(labs[5],{task:'The first gate already uses search. Repair the second gate so it validates the entire field. Save the partial result in partial and the whole-field result in valid.',starter:'import re\n\npartial = bool(re.search(pattern, postal))\n# BUG: this gate also uses search.\nvalid = bool(re.search(pattern, postal))\nprint(partial, valid)',answer:'import re\npartial = bool(re.search(pattern, postal))\nvalid = bool(re.fullmatch(pattern, postal))\nprint(partial, valid)'});
Object.assign(labs[8],{"task": "Write a complete letter processor using text and postal_rules (a dictionary of simplified country formats). Extract name, wishes, country and postal as lists. Support My name is and I'm, and the three request phrases from Chapter 7. Country and Postal are labeled lines: preserve empty and repeated fields. Select the format using the extracted country, not a preselected pattern. Normalize country casing and surrounding whitespace. For postal matching use re.IGNORECASE | re.ASCII and strip surrounding whitespace. Set valid=False for missing, repeated, unsupported or malformed postal/country fields. Set review=True for these cases, missing/repeated/blank names or missing/blank wishes. Passing format checks never confirms delivery.", "inputs": {"text": "My name is Haruto.\nI want a guitar.\nCountry: Japan\nPostal: 100-0001", "postal_rules": {"india": "[1-9][0-9]{5}", "japan": "[0-9]{3}-[0-9]{4}", "usa": "[0-9]{5}(?:-[0-9]{4})?", "canada": "[A-Z][0-9][A-Z] [0-9][A-Z][0-9]", "germany": "[0-9]{5}", "uk": "(?:GIR 0AA|[A-Z]{1,2}[0-9][A-Z0-9]? [0-9][A-Z]{2})", "australia": "[0-9]{4}", "france": "[0-9]{5}", "brazil": "[0-9]{5}-[0-9]{3}", "south korea": "[0-9]{5}"}}, "starter": "# Capstone: write your own program.\n# Inputs: text, postal_rules (dictionary)\n# Outputs: name, wishes, country, postal, valid, review\nimport re\n", "answer": "import re\nname = re.findall(r\"(?:My name is|I'm)[ \\t]+([^.!?\\n]+)\", text, re.I)\nwishes = re.findall(r\"(?:I want|I wish for|Please bring me)[ \\t]+([^.!?\\n]+)\", text, re.I)\ncountry = re.findall(r\"^Country:[ \\t]*([^\\n]*)\", text, re.M)\npostal = re.findall(r\"^Postal:[ \\t]*([^\\n]*)\", text, re.M)\nrule = None\nif len(country) == 1:\n    rule = postal_rules.get(country[0].strip().lower())\nvalid = bool(rule and len(postal) == 1 and re.fullmatch(rule, postal[0].strip(), re.I | re.ASCII))\nreview = True\nif len(name) == 1 and len(country) == 1 and wishes and valid:\n    review = not bool(name[0].strip() and country[0].strip())\n    for wish in wishes:\n        if not wish.strip():\n            review = True\nprint(name, wishes, country, postal, valid, review)", "hints": ["Use ^Country: and ^Postal: with re.MULTILINE. Capture zero or more non-newline characters to retain blank fields.", "Use postal_rules.get(country[0].strip().lower()) only after checking len(country) == 1. Guard against None before re.fullmatch.", "Use re.I | re.ASCII for the simplified postal rules. Require one nonblank name and country, one matching postal field, and nonblank candidate wishes."]});
const sampleOutputs=['True','True',"['7', '8', '0', '3', '3', '1']","['S', 'W', 'A', 'A', 'A'] 1 1","['100-0001', '530-0001'] ['600028', '625001']",'True False',"['a kite', 'a drum']","Dear Santa!!!\n['Guitar', 'Camera', 'Books']","['Haruto'] ['a guitar'] ['Japan'] ['100-0001'] True False"];
