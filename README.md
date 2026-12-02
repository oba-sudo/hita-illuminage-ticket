# hita-illuminage-ticket
webチケット

## 宿泊者限定チケット（stay.html）
- QRカードのURL: `https://yutai-ticket.hita-hikarinomachidukuri.com/stay.html?c=P-0001&f=施設名`
  - `c` = カード番号（P-=宿泊パック用 / S-=販売用）、`f` = 施設名（画面に表示・記録に使う）
- 1台のスマホで複数カードを読み取ると、同じ画面に追加される。入場人数を選んで「使用する」
- 4言語（ja / en / zh-Hant / ko）。スマホの言語設定で自動切替、不明なら英語
- 使用記録: `apps-script/stay-log.gs` をスプレッドシートに設定し、URLを `stay.html` の `STAY_API` に貼る
  - `STAY_API` が空のときは試用モード（この端末内だけで動く）。本番では必ず設定する
