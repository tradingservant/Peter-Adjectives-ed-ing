# Peter · -ed and -ing adjectives

香港小學高年級英文堂上練習。公開名稱只用 **Peter**。

三關：

1. 認識形容詞（規則、三個例子、完整 -ed / -ing 詞表，不計分）
2. 圈出正確形容詞（A25 Practice A，1a–7b，共 14 題；點選詞語，不用畫圈）
3. 影評填空（Film Club Members’ Corner，第 1–10 空，共 10 題）

14 + 10 = 24 題計分。題目和答案是學校英文（英式拼寫）；做法說明是繁體中文。詞庫 10 個詞，每個只用一次，用過的詞會從詞庫拿走。

範例／教師用答案在提交本關、連續答錯三次，或開啟教師模式之後才顯示。計分只留在這一次開啟的頁面，重新整理後會重設。

## 預定網址

https://tradingservant.github.io/Peter-Adjectives-ed-ing/

GitHub Pages 尚未開啟。要由倉庫主人自行開啟後，上面的網址才會生效。開啟時請選這個倉庫的根目錄。程式使用相對路徑，方便日後放在該網址。這份內容沒有改動 Pages、可見性或其他倉庫設定。

## 本機預覽

在這個資料夾執行：

```bash
python3 -m http.server 4173
```

然後開啟 http://127.0.0.1:4173/

請用網站位址開啟。直接雙擊 `index.html` 時，瀏覽器模組和服務工作線程不會運作。

## 核對 24 題答案

```bash
node check-answers.mjs
```

這會核對圈詞 14 題、填空 10 題，以及第 1–10 空的答案剛好各用詞庫一次。`package.json` 只為了讓這條指令能讀取網頁程式，沒有要安裝的套件。

## 內容說明

教學例子第 2、3 句、影評說明 “Complete their writing”，以及詞庫的 amazed，規格寫明是由被裁切的課文還原。本站採用規格上的寫法。第 4 題的兩個空在頁面上連成一句（Ann is … because her exam results are …），答案仍是 disappointed 和 disappointing。

電影名只以文字顯示。
