/* ==========================================================================
   在庫車両のデータ
   ・車名・年式・走行距離・価格は、現行サイト（2026年12月時点の在庫1ページ目）から転記
   ・写真は仮のイメージ写真（Unsplash）。実際の車両写真ではありません
   ・エンジン・駆動方式・ミッションは車種としての一般的な仕様。個体ごとの確認が必要です
   ・total = 支払総額（税込・万円）、base = 車両本体価格（税込・万円）。null は「ASK（応談）」
   ========================================================================== */

window.ROKKEY = window.ROKKEY || {};

/** Unsplash の写真URLを作る（仮写真用） */
window.ROKKEY.img = function (id, w) {
  return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + (w || 1200) + '&q=78';
};

window.ROKKEY.cars = [
  {
    id: 'porsche-911-gt3-weissach-2026',
    maker: 'PORSCHE', makerJa: 'ポルシェ',
    name: '911 GT3 Weissach Package', nameJa: '911 GT3 ヴァイザッハパッケージ',
    year: 2026, mileage: 300, type: '正規ディーラー車', body: 'クーペ',
    total: null, base: null, status: 'new', arrival: '2026-12-05',
    specs: { engine: '4.0L 水平対向6気筒（自然吸気）', drive: 'RR（後輪駆動）' },
    images: ['photo-1775407495330-fa147be4acaf', 'photo-1775407492017-cb6142214815', 'photo-1778774016711-13be047fc932'],
    comment: 'サーキットで磨かれた自然吸気4.0リッター水平対向6気筒を搭載する、911の中でも特別な存在。軽量化パーツを纏うヴァイザッハパッケージ装着車です。走行距離はわずか300km。'
  },
  {
    id: 'porsche-macan-turbo-2020',
    maker: 'PORSCHE', makerJa: 'ポルシェ',
    name: 'Macan Turbo', nameJa: 'マカン ターボ',
    year: 2020, mileage: 15000, type: '正規ディーラー車', body: 'SUV',
    total: null, base: null, status: null, arrival: '2026-11-28',
    specs: { engine: '2.9L V型6気筒ツインターボ', drive: '4WD', mission: '7速PDK' },
    images: ['photo-1762195340046-415140d8b1b2', 'photo-1766051183544-b810e2aca46d'],
    comment: 'ポルシェらしい俊敏なハンドリングと、日常で使いやすいSUVのパッケージを両立した一台。2.9リッターV6ツインターボが、上質で力強い走りをもたらします。'
  },
  {
    id: 'mercedes-g450d-manufaktur-2024',
    maker: 'MERCEDES-BENZ', makerJa: 'メルセデス・ベンツ',
    name: 'G 450 d manufaktur Program+', nameJa: 'G450d マヌファクトゥーア プログラム＋',
    year: 2024, mileage: 13600, type: '正規ディーラー車', body: 'SUV',
    total: null, base: null, status: null, arrival: '2026-11-20',
    specs: { engine: '3.0L 直列6気筒ディーゼルターボ', drive: '4WD', mission: '9速AT', color: 'ホワイト系' },
    images: ['photo-1775436802973-0e6495c70ac2', 'photo-1648413653877-ade5eefd2f1b', 'photo-1608578702177-1ea59540ac72'],
    comment: '半世紀近く受け継がれる普遍的なスタイルに、最新の快適装備を備えたGクラス。内外装を特別に仕立てる「manufaktur（マヌファクトゥーア）」プログラム＋装着車です。'
  },
  {
    id: 'bmw-m850i-gran-coupe-2024',
    maker: 'BMW', makerJa: 'BMW',
    name: 'M850i xDrive Gran Coupé', nameJa: 'M850i xDrive グランクーペ',
    year: 2024, mileage: 4000, type: '正規ディーラー車', body: '4ドアクーペ',
    total: 1145, base: 1128, status: null, arrival: '2026-11-14',
    specs: { engine: '4.4L V型8気筒ツインターボ', drive: '4WD', mission: '8速AT' },
    images: ['photo-1570356528233-b442cf2de345', 'photo-1599912027667-755b68b4dd3b'],
    comment: '流麗な4ドアクーペのシルエットに、V8ツインターボの余裕ある力を秘めたグランツーリスモ。走行距離は4,000kmです。'
  },
  {
    id: 'bmw-m5-2025',
    maker: 'BMW', makerJa: 'BMW',
    name: 'M5', nameJa: 'M5',
    year: 2025, mileage: 11000, type: '正規ディーラー車', body: 'セダン',
    total: 1435, base: 1418, status: null, arrival: '2026-11-08',
    specs: { engine: '4.4L V型8気筒ツインターボ＋モーター', drive: '4WD', mission: '8速AT', color: 'グレー系' },
    images: ['photo-1603189661342-e45f1374f890', 'photo-1617531653635-4b0e357c091b'],
    comment: 'V8ツインターボに電動モーターを組み合わせた、新世代のハイパフォーマンスセダン。4ドアの実用性と、Mの名にふさわしい圧倒的な加速を兼ね備えています。'
  },
  {
    id: 'bmw-m4-cs-2024',
    maker: 'BMW', makerJa: 'BMW',
    name: 'M4 CS', nameJa: 'M4 CS',
    year: 2024, mileage: 4400, type: '正規ディーラー車', body: 'クーペ',
    total: 1754, base: 1738, status: null, arrival: '2026-10-30',
    specs: { engine: '3.0L 直列6気筒ツインターボ', drive: '4WD', mission: '8速AT' },
    images: ['photo-1787178605268-36282fb87172', 'photo-1617531653332-bd46c24f2068'],
    comment: 'M4をベースに出力向上と軽量化を施した、限られた台数のみが生産される特別なモデル。走りを愛する方にこそお届けしたい一台です。'
  },
  {
    id: 'mercedes-amg-c63s-e-performance-wagon-2024',
    maker: 'MERCEDES-AMG', makerJa: 'メルセデスAMG',
    name: 'C 63 S E PERFORMANCE Station Wagon', nameJa: 'C63 S E パフォーマンス ステーションワゴン',
    year: 2024, mileage: 14200, type: '正規ディーラー車', body: 'ステーションワゴン',
    total: 963, base: 948, status: 'nego', arrival: '2026-10-22',
    specs: { engine: '2.0L 直列4気筒ターボ＋モーター', drive: '4WD', mission: '9速AT' },
    images: ['photo-1757910869244-9f723dc34309', 'photo-1624085568108-36410cfe4d24'],
    comment: 'F1由来の技術を取り入れたプラグインハイブリッドを搭載するAMGのワゴン。荷室の使いやすさと、スーパースポーツに迫る性能を一台で楽しめます。'
  },
  {
    id: 'ferrari-portofino-m-2021',
    maker: 'FERRARI', makerJa: 'フェラーリ',
    name: 'Portofino M', nameJa: 'ポルトフィーノ M',
    year: 2021, mileage: 6700, type: '正規ディーラー車', body: 'オープン',
    total: 2893, base: 2878, status: null, arrival: '2026-10-15',
    specs: { engine: '3.9L V型8気筒ツインターボ', drive: 'FR（後輪駆動）', mission: '8速DCT', color: 'ブルー系' },
    images: ['photo-1543873592-d64f09bb22df', 'photo-1618265397716-9e124a1b75a4'],
    comment: '電動格納式ハードトップを備えた、エレガントな2+2のオープンフェラーリ。日常からロングドライブまで、跳ね馬のある豊かな時間をお楽しみいただけます。'
  },
  {
    id: 'porsche-911-carrera-2020',
    maker: 'PORSCHE', makerJa: 'ポルシェ',
    name: '911 Carrera', nameJa: '911 カレラ',
    year: 2020, mileage: 16200, type: '正規ディーラー車', body: 'クーペ',
    total: 1520, base: 1498, status: null, arrival: '2026-10-02',
    specs: { engine: '3.0L 水平対向6気筒ツインターボ', drive: 'RR（後輪駆動）', mission: '8速PDK' },
    images: ['photo-1614162692292-7ac56d7f7f1e', 'photo-1691795680273-cb411e618dbd'],
    comment: '992型911の基本となるカレラ。普遍のスタイルと最新の快適性を兼ね備え、毎日でも乗りたくなる完成度の高さが魅力です。'
  },
  {
    id: 'bmw-x3m-competition-2020',
    maker: 'BMW', makerJa: 'BMW',
    name: 'X3 M Competition', nameJa: 'X3 M コンペティション',
    year: 2020, mileage: 13300, type: '正規ディーラー車', body: 'SUV',
    total: 628, base: 618, status: null, arrival: '2026-09-20',
    specs: { engine: '3.0L 直列6気筒ツインターボ', drive: '4WD', mission: '8速AT' },
    images: ['photo-1558486799-ebad18202175', 'photo-1599912027667-755b68b4dd3b'],
    comment: 'ミドルサイズSUVに、M専用の直列6気筒ツインターボを搭載したモデル。日常の使い勝手と、スポーツカーさながらの走りを両立しています。'
  },
  {
    id: 'bentley-bentayga-speed-2022',
    maker: 'BENTLEY', makerJa: 'ベントレー',
    name: 'Bentayga Speed', nameJa: 'ベンテイガ スピード',
    year: 2022, mileage: 19700, type: '正規ディーラー車', body: 'SUV',
    total: null, base: null, status: 'sold', arrival: '2026-09-01',
    specs: { engine: '6.0L W型12気筒ツインターボ', drive: '4WD', mission: '8速AT' },
    images: ['photo-1678478615024-412f8eab44fa', 'photo-1712409311262-6edb6aa22726', 'photo-1712385636108-c228b9312e22'],
    comment: 'W12ツインターボを搭載する、ベンテイガの最上級スポーツモデル。英国の職人技が息づく室内と、圧倒的な動力性能を併せ持つラグジュアリーSUVです。'
  }
];

/* お知らせ（内容はサンプル。実際のお知らせに差し替えてください） */
window.ROKKEY.news = [
  { date: '2026-12-05', cat: '新着車両', title: 'Porsche 911 GT3 ヴァイザッハパッケージが入庫しました' },
  { date: '2026-12-01', cat: 'お知らせ', title: '年末年始の営業日についてのご案内' },
  { date: '2026-11-20', cat: 'ファクトリー', title: '冬の点検・タイヤ交換のご予約を受け付けています' }
];
