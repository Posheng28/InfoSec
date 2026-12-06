# 個股深挖：research/deep/<代號>/deep.json → src/deep.js，截圖複製到 assets/deep/<代號>/
# 只收 research/deep/上線.txt 列出的代號（查核過才列），順序照檔案
# 網頁不給目標價、不給投資建議（阿ㄚ 2026-12-06）：model 的 tp／upside／alt／pe 一律不輸出，
# 含判斷的句子照 research/deep/頁面改寫.json 改寫或拿掉；研究原檔不動
# 用法：python -X utf8 tools/make_deep.py
import copy, io, json, os, re, shutil

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
deep = os.path.join(root, 'research', 'deep')
lst = os.path.join(deep, '上線.txt')
codes = [l.split('#')[0].strip() for l in io.open(lst, encoding='utf-8')] if os.path.exists(lst) else []
codes = [c for c in codes if c]
ovp = os.path.join(deep, '頁面改寫.json')
OV = json.load(io.open(ovp, encoding='utf-8')) if os.path.exists(ovp) else {}
NO_ADVICE = re.compile(r'目標價|倍數|本益比')
out = []


# 頁面上的出處只留文件名與頁碼：括號裡的檔名、網址拿掉（原始紀錄留在 deep.json 與 notes.txt）
def tidy(t):
    t = re.sub(r'[（(][^（）()]*(?:\.pdf|\.html|doc\.twse|https?://|M00\d)[^（）()]*[）)]', '', t)
    return re.sub(r'\s{2,}', ' ', t).strip()


# 路徑寫法：why_now、risks[3]、catalysts[0].watch；值是 None 就整條拿掉
def apply(d, path, val):
    keys = re.findall(r'[^.\[\]]+|\[\d+\]', path)
    cur = d
    for k in keys[:-1]:
        cur = cur[int(k[1:-1])] if k.startswith('[') else cur[k]
    last = keys[-1]
    if last.startswith('['):
        i = int(last[1:-1])
        assert i < len(cur), path
        cur[i] = val
    else:
        assert last in cur, path
        cur[last] = val


for c in codes:
    d = copy.deepcopy(json.load(io.open(os.path.join(deep, c, 'deep.json'), encoding='utf-8')))
    ov = OV.get(c, {})
    for path, val in ov.items():
        if path != 'drop_ev':
            apply(d, path, val)
    drop = set(ov.get('drop_ev', []))
    dst = os.path.join(root, 'assets', 'deep', c)
    if os.path.isdir(dst):
        shutil.rmtree(dst)  # 只放 make_deep 複製的圖，每次重建
    os.makedirs(dst, exist_ok=True)
    ev = []
    for e in d.get('evidence', []):
        if e['id'] in drop:
            continue
        src_img = os.path.join(deep, c, e['img'])
        assert os.path.exists(src_img), f'{c} 缺截圖 {e["img"]}'
        name = e['id'] + os.path.splitext(e['img'])[1].lower()  # 檔名只用證據編號，中文和 % 放進網址會壞
        shutil.copy2(src_img, os.path.join(dst, name))
        ev.append(dict(id=e['id'], img=f'assets/deep/{c}/{name}', cap=e['cap'], frm=tidy(e.get('src', '')), date=e.get('date', '')))
    m = d.get('model', {})
    m = {k: v for k, v in m.items() if k not in ('tp', 'upside', 'alt', 'pe')}
    m['assume'] = [dict(k=a['k'], v=a['v'], by=a.get('src', '')) for a in m.get('assume', [])]
    m['sens'] = [s for s in m.get('sens', []) if not NO_ADVICE.search(s['k'] + s['eps'])]
    strip = lambda L: [x for x in L if x is not None]
    page = dict(code=d['code'], name=d['name'], market=d.get('market', ''), close=d.get('close', {}), mcap=d.get('mcap', ''),
                thesis=d['thesis'], known=strip(d.get('known', [])), puzzle=strip(d.get('puzzle', [])), evidence=ev,
                why_now=d.get('why_now', ''), catalysts=[{k: v for k, v in x.items() if k != 'src'} for x in strip(d.get('catalysts', []))],
                model=m, risks=strip(d.get('risks', [])), unknown=strip(d.get('unknown', [])))
    txt = json.dumps(page, ensure_ascii=False)
    assert '目標價' not in txt, f'{c} 頁面還有「目標價」'
    out.append(page)
io.open(os.path.join(root, 'src', 'deep.js'), 'w', encoding='utf-8', newline='\n').write(
    '// 由 tools/make_deep.py 產生，不要手改\nconst DEEP=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('deep.js：', len(out), '檔', [o['code'] for o in out])
