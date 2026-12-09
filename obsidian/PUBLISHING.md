# 發佈 memOrb 的 Obsidian 套件

| 發佈項目 | 安裝來源 | GitHub Release 資產 |
| --- | --- | --- |
| 完整工作台 | 從 memOrb 的 GitHub Release 下載並依 [安裝說明](README.md) 放入 vault。 | `memorb-obsidian.zip`，包含工作台、主題、外掛、技能和範例筆記。 |
| memOrb Actions | Obsidian 社群外掛。安裝後搭配已初始化的 memOrb vault 與總部頁面。 | `main.js`、`manifest.json` |
| MemOrb | Obsidian 社群主題。提供全 vault 配色，插畫工作台另由完整安裝包提供。 | `theme.css`、`manifest.json` |

## 先發佈完整工作台

在 memOrb 專案要發佈的 commit 執行，完整安裝包會保留原有目錄結構。[memOrb GitHub repo](https://github.com/iamjosuho/memOrb)

```sh
git archive --format=zip --output=memorb-obsidian.zip HEAD \
  LICENSE assets/banner.jpg obsidian fixtures/memorbs skills
```

用空白測試 vault 按照安裝說明走一遍，確認相對路徑、四區入口、附圖和 Bases 查詢可用。macOS 上再驗證總部按鈕在啟用外掛後能開啟正確 vault 的 Codex session。

## 提交外掛與主題

1. 建立兩個對外提供發行資產的 GitHub repo，分別以 [`memorb-actions/`](memorb-actions/) 和 [`MemOrb/`](MemOrb/) 為起點。把各自的 `manifest.json`、`README.md` 和 [MIT 授權檔](../LICENSE) 放在預設分支根目錄。主題 repo 另放入 [預覽圖](MemOrb/screenshot.png)。官方目錄從預設分支根目錄讀取 `manifest.json`。[外掛指南](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin) · [主題指南](https://docs.obsidian.md/Themes/App%20themes/Submit%20your%20theme)
2. 為兩個 repo 各建立 GitHub Release，tag 使用與各自 `manifest.json` 完全相同的版本號。目前皆為 `1.0.0`。將上表列出的檔案各自以獨立附件上傳。[外掛資產規格](https://docs.obsidian.md/Plugins/Releasing/Submit%20your%20plugin#Step%202%20Create%20a%20release) · [主題資產規格](https://docs.obsidian.md/Themes/App%20themes/Submit%20your%20theme#Step%202%20Create%20a%20release)
3. 登入 Obsidian Community 並連結 GitHub。分別選 **New plugin** 和 **New theme**、填入 repo 網址。主題填入根目錄的 `screenshot.png`，再選擇已驗證的深色及淺色模式。送審後依掃描結果修正，通過後即可開放安裝。[目錄提交表單](https://docs.obsidian.md/community-directory/set-up-and-claim) · [審查結果與發行管理](https://docs.obsidian.md/community-directory/manage-entry)

外掛 README 須揭露 macOS 與 Codex CLI 需求、可能的遠端模型資料處理，以及 vault 之外的檔案存取。使用範例資料實點兩個按鈕，確認 Terminal 啟動、目標 vault 和技能可用後再送審。[Obsidian 開發者政策](https://docs.obsidian.md/community-directory/developer-policies) · [外掛提交規則](https://docs.obsidian.md/community-directory/submission-requirements-for-plugins)
