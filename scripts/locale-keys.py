"""Add, replace or delete keys in src/locales.ts for all three locales at once.

Usage: python3 -I scripts/locale-keys.py changes.json
changes.json: {"set": {"uz": {...}, "en": {...}, "ru": {...}}, "delete": ["key", ...]}
Every key in "set" must be given for all three languages, so locales never drift apart.
"""
import json
import re
import sys
from pathlib import Path

LOCALES = ('uz', 'en', 'ru')
path = Path(__file__).resolve().parent.parent / 'src' / 'locales.ts'
changes = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
text = path.read_text(encoding='utf-8')
sets = changes.get('set', {})
keys = set(sets.get('en', {}))
for lang in LOCALES:
    if set(sets.get(lang, {})) != keys:
        sys.exit(f'{lang}: key set differs from en')


def literal(value: str) -> str:
    return "'" + value.replace('\\', '\\\\').replace("'", "\\'") + "'"


def name(key: str) -> str:
    return key if re.fullmatch(r'[A-Za-z_]\w*', key) else literal(key)


def entry(key: str) -> re.Pattern:
    return re.compile(r"^    " + re.escape(name(key)) + r":\s*'(?:[^'\\]|\\.)*',\n", re.M)


for lang in LOCALES:
    start = text.index(f'\n  {lang}: {{\n')
    end = text.index('\n  },\n', start)
    block = text[start:end + 1]
    for key in changes.get('delete', []):
        block, count = entry(key).subn('', block)
        if count != 1:
            sys.exit(f'{lang}/{key}: expected one entry to delete, found {count}')
    for key, value in sets.get(lang, {}).items():
        line = f'    {name(key)}: {literal(value)},\n'
        block, count = entry(key).subn(lambda _: line, block)
        if count == 0:
            block += line
    text = text[:start] + block + text[end + 1:]
path.write_text(text, encoding='utf-8')
print('locales updated')
