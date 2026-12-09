# memOrb Obsidian 工作台

從 [memOrb 工作台](memOrb%20Bases/memOrb%20工作台.md) 打開世界地圖。點選插畫卡片即可進入 [總部](memOrb%20Bases/區域/總部.md)、[性格島嶼](memOrb%20Bases/區域/性格島嶼.md)、[Long-Term 書庫](memOrb%20Bases/區域/Long-Term%20書庫.md) 或 [Dump 封存區](memOrb%20Bases/區域/Dump%20封存區.md)。

工作台由 Markdown、Bases 和插畫組成。全幅背景使用 CSS 程式碼片段，MemOrb 主題負責整個 vault 的配色。總部的 Codex 按鈕由 macOS 外掛 memOrb Actions 提供。

## 開啟工作台

1. 使用 Obsidian 1.9 或以上，在「設定 → 核心外掛」啟用 Bases。
2. 將本目錄的 [memOrb Bases](memOrb%20Bases/) 資料夾複製到 vault 根目錄，與 `memorbs/` 並列。
3. 開啟 `memOrb 工作台` 並切換至閱讀檢視。要將場景插畫套為閱讀區的全幅背景，請將 [memorb-world.css](memorb-world.css) 複製到 vault 的 `.obsidian/snippets/`，並在「設定 → 外觀 → CSS 程式碼片段」啟用。

試用時，可先將專案的 `fixtures/memorbs/` 複製到一個空 vault。要讓範例的「島嶼入口」出現資料，可在 `memorbs/Islands/` 下放入一個含 `000-MOC.md` 的島嶼資料夾。

## 套用整個 vault 的主題

將 [MemOrb 主題資料夾](MemOrb/) 複製到 vault 的 `.obsidian/themes/`，然後在「設定 → 外觀 → 主題」選擇 **MemOrb**。深色以靛紫和暖金為主，淺色用淡紫和深墨色維持閱讀對比。主題會套用到側欄、一般筆記、連結與表格。需要切回原主題時，在同一個選單切換即可。

## 啟用總部的 AI 按鈕

1. 在 macOS 安裝並登入 [Codex CLI](https://learn.chatgpt.com/docs/developer-commands)，確認在 Terminal 可以執行 `codex`。
2. 把 [memorb-actions](memorb-actions/) 複製到 vault 的 `.obsidian/plugins/`，然後在 Obsidian 的「社群外掛」啟用 **memOrb Actions**。
3. 開啟 memOrb Actions 的設定。如 Codex 尚未安裝 memOrb 技能，將「memOrb 專案路徑」設為含 `skills/` 的專案絕對路徑。

在總部的閱讀檢視點「一鍵分類 OrbTrack」或「開啟夢工廠」，Terminal 會開一個互動式 Codex session，工作目錄就是當前 vault。OrbTrack 使用 `orbtrack-triage`。夢工廠使用 `dream-studio`，先提案，逐項確認後才更新筆記。Codex 若需要信任此工作目錄，會在 Terminal 顯示提示。沒有啟用外掛時，仍可瀏覽四區與 Bases 表格。

外掛在點按時才啟動 Codex。使用遠端模型時，Codex 可能將處理任務所需的筆記內容傳給你設定的模型服務。帳號需求、資料處理和本機檔案存取見 [外掛說明](memorb-actions/README.md#data-and-local-access)。

## 世界地圖與筆記

| 區域 | 可開啟的筆記與檢視 |
| --- | --- |
| 總部 | 顧問角色、身分、術語與記憶時間軸，以及 OrbTrack 待分流、核心記憶與信念。 |
| 性格島嶼 | 各島嶼的 `000-MOC.md`。點入後可查看目前狀態、目標與延伸筆記。 |
| Long-Term 書庫 | 專案、人物、組織三個索引，含單檔與有附件的同名資料夾主筆記。 |
| Dump 封存區 | `memorbs/Dump/` 中的封存記憶，可依封存日期回查原文。 |

Bases 直接讀取 Markdown 與 YAML 屬性。修改表格屬性會寫回原筆記。要將 OrbTrack 記憶正式歸檔，可使用 `orbtrack-triage`。自訂檢視或 PDF 報告可沿用同一份 Bases 查詢，屬於後續擴充。[Obsidian 的自訂 Bases 檢視 API](https://docs.obsidian.md/plugins/guides/bases-view)

## 插畫

工作台使用 ImageGen 重繪的動畫版。沿用 README 橫幅的虹彩記憶球和紫藍極光，以圓潤比例、柔和光影和原創角色的動作來呈現場景。[README 橫幅](../assets/banner.jpg) · [動畫版極光全景](memOrb%20Bases/場景/動畫版/world-sky.jpg) · [初版極光全景](memOrb%20Bases/場景/world-sky.jpg)

總部的小機器人伸手調整控制台，性格島嶼的小居民在花園和觀星台探索。Long-Term 是燈光溫暖的弧形書庫，Dump 是冷灰藍色的深谷，谷底散落著逐漸黯淡的記憶球。深谷參考了《腦筋急轉彎》的 Memory Dump，memOrb 裡的封存筆記仍可回查。[總部](memOrb%20Bases/場景/動畫版/headquarters.jpg) · [島嶼](memOrb%20Bases/場景/動畫版/islands.jpg) · [書庫](memOrb%20Bases/場景/動畫版/archive.jpg) · [Dump](memOrb%20Bases/場景/動畫版/dump.jpg) · [電影製作筆記](https://cdn.festival-cannes.com/media/uploads/2023/03/38051.pdf#page=17)

## 發佈

維護者可依 [發佈流程](PUBLISHING.md) 準備完整安裝包，以及 Obsidian 社群目錄的外掛和主題項目。
