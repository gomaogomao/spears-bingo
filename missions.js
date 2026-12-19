/* 開催回ごとの設定。開催回を切り替える時は eventId と boothCode を変更。
   method: qr（会場QR）、check（自己申告）、keyword（文字入力）、quiz（選択式）、vote（選択式投票） */
window.BINGO_CONFIG = {
  eventId: "spears-bingo-test-02",
  demo: true,
  title: "MATCHDAY BINGO",
  description: "オレンジファンゾーンで9つのミッションに挑戦",
  boothName: "ファンクラブブース",
  boothCode: "fc-booth-test-02",
  rewardName: "FC会員限定特典（仮）",
  requiredLines: 1,
  missions: [
    {id:"keyword",label:"キーワード探し",symbol:"⌕",place:"オレンジファンゾーン",method:"keyword",detail:"会場内に隠されたキーワードを見つけて入力しよう。",answer:"オレンジ",demoHint:"オレンジ"},
    {id:"photo",label:"フォトスポット",symbol:"▣",place:"フォトスポット（仮）",method:"qr",stamp:"photo-test-02",detail:"指定のフォトスポットで写真を撮ろう。"},
    {id:"rugby",label:"ラグビー体験",symbol:"◆",place:"体験イベントブース（仮）",method:"qr",stamp:"rugby-test-02",detail:"ラグビー体験に参加しよう。"},
    {id:"partner",label:"パートナーブース",symbol:"⌂",place:"指定パートナーブース（仮）",method:"qr",stamp:"partner-test-02",detail:"指定パートナーブースでイベントを楽しもう。"},
    {id:"vote",label:"ファン投票",symbol:"✓",place:"スマートフォンで参加",method:"vote",detail:"次回の試合で聴きたい音楽のジャンルは？",options:["ロック","EDM","J-POP"]},
    {id:"food",label:"グルメクイズ",symbol:"♨",place:"スタジアムグルメエリア",method:"quiz",detail:"試作クイズ：スピアーズのチームカラーはどれ？",options:["オレンジ","パープル","ピンク"],answer:"オレンジ"},
    {id:"mascot",label:"かくれスッピー",symbol:"☺",place:"会場内（仮）",method:"keyword",detail:"会場に隠れているスッピーを探して、そばにある合言葉を入力しよう。",answer:"スッピー",demoHint:"スッピー"},
    {id:"quiz",label:"チームクイズ",symbol:"?",place:"スマートフォンで参加",method:"quiz",detail:"ラグビーでトライの得点は何点？",options:["3点","5点","7点"],answer:"5点"},
    {id:"goods",label:"グッズのお宝探し",symbol:"★",place:"公式グッズ売場",method:"qr",stamp:"goods-test-02",detail:"グッズ売場内の指定マークを見つけよう。"}
  ]
};
