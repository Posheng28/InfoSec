# 組出網頁：src/template.html 加上 src/ 裡的資料檔與模型，輸出 CYBER.html、index.html（兩份內容相同）
# 用法：python -X utf8 build.py
import io, os

here = os.path.dirname(os.path.abspath(__file__))
rd = lambda *p: io.open(os.path.join(here, *p), encoding="utf-8").read()
out = rd("src", "template.html")
# 測引擎時可以用 CYBER_MODELS 指到別的模型檔（相對專案根目錄），預設 src/models.js
models = os.environ.get("CYBER_MODELS", os.path.join("src", "models.js"))
for mark, path in (("/*@DATA@*/", os.path.join("src", "data.js")), ("/*@MODELS@*/", models)):
    assert mark in out, mark
    out = out.replace(mark, rd(path).strip())
# 個股深挖：tools/make_deep.py 產生 src/deep.js，沒有就給空陣列
dp = os.path.join(here, "src", "deep.js")
out = out.replace("/*@DEEP@*/", rd("src", "deep.js").strip() if os.path.exists(dp) else "const DEEP=[];")
# 個股細節卡：資料 src/co_viz.js（CV）、程式 src/viz_card.js、樣式 src/viz_card.css（都照低軌衛星頁）
for mark, name, empty in (("/*@QT@*/", "quantum.js", "const QT={co:[],groups:[],stages:[]};"), ("/*@CV@*/", "co_viz.js", "const CV={};"), ("/*@VZJS@*/", "viz_card.js", ""), ("/*@VZCSS@*/", "viz_card.css", "")):
    fp = os.path.join(here, "src", name)
    out = out.replace(mark, rd("src", name).strip() if os.path.exists(fp) else empty)
for name in ("CYBER.html", "index.html"):
    io.open(os.path.join(here, name), "w", encoding="utf-8", newline="\n").write(out)
print("built", len(out), "chars")
