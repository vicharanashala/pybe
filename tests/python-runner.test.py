"""Exercise authored reference code with the same wrapper used by the worker."""
import json
import os
from pathlib import Path
import re
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
scope = {}
exec((ROOT / 'library/learning/python-runtime.py').read_text(encoding='utf-8'), scope)
execute = scope['_pybe_execute']


def run(code, **kwargs):
    return json.loads(execute(json.dumps(dict(code=code, **kwargs))))


class PythonRuntimeTests(unittest.TestCase):
    def test_output_errors_and_namespace_isolation(self):
        self.assertEqual(run('hidden = 42\nprint(hidden)')['output'], '42\n')
        self.assertIn('NameError', run('print(hidden)')['error'])
        self.assertEqual(run('print("works after error")')['output'], 'works after error\n')

    def test_input_fictional_apis_and_inspection(self):
        self.assertEqual(run('print(input("Name: "))', input=['Ada'])['output'], 'Name: Ada\n')
        self.assertIn('EOFError', run('input()')['error'])
        result = run('total = 0\nfor _ in range(4):\n    total += get_coin_inserted()\nprint(total)', inspect=True)
        self.assertEqual(result['output'], '20\n')
        self.assertEqual(result['variables']['total'], '20')
        self.assertTrue(result['trace'])
        self.assertEqual(run('print(ask_for_pin(), correct_pin)')['output'], '9999 1234\n')

    def test_functions_and_comprehensions_share_a_namespace(self):
        result = run('values = [1, 2]\ndef twice():\n    return [x*2 for x in values]\nprint(twice())')
        self.assertIsNone(result['error'])
        self.assertEqual(result['output'], '[2, 4]\n')

    def test_story_fictional_operation_runs_the_authored_exception_code(self):
        registry = json.loads((ROOT / 'shared/lesson-registry.json').read_text())
        definition = registry['collections']['monkey-and-crocodile']
        steps = json.loads((ROOT / definition['output']).read_text(encoding='utf-8'))
        coding = next(step for step in steps if step['type'] == 'coding')
        result = run(coding['completeCode'], fixtures=definition['fixtures'])
        self.assertIsNone(result['error'], result['error'])
        self.assertEqual(result['output'].strip(), coding['expectedOutput'])

    def test_dictionary_editor_runs_the_story_task(self):
        steps = json.loads((ROOT / 'library/lessons/royal-tax-registry.json').read_text(encoding='utf-8'))
        coding = next(step for step in steps if step['type'] == 'coding')
        program = coding['starterCode'] + '\nregistry["Awadh"] = 600\nprint(registry["Bengal"])'
        result = run(program)
        self.assertIsNone(result['error'], result['error'])
        self.assertEqual(result['output'].strip(), coding['validation']['expectedOutput'])

    def test_inspect_false_is_backward_compatible(self):
        result = run('a = [1, 2]\nprint(len(a))', inspect=False)
        self.assertIsNone(result['error'])
        self.assertEqual(result['output'], '2\n')
        self.assertEqual(result['variables'], {'a': '[1, 2]'})
        self.assertEqual(result['trace'], [])
        self.assertFalse(result['truncated'])

        omitted = run('x = 7\nprint(x)')
        self.assertEqual(omitted['trace'], [])
        self.assertFalse(omitted['truncated'])

    def test_rich_trace_schema_events_stack_depth_and_stdout_delta(self):
        code = (
            'def greet(name):\n'
            '    msg = "hi " + name\n'
            '    print(msg)\n'
            '    return msg\n'
            'out = greet("Ada")\n'
            'print(out)\n'
        )
        result = run(code, inspect=True)
        self.assertIsNone(result['error'])
        self.assertFalse(result['truncated'])
        trace = result['trace']
        required_keys = {
            'event', 'line', 'func', 'depth', 'visitCount', 'variables',
            'refs', 'heap', 'changed', 'stdout', 'returnValue', 'exception', 'stack',
        }
        for step in trace:
            self.assertTrue(required_keys.issubset(step.keys()), step.keys())

        events = [step['event'] for step in trace]
        self.assertIn('call', events)
        self.assertIn('line', events)
        self.assertIn('return', events)

        greet_call = next(s for s in trace if s['event'] == 'call' and s['func'] == 'greet')
        self.assertEqual(greet_call['depth'], 1)
        self.assertEqual([f['func'] for f in greet_call['stack']], ['<module>', 'greet'])
        self.assertEqual(greet_call['stack'][0]['line'], 5)
        self.assertEqual(greet_call['changed'], ['name'])

        greet_line4 = next(
            s for s in trace
            if s['event'] == 'line' and s['func'] == 'greet' and s['line'] == 4
        )
        self.assertEqual(greet_line4['stdout'], 'hi Ada\n')

        greet_return = next(s for s in trace if s['event'] == 'return' and s['func'] == 'greet')
        self.assertEqual(greet_return['depth'], 1)
        self.assertEqual(greet_return['returnValue'], "'hi Ada'")
        self.assertEqual(greet_return['stdout'], '')
        self.assertIsNone(greet_return['exception'])

        module_return = trace[-1]
        self.assertEqual(module_return['event'], 'return')
        self.assertEqual(module_return['func'], '<module>')
        self.assertEqual(module_return['depth'], 0)
        self.assertEqual(''.join(s['stdout'] for s in trace), result['output'])

    def test_heap_refs_mutable_only_aliasing_rebind_and_cycles(self):
        code = (
            'from collections import deque\n'
            'class Box:\n'
            '    def __init__(self, items):\n'
            '        self.items = items\n'
            'n = None\n'
            'b = True\n'
            'i = 5\n'
            'f = 2.5\n'
            'c = 1 + 2j\n'
            's = "hi"\n'
            'by = b"ok"\n'
            't = (1, 2)\n'
            'fs = frozenset({1})\n'
            'r = range(3)\n'
            'sl = slice(1, 2)\n'
            'xs = [1, 2]\n'
            'alias = xs\n'
            'alias.append(3)\n'
            'rebound = [1]\n'
            'rebound = [1]\n'
            'd = {"k": xs}\n'
            'st = {1, 2}\n'
            'ba = bytearray(b"ab")\n'
            'dq = deque([xs])\n'
            'box = Box(xs)\n'
            'outer1 = [xs]\n'
            'outer2 = outer1.copy()\n'
            'cyc = []\n'
            'cyc.append(cyc)\n'
            'done = 1\n'
        )
        result = run(code, inspect=True)
        self.assertIsNone(result['error'], result['error'])
        trace = result['trace']
        final_step = trace[-1]
        for imm in ('n', 'b', 'i', 'f', 'c', 's', 'by', 't', 'fs', 'r', 'sl', 'done'):
            self.assertIn(imm, final_step['variables'])
            self.assertNotIn(imm, final_step['refs'])
        for mut in ('xs', 'alias', 'rebound', 'd', 'st', 'ba', 'dq', 'box', 'outer1', 'outer2', 'cyc'):
            self.assertIn(mut, final_step['refs'])
            hid = final_step['refs'][mut]
            self.assertIn(hid, final_step['heap'])
            self.assertIn('type', final_step['heap'][hid])
            self.assertIn('repr', final_step['heap'][hid])
            self.assertTrue(hid.startswith('h'))

        # Direct aliasing shares one synthetic ID and highlights both names on mutation.
        self.assertEqual(final_step['refs']['xs'], final_step['refs']['alias'])
        after_append = next(
            s for s in trace
            if s['event'] == 'line' and s['variables'].get('xs') == '[1, 2, 3]'
        )
        self.assertIn('xs', after_append['changed'])
        self.assertIn('alias', after_append['changed'])

        # Rebinding to a new equal-valued list produces a distinct ID and marks changed.
        rebound_steps = [
            s for s in trace
            if s['event'] == 'line' and 'rebound' in s['refs'] and s['line'] in (20, 21)
        ]
        self.assertGreaterEqual(len(rebound_steps), 2)
        self.assertNotEqual(rebound_steps[0]['refs']['rebound'], rebound_steps[1]['refs']['rebound'])
        self.assertIn('rebound', rebound_steps[1]['changed'])

        # Shallow copy creates distinct outer IDs sharing the inner list ID.
        xs_id = final_step['refs']['xs']
        o1_id = final_step['refs']['outer1']
        o2_id = final_step['refs']['outer2']
        self.assertNotEqual(o1_id, o2_id)
        self.assertEqual(final_step['heap'][o1_id]['refs']['0'], xs_id)
        self.assertEqual(final_step['heap'][o2_id]['refs']['0'], xs_id)
        self.assertEqual(final_step['heap'][final_step['refs']['d']]['refs']["'k'"], xs_id)
        self.assertEqual(final_step['heap'][final_step['refs']['dq']]['refs']['0'], xs_id)
        self.assertEqual(final_step['heap'][final_step['refs']['box']]['refs']['items'], xs_id)

        # Self-referential cycle terminates cleanly and points back to itself.
        cyc_id = final_step['refs']['cyc']
        self.assertEqual(final_step['heap'][cyc_id]['refs']['0'], cyc_id)

    def test_exceptions_visit_count_and_changed_frame_isolation(self):
        code = (
            'x = 10\n'
            'def boom():\n'
            '    return 1 / 0\n'
            'try:\n'
            '    boom()\n'
            'except ZeroDivisionError:\n'
            '    caught = True\n'
            'total = 0\n'
            'for n in range(3):\n'
            '    total += n\n'
        )
        result = run(code, inspect=True)
        self.assertIsNone(result['error'], result['error'])
        trace = result['trace']
        exc_steps = [s for s in trace if s['event'] == 'exception']
        self.assertTrue(exc_steps)
        self.assertEqual(exc_steps[0]['exception']['type'], 'ZeroDivisionError')
        self.assertIn('division by zero', exc_steps[0]['exception']['message'])

        # Frame-local changed tracking does not mark untouched module var x after boom() returns.
        after_boom = next(s for s in trace if s['event'] == 'line' and s['line'] == 7)
        self.assertNotIn('x', after_boom['changed'])

        # visitCount increments per execution of the loop body line.
        body_visits = [s['visitCount'] for s in trace if s['event'] == 'line' and s['line'] == 10]
        self.assertEqual(body_visits, [1, 2, 3])

        # Fixture-raised exception is also emitted in trace.
        fixture_res = run(
            'class RiverError(Exception):\n    pass\ntry:\n    cross()\nexcept RiverError:\n    ok = 1\n',
            inspect=True,
            fixtures={'cross': {'raises': 'RiverError', 'message': 'river'}},
        )
        self.assertIsNone(fixture_res['error'], fixture_res['error'])
        self.assertTrue(any(
            s['event'] == 'exception' and s['exception']['type'] == 'RiverError'
            for s in fixture_res['trace']
        ))

    def test_max_steps_default_clamping_and_truncation(self):
        long_loop = 's = 0\nfor i in range(600):\n    s += i\n'
        default_res = run(long_loop, inspect=True)
        self.assertEqual(len(default_res['trace']), 250)
        self.assertTrue(default_res['truncated'])
        self.assertEqual(default_res['variables']['s'], str(sum(range(600))))

        low_zero = run('a = 1\nb = 2\n', inspect=True, maxSteps=0)
        self.assertEqual(len(low_zero['trace']), 1)
        self.assertTrue(low_zero['truncated'])

        low_neg = run('a = 1\nb = 2\n', inspect=True, maxSteps=-5)
        self.assertEqual(len(low_neg['trace']), 1)
        self.assertTrue(low_neg['truncated'])

        bool_fallback = run(long_loop, inspect=True, maxSteps=True)
        self.assertEqual(len(bool_fallback['trace']), 250)
        self.assertTrue(bool_fallback['truncated'])

        invalid_fallback = run(long_loop, inspect=True, maxSteps='not-a-number')
        self.assertEqual(len(invalid_fallback['trace']), 250)
        self.assertTrue(invalid_fallback['truncated'])

        very_long_loop = 's = 0\nfor i in range(1500):\n    s += i\n'
        high_clamped = run(very_long_loop, inspect=True, maxSteps=5000)
        self.assertEqual(len(high_clamped['trace']), 2000)
        self.assertTrue(high_clamped['truncated'])
        self.assertEqual(high_clamped['variables']['s'], str(sum(range(1500))))

        short = run('a = 1\n', inspect=True, maxSteps=20)
        self.assertFalse(short['truncated'])

    def test_unreprable_object_does_not_crash_tracing(self):
        code = (
            'class Broken:\n'
            '    def __repr__(self):\n'
            '        raise RuntimeError("boom")\n'
            'obj = Broken()\n'
            'print("still ran")\n'
        )
        result = run(code, inspect=True)
        self.assertIsNone(result['error'], result['error'])
        self.assertEqual(result['output'], 'still ran\n')
        self.assertEqual(result['variables']['obj'], '<unavailable>')
        self.assertIn('obj', result['trace'][-1]['refs'])

    def test_all_authored_reference_programs(self):
        registry = json.loads((ROOT / 'shared/lesson-registry.json').read_text())
        previous = Path.cwd()
        with tempfile.TemporaryDirectory(prefix='pybe-reference-') as work:
            os.chdir(work)
            try:
                for source in registry['collections'].values():
                    if not isinstance(source, str):
                        continue
                    topics = json.loads((ROOT / source).read_text(encoding='utf-8'))
                    for topic in topics:
                        for level in topic['levels']:
                            for case in level['caseStudies']:
                                with self.subTest(topic=topic['topicId'], case=case['id']):
                                    stage = case['stage3']
                                    order = iter(stage.get('correctOrder', [token['value'] for token in stage['tokens'] if token.get('correct')]))
                                    code = re.sub(r'_{2,}', lambda _: next(order), stage['codeTemplate'])
                                    result = run(code)
                                    self.assertIsNone(result['error'], result['error'])
                                    if stage.get('validation', {}).get('type') == 'exact':
                                        self.assertEqual(result['output'].strip(), stage['validation']['expected'].strip())
            finally:
                os.chdir(previous)


if __name__ == '__main__':
    unittest.main()
