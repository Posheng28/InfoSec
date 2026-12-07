# 量子表：research/quantum/量子表_定稿.json → src/quantum.js（const QT）
# 用法：python -X utf8 tools/make_quantum.py
import io, json, os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(io.open(os.path.join(root, 'research', 'quantum', '量子表_定稿.json'), encoding='utf-8'))
d.pop('_說明', None)
st = d['stages']
for c in d['co']:
    assert c['stage'] in st, c['n'] + ' 進度不在清單'
    assert c['g'] in [g['g'] for g in d['groups']], c['n'] + ' 分組不在清單'
    for k in list(c):
        if k not in ('c', 'n', 'mk', 'g', 'what', 'q', 'stage'):
            c.pop(k)
io.open(os.path.join(root, 'src', 'quantum.js'), 'w', encoding='utf-8', newline='\n').write(
    '// 由 tools/make_quantum.py 產生，不要手改\nconst QT=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('quantum.js：', len(d['co']), '家', len(d['groups']), '組')
