const $=s=>document.querySelector(s), E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), R=String.raw;
const letters=[['India','Ananya','I would like a painting kit and a storybook.','600028'],['Japan','Haruto','Please bring me a guitar.','100-0001'],['Canada','Emma','I wish for ice skates.','K1A 0B1'],['USA','Noah','I want a FOOTBALL.','10001'],['Canada','Lina','I wish for a puzzle.','K1A 0B']];
const letter=i=>{let [c,n,w,p]=letters[i];return `Dear Santa!\nMy name is ${n}.\n${w}\nCountry: ${c}\nPostal: ${p}`};
const rules={India:['[1-9][0-9]{5}','600028'],Japan:['[0-9]{3}-[0-9]{4}','100-0001'],USA:['[0-9]{5}(?:-[0-9]{4})?','10001'],Canada:['[A-Z][0-9][A-Z] [0-9][A-Z][0-9]','K1A 0B1'],Germany:['[0-9]{5}','10115'],UK:['(?:GIR 0AA|[A-Z]{1,2}[0-9][A-Z0-9]? [0-9][A-Z]{2})','SW1A 1AA'],Australia:['[0-9]{4}','2000'],France:['[0-9]{5}','75001'],Brazil:['[0-9]{5}-[0-9]{3}','01001-000'],'South Korea':['[0-9]{5}','04524']};
const wish=R`\b(?:I want|I wish for|I would like|Please bring me|Can I have)\s+([^.!?\n]+)`;
const fields={Name:R`\b(?:My name is|I am|I'm)\s+([^.!?\n]+)`,Wishes:wish,Country:R`(?m)^Country:[ \t]*([^\n]*)`,Postal:R`(?m)^Postal:[ \t]*([^\n]*)`};
const find=R`import re
text = input("Enter text: ")
pattern = input("Enter regex pattern: ")
print(re.findall(pattern, text))`;
const lessons=[
['The Christmas Mail Journey','Pattern recognition','Every letter is different. What do they have in common?','North Pole · international mail terminal','Good morning, helper! Overseas postal services delivered sealed mailbags to our North Pole depot. I will drive our local van to collect them. Open the regional bags and compare the letters inside.','Open the international mailbags','These bags arrived separately from India, Japan, Canada and the USA. Click each bag to inspect one fictional letter.','','','find',[],'A regular expression describes a text pattern. Python’s re module searches text. A match object indicates a match; None means no match.',R`import re
letter = "Dear Santa, I want a guitar."
print(bool(re.search("guitar", letter)))
# True`,R`import re
text = input("Enter text: ")
pattern = input("Enter pattern: ")
print(bool(re.search(pattern, text)))`,'Find the word telescope.','I would love a telescope.','telescope',['telescope']],
['The Overflowing Mailroom','Literal search · IGNORECASE','The same word can look different. Can you find every mention?','Mail arrival · search station','The workshop needs to find letters that mention a gift. Children write the same words with different capital letters. Let’s predict the matches, then check with Python.','Find wish mentions','Search any gift name. Try football with and without ignoring case. A mention is not proof of a wish.','I want a football.\nPlease bring me a Football.\nI wish for a FOOTBALL.\nI would like a violin.\nCan I have a telescope?\nI want a cricket bat.','football','literal',['football','violin','telescope'],'re.search() finds the first match. re.IGNORECASE ignores capitalization; re.escape() treats the user’s word literally.',R`import re
letter = "Please bring me a CAMERA."
print(bool(re.search("camera", letter)))
print(bool(re.search("camera", letter, re.IGNORECASE)))
# False
# True`,R`import re
text = input("Enter text: ")
word = input("Enter search word: ")
print(bool(re.search(re.escape(word), text, re.IGNORECASE)))`,'Find all spellings of violin (case-insensitive).','violin Violin VIOLIN guitar','violin',['violin','Violin','VIOLIN']],
['The Address Detective','Special characters','Discover the characters hiding in an address.','Inspection desk · magnifying scanner','I need to recognize numbers without knowing which ones the children wrote. Help me teach the scanner new symbols.','Character scanner','Choose a symbol, then scan. Edit the address and see which characters match.','24 Baker Street, SW1A 1AA',R`\d`,'find',[R`\d`,R`\w`,R`\s`,'.',R`\D`,R`\W`,R`\S`],R`\d matches digits; \w word characters; \s whitespace; . any character except newline by default. Uppercase variants match the opposite category. A raw string r"..." preserves backslashes.`,R`import re
address = "24 Baker Street"
print(re.findall(r"\d", address))
# ['2', '4']`,find,'Extract each digit.','7 Pine Lane, 80331',R`\d`,['7','8','0','3','3','1']],
['The International Sorting Centre','Character classes','Different countries, different character combinations.','Sorting hall · character conveyor','Some codes use digits and others use letters too. I need a machine that accepts just the characters I ask for.','Sort the characters','Select a character class or build your own. Compare the matching and remaining trays.','K1A 0B1','[A-Z]','sort',['[A-Z]','[a-z]','[0-9]','[A-Za-z0-9]','[^0-9]','[AB]'],'Square brackets match one character from a set. A hyphen creates a range. ^ at the beginning of a class negates it. A postal code alone cannot identify a country.',R`import re
postal = "K1A 0B1"
print(re.findall(r"[A-Z]", postal))
print(re.findall(r"[0-9]", postal))
# ['K', 'A', 'B']
# ['1', '0', '1']`,R`import re
text = input("Enter text: ")
pattern = input("Enter character class: ")
print(re.findall(pattern, text))
print(re.sub(pattern, "", text))`,'Extract uppercase English letters.','SW1A 1AA','[A-Z]',['S','W','A','A','A']],
['The Global Postal Scanner','Quantifiers','One postal rule cannot fit the whole world.','International dispatch · format scanner','Japan has three digits, a dash and four more digits. India has six digits. Let’s teach the scanner how many characters to expect!','Build a postal pattern','Choose a country to view an example, then modify the pattern. Extract matching portions; full validation comes next.','Tokyo, Japan, 100-0001',R`[0-9]{3}-[0-9]{4}`,'find',[R`\d+`,R`\d{3}`,R`\d{3}-\d{4}`,R`\d{2,4}`],'* = zero or more; + = one or more; ? = zero or one; {n} = exactly n; {m,n} = between m and n. These country patterns are simplified format examples.',R`import re
address = "Tokyo, Japan, 100-0001"
print(re.findall(r"\d{3}-\d{4}", address))
# ['100-0001']`,find,'Extract both Japanese-style postal codes.','Tokyo 100-0001; Osaka 530-0001',R`\d{3}-\d{4}`,['100-0001','530-0001']],
['The Incorrect Address Mystery','Full match · anchors','A matching part is not a valid whole.','Inspection gate · postal format','Our old scanner accepted seven digits because it found six digits inside. Let’s inspect the whole envelope field.','Inspect the entire code','Compare search() and fullmatch(). Try correct and incorrect codes. Format matching is not proof of a real address.','6000289','[1-9][0-9]{5}','full',['[1-9][0-9]{5}',R`\d{3}-\d{4}`,'[A-Z][0-9][A-Z] [0-9][A-Z][0-9]'],'search() matches anywhere; fullmatch() requires the whole string. ^ and $ mark boundaries by default ($ can also match before a final newline). Prefer fullmatch() for whole fields.',R`import re
postal = "6000289"
pattern = r"[1-9][0-9]{5}"
print(bool(re.search(pattern, postal)))
print(bool(re.fullmatch(pattern, postal)))
# True
# False`,R`import re
text = input("Enter text: ")
pattern = input("Enter pattern: ")
print("Partial:", bool(re.search(pattern, text)))
print("Whole:", bool(re.fullmatch(pattern, text)))`,'Accept six digits with a nonzero first digit. Reject seven digits and leading zero.','600028','[1-9][0-9]{5}',[]],
['The Christmas Wish Extractor','Alternation · capture groups','Unlimited gifts. No gift codes.','Workshop · wish-slip machine','The elves need actual wishes, not just words mentioned in letters. Children ask in many ways! Let’s capture text after familiar wish phrases.','Extract wish phrases','Edit the letter to request any gift. Add phrase alternatives. Unrecognized or ambiguous wishes require review.','Dear Santa!\nI want a piano.\nI wish for a camera.\nPlease bring me a storybook.\nIt would be lovely to own a telescope.',wish,'find',[R`I want\s+([^.!?\n]+)`,wish],R`| means OR. ( ) captures; (?: ) groups without capturing. \b is a word boundary; [^.!?\n]+ stops at punctuation or newline. Regex matches patterns, not meaning or intent.`,R`import re
letter = "I want a piano. I wish for a camera."
pattern = r"(?:I want|I wish for)\s+([^.!?\n]+)"
print(re.findall(pattern, letter))
# ['a piano', 'a camera']`,find,'Capture just the wishes after I want or I wish for.','I want a kite. I wish for a drum.',R`(?:I want|I wish for)\s+([^.!?\n]+)`,['a kite','a drum']],
['The Letter Repair Workshop','Substitution · splitting','Keep the original; prepare a tidy copy.','Archive room · paper cleaning machine','Some letters have extra spaces and lots of punctuation. We’ll keep the original safely and make a clean processing copy.','Clean and split text','Switch between replace and split. Edit text, pattern and replacement. Not every comma or “and” separates gifts.','Dear    Santa!!!   I want a guitar.',R` {2,}`,'sub',[R` {2,}`,R`!+`,R`[,;]\s*`],'re.sub(pattern, replacement, text) replaces matches; re.split(pattern, text) divides at matches. Python strings are immutable, so the original can be preserved.',R`import re
letter = "Dear    Santa!!!"
print(re.sub(r" +", " ", letter))
print(re.split(r"[,;]\s*", "Guitar, Camera; Books"))
# Dear Santa!!!
# ['Guitar', 'Camera', 'Books']`,R`import re
text = input("Enter text: ")
pattern = input("Enter pattern: ")
replacement = input("Enter replacement: ")
print(re.sub(pattern, replacement, text))
print(re.split(pattern, text))`,'Match each run of two or more exclamation marks.','Hello!!! Santa!! Wow!','!{2,}',['!!!','!!']],
['The Final Christmas Dispatch','Integrated regex challenge','The last mailbag has arrived!','Christmas Eve · sleigh loading dock','The sleigh is ready! Extract names, wishes, countries and postal codes. Check formats and send uncertain details for human review. Every wish deserves care.','Process the final mailbag','Choose a letter or paste a fictional one. Edit extraction rules. All records need human confirmation before delivery.',letter(1),'','dispatch',[],'A reusable function takes text and a dictionary of patterns. Extract fields, check missing values and use country-specific rules for postal format validation.',R`import re
letter = "My name is Haruto. I want a guitar."
name = re.findall(r"My name is ([^.]+)", letter)
wishes = re.findall(r"I want ([^.]+)", letter)
print(name, wishes)
# ['Haruto'] ['a guitar']`,R`import re

def process_letter(text, patterns):
    return {field: re.findall(pattern, text, re.I)
            for field, pattern in patterns.items()}

def validate_postal(postal, country, rules):
    rule = rules.get(country.strip().lower())
    return bool(rule and re.fullmatch(rule, postal.strip(), re.I | re.ASCII))

# Supply letter, patterns, and country rules.
# Review missing fields and ambiguous wishes manually.`,'Capture just the name after My name is or I am.','I am Noor. My name is Lina.',R`(?:My name is|I am)\s+([^.!?\n]+)`,['Noor','Lina']]
].map(x=>Object.fromEntries(['title','concept','sub','scene','story','activity','instruction','text','pattern','op','presets','learn','example','general','challenge','ctext','cp','expected'].map((k,i)=>[k,x[i]])));
