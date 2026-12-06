# 定稿內容 → src/data.js
# 用法：python -X utf8 tools/make_data.py research/定稿/定稿.json
# 站別的鏡位、狀態寫在這裡；文字與數字全部來自定稿 JSON。
# 輸出前拿掉所有 src（出處 id）：repo 可能公開，原始碼裡不留內部報告編號。
import io, json, os, sys

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)

# 每站：id、導覽名、層、標題、鏡頭（a＝跟著模型錨點、t＝固定點）、視角、模型狀態、封包鑽多深、標記圈對哪
SKELETON = [
    dict(id='hero', nav='開場', cam=dict(t=[3, 10, 9], az=2.869, pol=1.494, r=26), fov=62, ox=-.16, pk=.15),
    dict(id='people', nav='人與帳號', eye='第 1 層', t='人與帳號', cam=dict(a='laptop', d=[.4, 1.5, 0], az=3.0, pol=1.18, r=8.9), fov=55, st=dict(holo=1), pk=.06),
    dict(id='edge', nav='網路邊界', eye='第 2 層', t='網路邊界', cam=dict(a='fw', d=[0, 0, 4.85], az=1.2, pol=1.43, r=8.4), fov=34, pk=.25),
    dict(id='dc', nav='雲與資料中心', eye='第 3 層', t='雲與資料中心', cam=dict(t=[1, 10, 1], az=.7, pol=1.2, r=24), fov=55, pk=.32, nomark=1),
    dict(id='server', nav='伺服器', eye='第 4 層', t='伺服器與端點', cam=dict(a='board', d=[0, 0, .4], az=.89, pol=.8, r=12.2), fov=42, st=dict(srvOut=1, lidOff=1), pk=.5),
    dict(id='ai', nav='AI 系統', eye='第 5 層', t='AI 系統本身', cam=dict(a='gpuTray', d=[0, -.25, 0], az=.9, pol=1.03, r=13.5), fov=48, st=dict(gpuOut=1), pk=.55),
    dict(id='bmc', nav='韌體與 BMC', eye='第 6 層', t='韌體與管理晶片', gap=1, cam=dict(a='dcscm', az=.9, pol=.815, r=1.75), fov=44, st=dict(srvOut=1, lidOff=1), pk=.85),
    dict(id='rot', nav='信任根', eye='第 7 層', t='晶片信任根', cam=dict(a='bmc', a2='rot', w=.45, d=[0, 0, .05], az=.91, pol=.846, r=.83), mk='rot', fov=42, st=dict(srvOut=1, lidOff=1), pk=1),
    dict(id='puf', nav='晶片指紋', eye='第 7 層', t='晶片天生的指紋', cam=dict(t=[40, .2, 0], az=.9, pol=1.0, r=11.4), mk='puf', fov=40, far=18, st=dict(dieCut=.75), pk=-1, dive=dict(a='rot', k=.12, k2=.08)),
    dict(id='quantum', nav='量子與 AI 破密', eye='第 8 層', t='密碼學本身', gap=1, cam=dict(t=[-37.8, 5.5, 0], az=.94, pol=1.3, r=24.4), fov=48, pk=-1, nomark=1),
    dict(id='pqc', nav='後量子密碼', eye='第 8 層', t='換上後量子密碼', cam=dict(a='lattice', az=.9, pol=1.2, r=14), fov=48, pk=-1),
]
TEXT_KEYS = ('fear', 'def', 'ai', 'k', 'ks', 'tw', 'gl', 'lead')


def strip_src(x):
    if isinstance(x, dict):
        return {k: strip_src(v) for k, v in x.items() if k != 'src'}
    if isinstance(x, list):
        return [strip_src(v) for v in x]
    return x


def js(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':'))


def main(path):
    d = json.load(io.open(path, encoding='utf-8'))
    d = strip_src(d)
    st = []
    for s in SKELETON:
        s = dict(s)
        if s['id'] != 'hero':
            txt = d['stations'][s['id']]
            for k in TEXT_KEYS:
                if txt.get(k):
                    s[k] = txt[k]
        s.setdefault('ox', .16)
        s.setdefault('my', .1 if s['id'] == 'hero' else .17)
        st.append(s)
    codes = {c['c'] for c in d['co']}
    for s in st:
        miss = [c for c in s.get('tw', []) if c not in codes]
        assert not miss, f"{s['id']} 的台股代號不在 co：{miss}"
    out = ['// 由 tools/make_data.py 從定稿 JSON 產生，不要手改；要改字改定稿 JSON 再重跑',
           'const D=' + js({k: d[k] for k in d if k not in ('stations', 'co', 'hero')}) + ';',
           'const HERO=' + js(d['hero']['head']) + ';',
           'const KPI=' + js(d['hero']['kpi']) + ';',
           'const WHY=' + js(d['hero']['why']) + ';',
           'const ST=' + js(st) + ';',
           'const CO=' + js(d['co']) + ';',
           'const RANKSUB=' + js(d.get('ranksub', '')) + ';',
           'const FOOT=' + js(d.get('foot', '本頁整理公開資訊，不構成投資建議。')) + ';',
           'const BLOCKS={};']
    io.open(os.path.join(root, 'src', 'data.js'), 'w', encoding='utf-8', newline='\n').write('\n'.join(out) + '\n')
    print('data.js：站', len(st), '公司', len(d['co']))


if __name__ == '__main__':
    main(sys.argv[1])
