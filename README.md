# 資安全解：駭客打哪裡、防線在哪裡

一頁式資安產業研究網頁。上半是 3D 捲動場景「跟著攻擊走」：從機房走道、網路邊界、伺服器、AI 系統，一路拉近到管理晶片（BMC）、信任根晶片、晶粒，再到量子電腦與後量子密碼。下半是 AI 駭客、量子與 PQC、工控、供應鏈、全球龍頭與美股重點、台股依資安營收占比排行、接下來看。

## 檔案
- `src/template.html`：版面、樣式、捲動引擎、各章版面程式
- `src/models.js`：3D 模型（three.js 程式建模）
- `src/data.js`：頁面文字與數字（由 `tools/make_data.py` 產生，不要手改）
- `tools/model-viewer.html`：單獨檢查 3D 模型的頁面（`?v=hero|fw|srvOut|gpu|dcscm|chips|die|qc|people`）
- `build.py`：組出 `CYBER.html`、`index.html`（兩份相同）

## 怎麼組
```
python -X utf8 tools/make_data.py <定稿 JSON>
python -X utf8 build.py
```

網址參數：`?s=<站序號>` 定格在某一站（0＝開場…10＝後量子密碼，可帶小數停在兩站之間）、`?skip=1` 只看下半頁、`?open=代號,代號` 展開公司、`?nogl` 模擬沒有 WebGL、`?hide=1` 藏起疊在 3D 上的字。

本頁整理公開資訊，不構成投資建議。
