"""Restricted educational Python expression interpreter; no arbitrary exec/import/IO."""
import ast, re
from postal_rules import POSTAL_RULES

class LabError(Exception): pass

def execute(code, inputs):
    if len(code)>6000: raise LabError('Keep your solution under 6000 characters.')
    tree=ast.parse(code); env=dict(inputs); output=[]; steps=0
    if len(list(ast.walk(tree)))>800: raise LabError('Try a shorter solution.')
    def tick():
        nonlocal steps
        steps+=1
        if steps>5000: raise LabError('Too many operations. Try a shorter solution.')
    def ev(n):
        tick()
        if isinstance(n,ast.Constant): return n.value
        if isinstance(n,ast.Name):
            if n.id in env: return env[n.id]
            if n.id=='____': raise LabError('Replace ____ with your own Python code.')
            raise LabError(f'Name {n.id!r} is not defined yet.')
        if isinstance(n,(ast.List,ast.Tuple)):
            v=[ev(x) for x in n.elts]; return tuple(v) if isinstance(n,ast.Tuple) else v
        if isinstance(n,ast.Dict): return {ev(k):ev(v) for k,v in zip(n.keys,n.values)}
        if isinstance(n,ast.Subscript): return ev(n.value)[ev(n.slice)]
        if isinstance(n,ast.IfExp): return ev(n.body) if ev(n.test) else ev(n.orelse)
        if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.Not): return not ev(n.operand)
        if isinstance(n,ast.BoolOp):
            val=None
            for a in n.values:
                val=ev(a)
                if isinstance(n.op,ast.And) and not val or isinstance(n.op,ast.Or) and val: break
            return val
        if isinstance(n,ast.Compare) and len(n.ops)==1:
            a,b=ev(n.left),ev(n.comparators[0]); op=n.ops[0]
            if isinstance(op,ast.Eq): return a==b
            if isinstance(op,ast.NotEq): return a!=b
            if isinstance(op,ast.Is): return a is b
            if isinstance(op,ast.IsNot): return a is not b
            if isinstance(op,ast.In): return a in b
            if isinstance(op,ast.NotIn): return a not in b
        if isinstance(n,ast.BinOp):
            a,b=ev(n.left),ev(n.right)
            if isinstance(n.op,ast.Add) and isinstance(a,(str,list,tuple,int)) and type(a)==type(b):
                v=a+b
                if isinstance(v,(str,list,tuple)) and len(v)>10000: raise LabError('Value too large.')
                return v
            if isinstance(n.op,ast.BitOr) and isinstance(a,(int,re.RegexFlag)) and isinstance(b,(int,re.RegexFlag)): return a|b
        if isinstance(n,ast.Attribute) and isinstance(n.value,ast.Name) and n.value.id=='re' and n.attr in ('I','IGNORECASE','M','MULTILINE','S','DOTALL','ASCII','A'): return getattr(re,n.attr)
        if isinstance(n,ast.Call):
            args=[ev(a) for a in n.args]; kwargs={k.arg:ev(k.value) for k in n.keywords if k.arg}
            if isinstance(n.func,ast.Name):
                name=n.func.id
                if name=='print':
                    output.append(' '.join(str(a) for a in args)); return None
                if name in ('bool','len','str','list','tuple','sorted','any','all'): return {'bool':bool,'len':len,'str':str,'list':list,'tuple':tuple,'sorted':sorted,'any':any,'all':all}[name](*args,**kwargs)
            if isinstance(n.func,ast.Attribute):
                name=n.func.attr
                if isinstance(n.func.value,ast.Name) and n.func.value.id=='re' and name in ('search','fullmatch','match','findall','sub','split','escape','compile','finditer'):
                    v=getattr(re,name)(*args,**kwargs)
                    return list(v) if name=='finditer' else v
                obj=ev(n.func.value)
                allowed={str:('strip','lower','upper','casefold','split','join','replace'),list:('append','extend'),dict:('get','items','keys','values'),re.Match:('group','groups','start','end','span'),re.Pattern:('search','fullmatch','match','findall','sub','split')}
                if name in allowed.get(type(obj),()): return getattr(obj,name)(*args,**kwargs)
        raise LabError('This workshop supports basic Python, assignments, if/for, print and common re operations. Try a simpler expression.')
    def assign(t,v):
        if isinstance(t,ast.Name) and not t.id.startswith('__') and t.id!='re': env[t.id]=v
        elif isinstance(t,(ast.Tuple,ast.List)) and len(t.elts)==len(v):
            for a,b in zip(t.elts,v): assign(a,b)
        else: raise LabError('Use a simple variable name for your result.')
    def block(nodes):
        for n in nodes:
            tick()
            if isinstance(n,ast.Import) and len(n.names)==1 and n.names[0].name=='re' and not n.names[0].asname: continue
            if isinstance(n,ast.Assign):
                v=ev(n.value)
                for t in n.targets: assign(t,v)
            elif isinstance(n,ast.Expr): ev(n.value)
            elif isinstance(n,ast.If): block(n.body if ev(n.test) else n.orelse)
            elif isinstance(n,ast.For):
                for v in ev(n.iter):
                    tick(); assign(n.target,v); block(n.body)
            elif isinstance(n,ast.Pass): pass
            else: raise LabError('Use basic Python statements in this workshop. Only import re is supported.')
    block(tree.body)
    return env,'\n'.join(output)[:4000]

# Inputs are injected for each run; expected values computed with reference regex logic.
def cases(ch):
    if ch==0: return [({'text':'I would love a telescope.','pattern':'telescope'},{'found':True}),({'text':'A book, please.','pattern':'violin'},{'found':False}),({'text':'A camera, please.','pattern':'camera'},{'found':True}),({'text':'Library shelf B17','pattern':r'B[0-9]+'},{'found':True}),({'text':'Library shelf A17','pattern':r'B[0-9]+'},{'found':False})]
    if ch==1: return [({'text':'Please bring me a CAMERA.','word':'camera'},{'found':True}),({'text':'A C++ book, please.','word':'c++'},{'found':True}),({'text':'I want a guitar.','word':'drum'},{'found':False})]
    if ch==2: return [({'text':s},{'digits':re.findall(r'\d',s)}) for s in ['7 Pine Lane, 80331','Flat 42, Oak Road','Snowy Cottage','Unit ٣, level ２','0']]
    if ch==3: return [({'text':s},{'letters':re.findall(r'[A-Z]',s),'remaining':re.sub(r'[A-Z]','',s)}) for s in ['SW1A 1AA','K1A 0B1','123-xYz','abc 123','ÅZä B','']]
    if ch==4:
        samples=[('Tokyo 100-0001; Osaka 530-0001','Chennai 600028; Madurai 625001'),('Kyoto 600-8001; 1234-5678','Delhi 110001; 012345'),('No code here; 12-345','Invalid 1234567; 12345')]
        return [({'japan_text':j,'india_text':i},{'japan_codes':re.findall(r'\b[0-9]{3}-[0-9]{4}\b',j),'india_codes':re.findall(r'\b[1-9][0-9]{5}\b',i)}) for j,i in samples]
    if ch==5: return [({'postal':p,'pattern':r},{'partial':bool(re.search(r,p)),'valid':bool(re.fullmatch(r,p))}) for p,r in [('6000289',r'[1-9][0-9]{5}'),('100-0001',r'[0-9]{3}-[0-9]{4}'),('K1A 0B',r'[A-Z][0-9][A-Z] [0-9][A-Z][0-9]'),('625001',r'[1-9][0-9]{5}'),('600028\n',r'[1-9][0-9]{5}'),('012345',r'[1-9][0-9]{5}'),('',r'[0-9]{5}')]]
    if ch==6: return [({'text':s},{'wishes':re.findall(r'\b(?:I want|I wish for|Please bring me)\s+([^.!?\n]+)',s,re.I)}) for s in ['I want a kite. I wish for a drum.','Please bring me a telescope. I WANT a microscope!','Happy Christmas!','I want a ukulele! Please bring me a science kit?','I want nothing.']]
    if ch==7: return [({'text':s,'list_text':l},{'cleaned':re.sub(r' {2,}',' ',s),'items':re.split(r'[,;]\s*',l)}) for s,l in [('Dear    Santa!!!','Guitar, Camera; Books'),('Hello   Santa','Paint, Clay'),('No extra spaces','Puzzle;    Skates; Violin'),('A\n  B','One item'),('','')]]
    if ch==8:
        # All fields are extracted first; learners select the format from a reusable rule table.
        # The canonical assessment intentionally uses line-labeled fictional records.
        data=[
            ('Haruto','I want a guitar.','Japan','100-0001'),
            ('Meera','Please bring me a microscope.\nI wish for a book.','India','625001'),
            ('Emma','I want a puzzle.','Canada','K1A 0B'),
            ('Lina','I wish for a telescope.','USA',None),
            (None,'Happy Christmas!','Japan','100-0001'),
            ('Noor.\nMy name is Ava','I want a kite.','Japan','100-0001'),
            ('Noor','I want a kite.','Japan','100-0001\nPostal: 100-0002'),
            ('   ','I want a kite.','Japan','100-0001'),
            ('Noor','I want   .','Japan','100-0001'),
            ('Noor','I want a kite.','Unknown','100-0001'),
            ('Noor','I want a kite.','India','100-0001'),
            ('Noor','I want a kite.','  japan  ','100-0001'),
            ('Noor','I want a kite.','Canada','k1a 0b1'),
            ('Noor','I want a kite.','Canada','K1A 0B1'),
            ('Noor','I want a kite.','Japan\nCountry: India','100-0001'),
            ('Noor','I want a kite.','','100-0001'),
            ('Noor','I want a kite.','Japan',''),
            ('Noor','I want a kite.','Japan','100-0001\nPostal:'),
            ('Noor','I want a kite.','Brazil','01001-000'),
        ]
        out=[]
        for n,w,c,p in data:
            text='\n'.join(([f'My name is {n}.'] if n is not None else [])+[w,f'Country: {c}']+([f'Postal: {p}'] if p is not None else []))
            name=re.findall(r"(?:My name is|I'm)[ \t]+([^.!?\n]+)",text,re.I)
            wishes=re.findall(r'(?:I want|I wish for|Please bring me)[ \t]+([^.!?\n]+)',text,re.I)
            country=re.findall(r'^Country:[ \t]*([^\n]*)',text,re.M)
            postal=re.findall(r'^Postal:[ \t]*([^\n]*)',text,re.M)
            rule=POSTAL_RULES.get(country[0].strip().lower()) if len(country)==1 else None
            valid=bool(rule and len(postal)==1 and re.fullmatch(rule,postal[0].strip(),re.I|re.ASCII))
            review=not bool(len(name)==1 and name[0].strip() and wishes and all(w.strip() for w in wishes) and len(country)==1 and country[0].strip() and valid)
            out.append(({'text':text,'postal_rules':dict(POSTAL_RULES)},{'name':name,'wishes':wishes,'country':country,'postal':postal,'valid':valid,'review':review}))
        return out
    raise LabError('Unknown chapter.')

def run(data, executor=execute):
    ch=int(data.get('chapter',0)); code=str(data.get('code','')); checks=[]; values={}; stdout=''
    for i,(inputs,expected) in enumerate(cases(ch)):
        try: env,printed=executor(code,inputs)
        except (LabError,SyntaxError,ValueError,TypeError,IndexError,KeyError,AttributeError,re.error) as e:
            return {'error':f'{type(e).__name__}: {e}','checks':checks,'stdout':stdout,'values':values,'passed':False}
        if i==0:
            stdout=printed; values={k:env.get(k,'(not assigned)') for k in expected}
        for k,v in expected.items():
            a=env.get(k); ok=type(a)==type(v) and a==v
            checks.append({'ok':ok, 'field':k, 'case':i+1, **({'expected':v,'actual':a} if i==0 else {}), 'message':f'{k}: '+('matches expected output.' if ok else 'check your result variable and pattern.') if i==0 else f'New letter {i}: {k} '+('works.' if ok else 'needs another look.')})
    return {'checks':checks,'values':values,'stdout':stdout,'passed':all(c['ok'] for c in checks)}
