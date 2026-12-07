# 個股細節卡：research/viz/G*/cv.json → src/co_viz.js（const CV）
# 用法：python -X utf8 tools/make_cv.py
# 會順便擋頁面規則：券商與研究機構名、目標價、本益比、股價判斷；chips 字數、每欄區塊數
import glob, io, json, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fin = json.load(io.open(os.path.join(root, 'research', '定稿', '定稿.json'), encoding='utf-8'))
main = {c['c']: c['n'] for c in fin['co'] if not c.get('weak')}

BAN = re.compile(r'目標價|本益比|股價|評等|買進|賣出|券商|投顧|法人報告|研究報告|memo|'
                 r'元大|凱基|富邦投|永豐金證|國泰證|群益|兆豐證|統一證|玉山證|華南永昌|康和|宏遠|'
                 r'摩根|高盛|大和|野村|麥格理|花旗|瑞銀|里昂|匯豐|美銀|小摩|大摩|'
                 r'Morgan|Goldman|Citi|UBS|Nomura|Macquarie|Jefferies|Bernstein|'
                 r'TrendForce|集邦|拓墣|IDC|Gartner|Omdia|Counterpoint|數字不一致|查證', re.I)
KINDS = {'chips', 'list', 'ring', 'stats', 'series', 'road', 'mix', 'tl'}

CV, err, warn = {}, [], []
for f in sorted(glob.glob(os.path.join(root, 'research', 'viz', 'G*', 'cv.json'))):
    g = os.path.basename(os.path.dirname(f))
    for code, v in json.load(io.open(f, encoding='utf-8')).items():
        tag = f'{g} {code}'
        if code in CV:
            err.append(f'{tag} 重複')
        if code not in main:
            err.append(f'{tag} 不在主排行')
        if not v.get('per'):
            err.append(f'{tag} 沒有 per')
        for sec in ('pc', 'q', 'nr'):
            bl = v.get(sec, [])
            if not bl:
                err.append(f'{tag} {sec} 是空的')
            if len(bl) > 6:
                warn.append(f'{tag} {sec} 有 {len(bl)} 個區塊')
            for i, b in enumerate(bl):
                if b.get('k') not in KINDS:
                    err.append(f'{tag} {sec}[{i}] 版型 {b.get("k")} 不支援')
                if b.get('k') == 'chips':
                    for r in b.get('rows', []):
                        for it in r.get('items', []):
                            s = it['v'] if isinstance(it, dict) else it
                            if len(s) > 12:
                                warn.append(f'{tag} chips 超過 12 字：{s}')
                if b.get('k') == 'series':
                    for r in b['rows']:
                        if r.get('k') not in ('實績', '推算', '預估', '目標'):
                            err.append(f'{tag} {b["t"]} {r["label"]} 的 k={r.get("k")}')
        CV[code] = v

# 新聞比對後組長採用的修改（research/viz/新聞補充_採用.json；op＝add 插進時間軸、set 改一句）
def walk(o, path):
    for p in re.findall(r'[^.\[\]]+|\[\d+\]', path)[:-1]:
        o = o[int(p[1:-1])] if p.startswith('[') else o[p]
    last = re.findall(r'[^.\[\]]+|\[\d+\]', path)[-1]
    return o, (int(last[1:-1]) if last.startswith('[') else last)

np_ = os.path.join(root, 'research', 'viz', '新聞補充_採用.json')
for x in (json.load(io.open(np_, encoding='utf-8')) if os.path.exists(np_) else []):
    o, k = walk(CV[x['c']], x['at'])
    if x['op'] == 'add':
        o[k].insert(x.get('pos', len(o[k])), x['row'])
    elif x['op'] == 'set':
        assert o[k] == x['old'], f'{x["c"]} {x["at"]} 原句已變：{o[k]}'
        o[k] = x['v']

# 禁用字最後掃（含新聞補充套用後的句子）
for code, v in CV.items():
    for m in sorted(set(BAN.findall(json.dumps(v, ensure_ascii=False)))):
        err.append(f'{code} 出現「{m}」')

miss = [f'{c} {n}' for c, n in main.items() if c not in CV]
for x in warn:
    print('注意', x)
for x in err:
    print('錯誤', x)
if miss:
    print('主排行還沒有細節卡：', '、'.join(miss))
if err and '--force' not in sys.argv:
    sys.exit('有錯誤，沒有輸出（看完確定要先輸出才加 --force）')
io.open(os.path.join(root, 'src', 'co_viz.js'), 'w', encoding='utf-8', newline='\n').write(
    '// 由 tools/make_cv.py 從 research/viz/G*/cv.json 產生，不要手改；版型說明在 src/viz_card.js\n'
    'const CV=' + json.dumps(CV, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('co_viz.js：', len(CV), '家')
