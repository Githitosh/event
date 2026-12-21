/* legal.mjs: the Terms of Use, the Privacy Policy, how the app works and the licences, in Japanese, English and French.

   Shown inside the app (Settings) with no connection, and written out as web pages for Google Play's
   "privacy policy URL" by tools/legal-pages.mjs (store/google-play/*.html): one text, two places.

   A section is { h, p: [paragraph | [list items]] }. Plain text only: it is shown with textContent. */

/* The day the Terms of Use or the Privacy Policy last changed, as the app says them (the app's name in English and
   French, EventX, 2026-12-21; the risks and the French of 2026-12-12 and 12-13 before; 2026-12-02 was said until 2026-12-20). The page says some of their words in its own way,
   later changed (app/web.mjs, WEB_DATED): it moves the day on with `updatedOn`, so that the settings say the day of
   the text they show. test/web.test.mjs holds the day to the text. */
export let UPDATED = '2026-12-21';
export const updatedOn = day => { if (day > UPDATED) UPDATED = day; };
export const CONTACT = 'https://github.com/Githitosh/app_event/issues';
export const HOSTS = ['api.fxtwitter.com', 'api.vxtwitter.com', 'pbs.twimg.com'];

/* The Terms of Use. Their order follows X's own Terms of Service (the owner asked for that as the model,
   2026-12-01; the version read was the one effective 2026-10-09): who may use it, privacy, the content,
   using it, disclaimers and limits of liability, general. The words are the app's own. The risks are
   named one by one, and for every one of them, as for anything else, the developer bears no
   responsibility whatsoever (the owner's wording: AGENTS.md). The owner also asked (2026-12-01) that
   changes, fixes and updates, bugs and behaviour the developer did not intend, and cyberattacks be
   named, and leaks of personal information, and that the user hold the developer responsible for
   nothing to do with the app. */
const terms = {
  ja: {
    title: "利用規約",
    intro: "この利用規約（以下「本規約」）は、アプリ「イベント予定帳」（以下「本アプリ」）の利用条件を定めるものです。本アプリを利用する前に、本規約をよくお読みください。本アプリを利用することで、本規約に同意したものとみなします。同意できない場合は、本アプリを利用しないでください。",
    sections: [
      { h: "1. 本アプリについて", p: [
        "本アプリは、利用者が指定した X（旧 Twitter）のアカウントの公開投稿から、ライブ・舞台・イベントなどの予定（日付・会場・時間など）を端末の中で読み取り、予定帳として表示する個人向けのアプリです。",
        "本アプリは無料で、現状のまま提供されます。会員登録やログインはありません。",
      ] },
      { h: "2. 利用できる方", p: [
        "本アプリは、本規約に同意した方だけが利用できます。お住まいの国や地域の法令で利用が認められない方は、利用できません。",
        "本アプリを利用できるのは、13歳以上の方です。未成年の方は、保護者（法定代理人）の同意を得たうえで利用してください。保護者の方が未成年の方に利用させる場合は、保護者の方が本規約に同意したものとみなします。",
      ] },
      { h: "3. データの保存場所とプライバシー", p: [
        "お気に入りのアカウント、アイコンに選んだ写真、読み取った予定、手で直した内容、自分で追加した予定、メモ、設定は、この端末に保存されます。",
        "本アプリを削除すると、端末の中のデータは消えます。残しておきたい場合は、設定の「バックアップを書き出す」でファイルにして、ご自分で保管してください。バックアップのファイルや、Googleカレンダーなどに追加した予定は、利用者が置いた場所に残り、その管理は利用者ご自身が行います。",
        "情報の扱いについては、プライバシーポリシーもあわせてお読みください。",
      ] },
      { h: "4. 外部サービスの利用", p: [
        "本アプリは、投稿を読むために次の外部サービスへ、端末から直接通信します。",
        [
          "FxTwitter（api.fxtwitter.com）と vxTwitter（api.vxtwitter.com）：指定されたアカウントの公開投稿を読むための、第三者が運営する無料のサービスです。開発者や X Corp. が運営するものではありません。",
          "X の画像配信先（pbs.twimg.com）：投稿に付いている画像の中の文字を、端末の中で読み取るために使います（投稿の画像そのものは表示しません）。また、お気に入りに登録した X のアカウントのアイコン（プロフィール画像）を取得するために使います。取得したアイコンは、小さくしたものがこの端末に保存され、お気に入りのアイコンとして表示されます。",
        ],
        "これらのサービスは、予告なく停止・変更されることがあります。その場合、新しい投稿は読み取れなくなりますが、端末に保存済みの予定は引き続き表示できます。",
        "「Googleカレンダーに追加」、元の投稿、チケットの販売ページなどのリンクは、ブラウザや各社のアプリで開きます。リンク先のサービスには、それぞれの利用規約とプライバシーポリシーが適用されます。",
        "本アプリが読むのは、利用者が名前を指定したアカウントだけです。検索や、検索の予想表示（サジェスト）はありません。外部サービスに負担をかけないよう、読み取りの回数と間隔を抑えています。",
      ] },
      { h: "5. 本アプリに表示される内容", p: [
        "本アプリに表示される予定やメモのもとになる投稿は、それぞれの投稿者が作成したものです。投稿の文章と画像の権利、および内容についての責任は、それぞれの投稿者や権利者にあります。お気に入りのアイコンとして表示される X のアカウントのアイコン（プロフィール画像）も、それぞれのアカウントの持ち主や権利者のものです。",
        "開発者は、投稿の内容を確かめたり、監視したり、管理したりしていません。表示される内容が完全であること、真実であること、正確であること、信頼できることを保証せず、内容を支持・推奨するものでもありません。",
        "本アプリには、不快な内容、有害な内容、不正確な内容、不適切な内容、誤解を招く内容や偽りの告知（なりすましのアカウントによるものを含みます）が表示されることがあります。表示された内容を利用するかどうか、信頼するかどうかは、利用者ご自身の判断と責任で決めてください。",
        "本アプリは、利用者が自分で予定を確かめるために、投稿の文章（予定の「メモ」として）と元の投稿へのリンクを表示します。投稿の画像は表示しません。お気に入りに登録した X のアカウントについては、そのアカウントのアイコン（プロフィール画像）を小さくしたものを、お気に入りのアイコンとして表示します（自分で選んだ写真や色に変えられます）。表示された内容を、権利者の許可なく転載・再配布しないでください。",
        "見たくない予定は「この予定を表示しない」で、見たくないアカウントは「お気に入りから外す」で、表示されなくなります。投稿そのものに問題がある場合は、元の投稿から X に報告してください。本アプリの表示について問題がある場合は、下の連絡先までお知らせください。",
      ] },
      { h: "6. 読み取った情報の正確さ", p: [
        "予定は、投稿の文章や画像から自動で読み取った推定です。日付・時間・会場・料金などに誤りや抜けがありえます。また、投稿のあとで変更・中止になった内容は反映されないことがあります。",
        "お出かけやチケットの購入の前に、必ず元の投稿や主催者の案内でご確認ください。読み違いは、本アプリの中で手で直せます（直した予定には「編集済み」の印が付きます）。",
      ] },
      { h: "7. 本アプリの利用", p: [
        "本アプリは、利用者ご自身が予定を確かめるという個人的な目的で、本規約と法令に従ってお使いください。",
        "本アプリの内容は、予告なく変わることがあります。開発者は、本アプリの全部または一部の提供を、一時的に、または完全にやめることがあります。更新や不具合の修正、問い合わせへの回答を約束するものではありません。",
        "リマインダーの通知は、端末が自分で出すもので、補助的な機能です。端末の設定や状態によっては届かないことがあります。通知だけに頼らず、ご自身で予定をご確認ください。",
      ] },
      { h: "8. 禁止事項", p: [
        "本アプリを使って、次のことをしてはいけません。",
        [
          "法令や、利用する外部サービスの規約に反する使い方",
          "本アプリを改造するなどして、外部サービスに過度な負担をかける使い方",
          "外部サービスや本アプリの、安全のためのしくみや利用の制限を回避する行為",
          "他人の権利を侵害する使い方、特定の人へのつきまといや迷惑行為につながる使い方",
          "表示された内容を、権利者の許可なく転載・再配布・販売する行為",
          "上のような行為を、ほかの人にさせること、手助けすること",
        ],
      ] },
      { h: "9. 想定されるリスク", p: [
        "本アプリの利用には、次のようなリスクがあります。これらを理解し、受け入れたうえでお使いください。",
        [
          "自分で追加・編集した内容の誤り：自分で追加した予定や、手で直した内容、付けた表示名は、利用者が入力したとおりに表示・通知されます。入力の誤りは、本アプリでは確かめません。",
          "アイコンに選んだ写真：お気に入りのアイコンにした写真は、小さくしたものがこの端末に保存され、バックアップのファイルにも入ります。写真に写っている人や、その写真の権利を持つ人との間のことは、写真を選んだ利用者ご自身のことです。",
          "X のアカウントのアイコン：お気に入りに表示される X のアカウントのアイコンは、読み取り先が伝えたアドレスから取得したものです。古いままになること、取得できないこと、思っていたのと違う画像であることがあります。",
          "読み違い・読み落とし：日付、曜日、時間、会場、都道府県、料金、出演者、題名などが誤って読み取られること、読み取られないことがあります。別の日や、同じような名前の別の会場と取り違えることもあります。",
          "予定のまとめ違い：同じ催しと判断した告知は、1件の予定にまとめて表示します。別の催しが1件にまとまること、同じ催しが別々に表示されることがあります。グループを設定したときは、グループのアカウントが告知した予定に、メンバー全員を表示します。その催しに出演しないメンバーも表示されます。グループは、お気に入りに登録したアカウントの名前やプロフィールの文章から自動で設定されることがあり、関係のないアカウントどうしがグループとメンバーとして設定されることがあります（お気に入りの「グループ設定」で直せます）。アカウントを追加する画面では、お気に入りのプロフィールや投稿に出てくるアカウントを、追加の候補として表示します。関係のないアカウントが表示されること、「グループ」「メンバー」と誤って表示されることがあります。",
          "画像の読み取りの誤り：画像の中の文字は端末の中で機械的に読み取るため、文字や数字を取り違えることがあります。投稿の文章に時刻や場所が書かれていないときは、その投稿の画像から読み取った時刻や場所を予定に入れます（「時刻などは画像から」と表示します）。読み違えた時刻や、別の催しの画像の時刻が入ることがあります。",
          "変更のお知らせの反映：変更・延期・中止などを知らせる投稿があると、それが引用している告知の予定（引用がないときは、その投稿に書かれた日の予定）に反映し、「変更あり」「延期」「中止」と表示します。反映されないこと、別の予定に反映されること、内容を読み違えることがあります。中止と表示されても予定は消えません。",
          "何気ない投稿から読み取った予定：イベントの告知ではない投稿でも、時刻と用事（「23:59 夜食」）や、これからすること（「カップ麺食べる」）、食べに来たこと（「麻辣湯食べに来た」）、食べ物や飲み物の名前だけ（「うどん」「マグロ」「のどぐろ、カニ、ブリ」「コーヒー」）、おにぎりの具や選んだ食べ物（「ツナマヨ」「おかか」「みんな、そろそろツナマヨでいくよ」）、地元の名産品（「治部煮」「金沢カレー」）、いま食べていること（「もぐもぐタイム」）、練習やレッスン（「レッスンがんばる」）、朝や夜のあいさつ（「おはよう」「おやすみ」「おはあず」のように「おは」の後に名前を付けたもの）、いましていること（「ねこに進化なう」「渋谷なう」「移動中」「作業中」「ゲームしてる」）、髪型や着ているもの（「ポニーテール」「ボブにしました」「手編みのセーター着てます」「前髪切った」）、眠れないこと（「寝れない」「猫がのってて寝れない」）、お腹がいっぱいなこと（「お腹いっぱい」「満腹」）、お腹がすいたこと（「お腹すいた」「腹減った」）、うっかりしたこと（「傘忘れた」「財布落とした」「寝坊した」）、天気（「小雨降ってる」「晴れ」「雨ふりそう」「夜更けには雨は雪に変わるだろう」）、飲食店の名前（「マック」「スタバ」「ゴーゴーカレー」「8番ラーメン」）、飲食店と食べ物や、続けて食べるもの（「ケンタッキーで鶏肉」「一風堂の赤から」「焼肉の後、ケーキ」）、一緒に食べる人と食べ物や飲食店（「友達と麻辣湯」「友達とスタバ」）、リプ返（「リプ返します」）、何かに出席すること（「G20サミットに出席します」）、配信（「ちょっとだけ配信します」「TikTokはいしんにしまつ」「TikTokライブしてます」）が書かれていると、予定として入れます。顔文字だけの投稿（「(^^)」）も予定として入れます。予定ではない文を予定として読み取ること、別の日の予定として入ること、読み取られないことがあります。時刻が書かれていないときは、投稿された時刻を予定の時刻として付けます（画面の時刻には何も書き添えず、Googleカレンダーやカレンダーのファイルの説明には「推測」と書きます）。推測した時刻は、実際の時刻とは違うことがあります。天気の投稿は書かれた言葉のまま予定にし、時間帯の言葉から時刻を付ける（「夜更け」は23時など）ため、実際の天気や時刻とは違うことがあります。食べ物、名産品、飲食店は手で書いた一覧にある言葉だけを読み取るため、一覧にないものは予定にならず、同じ字の別の意味の言葉（人や会社、物の名前、値段を尋ねる「いくら」など）が予定になることがあります。配信も手で書いた一覧の言葉（「配信」「はいしん」「TikTokライブ」など）だけを読み取るため、一覧にない書き方の配信は予定にならないことがあります。食べ物や飲食店の前の「〇〇と」は一緒に食べる人として題目に入れるため、人ではない言葉が入った予定ができることや、人と食べる予定が読み取られないことがあります。題目には投稿の絵文字や顔文字を3個まで付けるため、予定と関係のない絵文字や顔文字が付くことがあります。「おは」の後に名前を付けたあいさつは、「おは」で始まる別の言葉（「おはし」「おはなし」など）を手で書いた一覧で除いているため、一覧にない言葉があいさつとして予定になることや、名前のあいさつが読み取られないことがあります。眠れない理由（「猫がのってて」「寒くて」）は題目に入れ、その前の場所や時（「太ももの上に」）は除くため、理由でない言葉が題目に入ることや、題目が短くなりすぎることがあります。髪型や着ているものは、手で書いた一覧の言葉だけを読み、「着ました」「前髪切った」のように終わったことでも予定にするため、一覧にない言葉は読み取られず、同じ書き方の別のもの（漫画の「ワンピース」、人の名前の「ボブ」など）や、もう着ていないものが予定になることがあります。「なう」はどの言葉の後でも読み、「〜中」「〜してる」は手で書いた一覧の言葉だけを読むため、「なう」の前の言葉が予定とはいえないことや、一覧にない言葉が読み取られないこと、もう終わったことや続いていないことが予定になることがあります。長い文の予定は、何をするかやどこへ行くかが書かれた最後の区切り（「、」の後）だけを題目にし、出席する予定は出席するものの名前（「G20マイアミ・サミット」）だけを題目にするため、題目から大事な言葉が抜けることがあります。長い投稿は、最初の文が「これより」「これから」「今から」で始まるときだけ、その文から予定を読み取るため、その後に書かれた予定は読み取られません。あいさつの題目には、同じ行の続きの言葉を書かれたとおりに付けるため、予定と関係のない言葉が入ることがあります。芸能人や芸人の名前・コンビ名は、手で書いた一覧にあるものだけを予定にしないため、一覧にない名前が予定として入ることや、一覧の名前と同じ言葉の入った予定が読み取られないことがあります。",
          "予定の終わりの扱い：終了時刻が入っていない予定は、どの予定も、開始から、設定で選んだ長さ（はじめは1時間）で終わったものとして扱います。終了時刻を過ぎた予定は、今日の画面や一覧、検索からは外れ、カレンダーにだけ残ります。実際にはまだ続いている予定（長いライブや舞台など）が、今日の画面から外れることがあります。予定の行や編集画面に出る終了時刻は、投稿から読み取った時刻か、終了時刻がなければその長さで計算した時刻で、実際に終わる時刻とはかぎりません。投稿の終了時刻を読み違えたり、ほかの時刻（受付や特典会など）を終了時刻と読んだりすることがあります。Googleカレンダーやカレンダーファイルに渡す予定の長さも、終了時刻がなければその長さです。",
          "情報が古いこと：投稿のあとの変更・延期・中止・会場の変更・売り切れは、反映されないことがあります。削除された投稿の予定が残ることもあります。",
          "投稿そのものの誤りや偽り：投稿者の書き間違い、なりすましのアカウント、偽りの告知、詐欺につながるリンクが含まれることがあります。本アプリは、投稿が本当かどうかを確かめません。",
          "その結果として起こること：イベントに参加できない、遅れる、別の場所へ行ってしまう、チケット代・交通費・宿泊費・キャンセル料などの出費が生じる、機会を逃す、といったことがありえます。",
          "外部サービスの停止・変更：FxTwitter、vxTwitter、X、画像の配信先は、開発者が運営するものではありません。予告なく止まる、しくみが変わる、誤った答えを返す、利用が制限されることがあり、その場合、読み取りができなくなったり、誤った内容が表示されたりします。",
          "読み取りの方法に関すること：本アプリの読み取りは、X が公式に提供している方法によるものではなく、第三者のサービスを通じたものです。X の利用規約は、X が公開している方法以外での利用を制限しています。そのため、X や第三者のサービスの判断で読み取りが制限・遮断されることや、利用者と X や第三者のサービスとの間で問題が生じることがありえます。",
          "通知：リマインダーの通知が、届かない、遅れる、鳴らない、思っていたのと違う日時に届くことがあります（端末の設定、省電力の機能、再起動、時刻やタイムゾーンの設定、予定の読み違いなどによります）。",
          "データの消失・破損：端末の故障・紛失・初期化、OS やアプリの更新、アプリの削除、保存領域の不足、不具合などにより、端末の中のデータが消えたり、壊れたりすることがあります。バックアップの書き出しや読み込みが失敗することもあります。",
          "他の人に見られること：端末を他の人が使った場合や、バックアップのファイル・カレンダーのファイルを置いた場所、Googleカレンダーの共有の設定によっては、内容を他の人に見られることがあります。",
          "個人情報などの漏えい：端末の紛失・盗難、他の人による操作、不正アクセスやサイバー攻撃、不具合、外部サービス・リンク先・バックアップの置き場所・Googleカレンダーでの扱いなどにより、利用者の個人情報（お気に入りのアカウント、アイコンに選んだ写真、予定、メモに書いた内容、利用のようす、IPアドレスなど通信で伝わる情報を含みます）やその他の情報が、漏れる、流出する、第三者に知られる、悪用される、といったことがありえます。",
          "リンク先でのトラブル：チケットの販売ページ、投稿の中のリンク、Googleカレンダーなどは、それぞれの運営者のものです。リンク先での購入、申し込み、個人情報の入力、そこで生じたトラブルは、利用者とリンク先との間のことです。",
          "通信と端末への負担：読み取りには通信を使うため、通信料がかかることがあります。画像の文字の読み取りは端末の中で行うため、電池の消耗、発熱、動作が遅くなること、保存領域を使うことがあります。",
          "変更・修正・アップデート：本アプリは、予告なく変更・修正・アップデートされることがあります。それによって、動作や表示が変わる、機能がなくなる、設定や保存した内容が変わる・消える、新しい不具合が生じる、前の版に戻せない、といったことがありえます。アップデートが行われないことや、遅れることもあります。",
          "開発者の意図していない不具合や動作：本アプリには、開発者が意図していない不具合、誤った動作、誤った修正、安全上の欠陥が含まれていることがあります。端末や OS の種類・版によっては、動かない、表示が崩れることがあります。",
          "サイバー攻撃など：不正アクセス、改ざん、ウイルスなどの不正なプログラム、通信の盗み見やなりすまし、本アプリを装った偽のアプリや改変された版、外部サービス・配布元・端末・OS への攻撃、安全上の欠陥の悪用などにより、本アプリが正しく動かない、内容が書き換えられる、データが消える・漏れる、端末に被害が及ぶ、といったことがありえます。",
          "提供の終了：本アプリは、予告なく、更新が止まる、配布が終わる、使えなくなることがあります。",
          "第三者とのトラブル：投稿者、主催者、会場、権利者、外部サービスの運営者、その他の人との間で、本アプリの利用に関して問題が生じることがあります。",
          "法令などの変更：法令、外部サービスの規約、アプリストアの方針の変更により、本アプリの全部または一部が使えなくなることがあります。",
        ],
        "上に挙げたものは例であり、リスクはこれらに限りません。これらのどの場合も、また、ここに挙げていないどのような場合も、開発者は一切の責任を負いません。",
      ] },
      { h: "10. 免責事項", p: [
        "本アプリと、本アプリに表示される内容は、「現状のまま」「使えるときに使えるかぎり」で提供されます。本アプリの利用と、表示された内容の利用は、すべて利用者ご自身の判断と責任で行ってください。",
        "開発者は、明示のものも黙示のものも、いかなる保証もしません。たとえば、次のことを保証しません。",
        [
          "本アプリや表示される内容が、正確であること、完全であること、最新であること、信頼できること、安全であること",
          "本アプリが、利用者の目的や期待に合うこと",
          "本アプリが、中断や誤りや不具合なく使えること、使いつづけられること",
          "データが保存されること、消えないこと、壊れないこと",
          "外部サービスが使えること、その答えが正しいこと",
          "本アプリの利用が、第三者の権利や、外部サービスの規約に反しないこと",
        ],
        "開発者は、本アプリに関して、いかなることに対しても、一切の責任を負いません。",
        "次のことから生じた、いかなる損害・損失・不利益・トラブルについても同じです。",
        [
          "本アプリを使ったこと、または使えなかったこと",
          "本アプリに表示された内容（読み違い、誤り、古い情報を含みます）、およびそれを信じて行動したこと",
          "投稿者、外部サービスの運営者、リンク先の運営者、その他の第三者の行為や、その内容",
          "個人情報その他の情報の漏えい・流出、それが第三者に知られること、悪用されること",
          "データの消失・破損、端末やほかのソフトウェアへの影響",
          "通知が届かないこと、遅れること",
          "本アプリの変更、修正、アップデート（行われたこと、行われなかったこと、遅れたことを含みます）、中断、提供の終了",
          "開発者が意図していない不具合、誤った動作、誤った修正",
          "サイバー攻撃、不正アクセス、改ざん、ウイルスなどの不正なプログラム、安全上の欠陥の悪用",
          "「9. 想定されるリスク」に挙げたこと、その他、本アプリに関係するあらゆること",
        ],
        "責任を負わない損害には、直接の損害、間接の損害、付随的な損害、特別な損害、結果として生じた損害、得られたはずの利益や機会を失ったこと、出費、データを失ったこと、精神的な苦痛など、あらゆる種類のものを含みます。",
        "これは、契約にもとづく請求、不法行為（過失を含みます）にもとづく請求、その他どのような理由による請求であっても同じです。損害が生じるおそれを、開発者が知っていた場合や、知らされていた場合であっても同じです。",
        "利用者は、個人情報の漏えいを含め、本アプリに関するあらゆることについて、開発者に対して一切の責任を問わないものとし、損害の賠償その他いかなる請求もしないものとします。",
        "本アプリに不満がある場合に利用者ができることは、本アプリの利用をやめることだけです。",
      ] },
      { h: "11. 利用者の責任", p: [
        "本アプリは、利用者ご自身の判断と責任でお使いください。お出かけ、チケットの購入、申し込みなどの前に、必ず元の投稿や主催者の案内でご確認ください。",
        "本アプリの利用に関して、利用者と第三者（投稿者、主催者、外部サービスの運営者、その他の人）との間で問題が生じた場合は、利用者が自分の責任と費用で解決するものとします。開発者は一切関与せず、一切の責任を負いません。",
        "利用者が本規約や法令に反して本アプリを使ったことにより、開発者に損害や費用が生じた場合、利用者はそれを賠償するものとします。",
      ] },
      { h: "12. 商標など", p: [
        "X、Twitter、Google、Google カレンダー、その他の名称は、それぞれの権利者の商標または登録商標です。本アプリは、X Corp.、Google LLC、FxTwitter、vxTwitter のいずれとも提携しておらず、これらの承認や後援を受けたものではありません。",
      ] },
      { h: "13. 本規約の変更", p: [
        "本規約は、アプリの更新とあわせて変更することがあります。変更後の規約は、本アプリの中に表示します。変更のあとも本アプリを使いつづけた場合、変更後の規約に同意したものとみなします。",
      ] },
      { h: "14. 一般条項", p: [
        "本規約の定めのどれかが、無効である、または効力を持たないとされた場合でも、その定めは必要な最小限の範囲で改められ、または除かれるものとし、残りの定めは引き続き効力を持ちます。",
        "開発者が本規約の権利や定めを使わなかったとしても、その権利や定めを放棄したことにはなりません。",
        "本規約は日本語で作成し、英語とフランス語の訳を付けています。違いがある場合は、日本語のものが優先します。",
      ] },
      { h: "15. 準拠法", p: [
        "本規約は、日本法に基づいて解釈されます。",
      ] },
      { h: "16. 連絡先", p: [
        "お問い合わせ・不具合の報告：" + CONTACT,
      ] },
    ],
  },
  en: {
    title: "Terms of Use",
    intro: "These Terms of Use (\"Terms\") set out the conditions for using the app \"EventX\" (イベント予定帳; the \"App\"). Please read them before using the App. By using the App you agree to these Terms. If you do not agree, do not use the App.",
    sections: [
      { h: "1. About the App", p: [
        "The App is for personal use. From the public posts of the X (formerly Twitter) accounts you name, it reads, on your device, the events they announce (the day, the place, the times) and shows them as a date book.",
        "The App is free and is provided as it is. There is no registration and no sign-in.",
      ] },
      { h: "2. Who may use the App", p: [
        "You may use the App only if you agree to these Terms, and only if the laws of the place where you live do not bar you from using it.",
        "You must be at least 13 years old to use the App. If you are a minor, use it with the consent of your parent or guardian. A parent or guardian who lets a minor use the App is taken to have agreed to these Terms.",
      ] },
      { h: "3. Where your data is kept, and privacy", p: [
        "Your favorite accounts, the photos you chose as their icons, the events that were read, your corrections, the events you added yourself, your notes and your settings are kept on this device.",
        "Deleting the App erases the data on the device. To keep it, write a backup file from Settings and store it yourself. Backup files, and events you added to Google Calendar or elsewhere, stay where you put them and are yours to look after.",
        "Please also read the Privacy Policy, which says how information is handled.",
      ] },
      { h: "4. Outside services", p: [
        "To read posts, the App connects directly from your device to the following outside services.",
        [
          "FxTwitter (api.fxtwitter.com) and vxTwitter (api.vxtwitter.com): free services run by third parties, used to read the public posts of the accounts you name. They are run neither by the developer nor by X Corp.",
          "X's picture host (pbs.twimg.com): used to read, on your device, the words in the pictures attached to posts (the pictures of posts themselves are not shown). It is also used to fetch the icon (profile picture) of an X account you keep as a favorite: a small copy of it is kept on this device and shown as the favorite's icon.",
        ],
        "These services may stop or change without notice. If they do, new posts can no longer be read, but the events already kept on your device can still be shown.",
        "Links such as \"Add to Google Calendar\", the original post and ticket pages open in your browser or in those companies' apps. Each of those services has its own terms and privacy policy.",
        "The App reads only the accounts you name. It does not search, and it offers no search suggestions. It keeps the number and pace of its reads low so as not to burden the outside services.",
      ] },
      { h: "5. What the App shows", p: [
        "The posts behind the events and memos shown in the App are made by those who posted them. The rights in the words and pictures of posts, and the responsibility for what they say, lie with their authors and rights holders. The icon (profile picture) of an X account, shown as a favorite's icon, likewise belongs to the account's holder or its rights holders.",
        "The developer does not check, monitor or control what posts say. The developer does not guarantee that what is shown is complete, true, accurate or reliable, and does not endorse or recommend it.",
        "The App may show things that are offensive, harmful, inaccurate or inappropriate, and things that are misleading or false (including announcements from accounts that pretend to be somebody else). Whether to use or to rely on what is shown is for you to decide, at your own risk.",
        "The App shows the words of a post (as the memo of an event), with a link to the original, so that you can check an event for yourself. It does not show the pictures of posts. For an X account you keep as a favorite, it shows a small copy of the account's icon (profile picture) as the favorite's icon (you can put a photo or a color of your own in its place). Do not copy or redistribute what is shown without the rights holder's permission.",
        "You can stop seeing an event with \"Hide this event\", and an account by removing it from your favorites. If a post itself is a problem, please report it to X from the original post. If the way the App shows something is a problem, please write to the contact below.",
      ] },
      { h: "6. Accuracy of what is read", p: [
        "Events are estimates read automatically from the words and pictures of posts. The day, time, place or price may be wrong or missing, and changes or cancellations made after a post may not be reflected.",
        "Before going out or buying a ticket, always check the original post or the organizer's own notice. You can correct a misreading by hand in the App (a corrected event is marked \"Edited\").",
      ] },
      { h: "7. Using the App", p: [
        "Use the App for your own personal purpose of checking events, and in keeping with these Terms and the law.",
        "The App may change without notice. The developer may stop providing all or part of the App, for a time or for good. Updates, fixes and answers to questions are not promised.",
        "Reminders are given by your device itself and are only an aid. Depending on the device's settings and state they may not arrive. Do not rely on them alone.",
      ] },
      { h: "8. What you must not do", p: [
        "You must not use the App to do any of the following.",
        [
          "Use the App against the law or against the terms of the outside services it uses",
          "Alter the App, or otherwise use it, so as to put an excessive load on the outside services",
          "Get around the safety measures or the limits of the outside services or of the App",
          "Use the App to infringe the rights of others, or to follow or harass a person",
          "Copy, redistribute or sell what is shown without the rights holder's permission",
          "Have somebody else do any of the above, or help them do it",
        ],
      ] },
      { h: "9. Risks", p: [
        "Using the App carries risks such as the following. Use it only if you understand and accept them.",
        [
          "Mistakes in what you wrote yourself: an event you added, a correction you made and a name you gave are shown, and reminded of, exactly as you entered them. The App does not check them.",
          "Photos chosen as icons: a small copy of a photo you choose as a favorite's icon is kept on this device, and goes into a backup file. Anything between you and the people in the photo, or those who hold rights in it, is yours to answer for.",
          "Icons of X accounts: the icon of an X account shown for a favorite is fetched from the address the reading service gives. It may be out of date, may not be fetched at all, or may be a picture you did not expect.",
          "Misreading and missing: the day, the day of the week, the time, the place, the prefecture, the price, the performers or the title may be read wrongly, or not read at all. An event may be taken for another day, or for another place with a similar name.",
          "Events joined or left apart: announcements taken for the same event are shown as one event. Different events may be shown as one, and the same event may be shown as several. When you set up a group, an event announced by the group's account shows all of the group's members, also a member who does not appear in it. A group may be set by itself from the names and the profile words of the accounts you keep as favorites, and accounts that do not belong together may be set as a group and its member (you can change this under \"Groups\" in Favorites). Where an account is added, the accounts that appear in your favorites' profiles and posts are shown as accounts you may add. An account that has nothing to do with a favorite may be shown, and one may be wrongly shown as its \"Group\" or a \"Member\".",
          "Misreading of pictures: the words in a picture are read by a machine on your device, which may take one letter or number for another. When the words of a post give no time or place, the time or place read from the post's picture is put into the event (marked \"Time from a picture\"). A misread time, or the time of another event's picture, may be put in.",
          "Notices of changes: when a post says that an event has changed, is postponed or is cancelled, the App applies it to the event of the announcement that post quotes (or, when it quotes none, to the event on the day it names) and marks the event \"Changed\", \"Postponed\" or \"Cancelled\". A notice may not be applied, may be applied to another event, or may be misread. An event marked as cancelled is not removed.",
          "Plans read from everyday posts: a post that is not an announcement is still read as an event when it gives a time and something to do (\"23:59 late-night snack\"), says what its writer is going to do (\"eating cup noodles\") or has come to eat (\"came for hot pot\"), only names something to eat or drink (\"udon\", \"tuna\", \"blackthroat seaperch, crab, yellowtail\", \"coffee\"), what goes into a rice ball or what is chosen to eat (\"tuna mayo\", \"bonito flakes\", \"everyone, tuna mayo it is\"), or what a place is known for (\"jibuni\", \"Kanazawa curry\"), says its writer is eating now (\"munch time\"), names a lesson or a rehearsal (\"off to my lesson\"), is a greeting of the morning or of the night (\"good morning\", \"good night\", or \"oha\" and a name, as in \"ohaazu\"), tells what its writer is doing now (\"turned into a cat now\", \"in Shibuya now\", \"on the move\", \"working\", \"playing a game\"), tells its writer's hairstyle or what its writer wears (\"ponytail\", \"got a bob\", \"wearing a hand-knitted sweater\", \"cut my bangs\"), says its writer cannot sleep (\"can't sleep\", \"the cat is on me and I can't sleep\"), says its writer is full (\"so full\") or hungry (\"so hungry\"), tells of a slip (\"forgot my umbrella\", \"dropped my wallet\", \"overslept\"), tells the weather (\"light rain falling\", \"sunny\", \"looks like rain\", \"the rain will turn to snow late at night\"), names a café or a restaurant chain, all over or local (\"Go Go Curry\", \"Hachiban Ramen\"), a restaurant and what is eaten there, or what is eaten one after another (\"chicken at KFC\", \"Ippudo's Akakara\", \"cake after yakiniku\"), or whom it is eaten with (\"malatang with a friend\", \"Starbucks with a friend\"), or says its writer is replying to replies (\"replying now\"), will attend something (\"attending the G20 summit\") or is streaming, or about to (\"streaming for a bit\", \"going live on TikTok\", \"TikTok live now\"), and so is a post of faces drawn in marks alone. A sentence that is no plan may be read as one, a plan may be put on another day, or may not be read at all. When no time is written, the time of the post is given as its time (nothing is written beside it on the screens; the description given to Google Calendar and in a calendar file says \"Guess\"). A guessed time may differ from the real one. A post of the weather is put in as its words say, at the time its part of the day gives (\"late at night\" is 23:00), and may differ from the real weather and time. Foods, what places are known for and places to eat are read only by the words in lists written by hand: one not listed is not put in, and a word written the same way that means something else (the name of a person, a company or a thing, or \"ikura\" when it asks a price) may be. Streams too are read only by the words on such a list (\"stream\", \"haishin\" in kana, \"TikTok live\" and the like): a stream written another way may not be put in. Words before \"with\" a food or a place to eat are taken as whom it is eaten with and kept in the plan's name: a plan may carry words that are no person, and a plan with somebody may not be read. Up to three of the post's emoji and faces drawn in marks are put after the name, and they may have nothing to do with the plan. \"Oha\" and a name is told from other words that begin so (\"ohashi\", chopsticks; \"ohanashi\", a story) by a list written by hand: a word not on it may be read as a greeting, and a greeting with a name may not be read. The reason given for not sleeping (\"the cat is on me\", \"it is cold\") is put into the name, and a place or a time before it is left out: words that are no reason may be in the name, and the name may be too short. A hairstyle or a thing worn is read only for the words of a list written by hand, and also when it is said as done (\"put it on\", \"cut my bangs\"): a word not on the list is not read, and the same word meaning something else (a comic, a name) or a thing no longer worn may be read as a plan. \"Now\" (なう) is read after any word, and doing (〜中, 〜してる) only for the words of a list written by hand: what stands before \"now\" may be no plan, a word not on the list is not read, and what is over or not going on may be read as a plan. A long sentence is named by its last part, after a comma, when that part says what is done or where to, and a plan to attend something by what is attended (\"G20 Miami Summit\"): an important word may be left out of the name. A long post is read for a plan only by its first sentence, and only when that begins with setting out now (\"from now\": これより, これから, 今から): a plan written after it is not read. A greeting is named with the rest of its line as written, which may say nothing of a plan. Only the names of entertainers and comedy duos on a list written by hand are kept from being read as plans: a name that is not on it may be read as a plan, and a plan with a word that is also such a name may not be read.",
          "When an event counts as over: an event with no end time is treated as over once the length chosen in the settings (one hour until chosen) has passed since it started, whatever it is. Once its end has passed it is left out of today's screen, the lists and the search, and stays only in the calendar. An event that is in fact still going on (a long concert or play) may be left out of today's screen. The end time shown on an event's row and in its editing is the one read from the post or, with none, the one worked out from that length: it may not be when the event really ends. An end time may be misread, or another time (of a reception or a fan meeting) read as the end. The length handed to Google Calendar or written into a calendar file is that length too when there is no end time.",
          "Out-of-date information: a change, a postponement, a cancellation, a change of place or a sell-out after the post may not be reflected. An event from a post that was deleted may stay.",
          "Posts that are wrong or false: a post may contain its author's own mistakes, may come from an account pretending to be somebody else, may be a false announcement, or may carry a link that leads to fraud. The App does not check whether a post is true.",
          "What may follow: missing an event, arriving late, going to the wrong place, the cost of tickets, travel, lodging or cancellation, and lost opportunities.",
          "Outside services stopping or changing: FxTwitter, vxTwitter, X and the picture host are not run by the developer. They may stop, change, answer wrongly or limit their use without notice; reading may then fail, or what is shown may be wrong.",
          "The way posts are read: the App does not read posts by a means that X itself provides, but through services run by third parties. X's terms restrict the use of X by means other than those X publishes. Reading may therefore be limited or blocked by X or by those services, and issues may arise between you and X or those services.",
          "Reminders: a reminder may not arrive, may be late or silent, or may come at a day and time you did not expect (because of the device's settings, power saving, a restart, the clock or time zone, or a misread event).",
          "Loss of or damage to data: the data on the device may be lost or damaged through a fault, loss or reset of the device, an update of the system or of the App, deleting the App, lack of storage, or a bug. Writing or reading a backup may fail.",
          "Being seen by others: what is kept may be seen by others if they use your device, or depending on where you put backup files and calendar files and on how your Google Calendar is shared.",
          "Leaks of personal information: through the loss or theft of the device, its use by others, unauthorized access or a cyberattack, a bug, or the way the outside services, linked sites, the place where you put a backup or Google Calendar handle things, your personal information (including your favorite accounts, the photos you chose as their icons, your events, what you wrote in memos, how you use the App, and what a connection carries, such as your IP address) and other information may leak, be disclosed, become known to third parties or be misused.",
          "Trouble at linked sites: ticket pages, links inside posts, Google Calendar and the like belong to those who run them. Purchases, applications, personal information you enter there, and any trouble there, are between you and them.",
          "Connection and load on the device: reading uses your connection, which may cost you data charges. Pictures are read on the device, which may use battery, make the device warm or slow, and take up storage.",
          "Changes, fixes and updates: the App may be changed, fixed or updated without notice. That may change how it works or looks, take a feature away, change or erase settings or what was kept, bring new bugs, or leave no way back to the version before. An update may also not come, or come late.",
          "Bugs and behaviour the developer did not intend: the App may contain bugs, wrong behaviour, wrong fixes and security flaws that the developer did not intend. On some devices and system versions it may not run, or may not be shown properly.",
          "Cyberattacks and the like: through unauthorized access, tampering, viruses and other malicious programs, eavesdropping on or impersonation of connections, fake or altered copies passed off as the App, attacks on the outside services, on where the App is distributed, on the device or on its system, or the abuse of a security flaw, the App may not work properly, what it shows may be altered, data may be lost or disclosed, and the device may be harmed.",
          "The App ending: without notice, the App may stop being updated or distributed, or stop working.",
          "Trouble with third parties: issues may arise, in connection with your use of the App, with authors of posts, organizers, venues, rights holders, those who run the outside services, or anyone else.",
          "Changes in law and rules: a change in the law, in the terms of the outside services or in the policies of the app stores may make all or part of the App unusable.",
        ],
        "These are examples; the risks are not limited to them. In every one of these cases, and in any case not named here, the developer bears no responsibility whatsoever.",
      ] },
      { h: "10. Disclaimer", p: [
        "The App, and what it shows, are provided \"as is\" and \"as available\". Your use of the App, and of what it shows, is entirely on your own judgment and at your own risk.",
        "The developer gives no warranty of any kind, express or implied. For example, none of the following is warranted.",
        [
          "That the App or what it shows is accurate, complete, up to date, reliable or safe",
          "That the App fits your purpose or meets your expectations",
          "That the App works without interruption, error or bug, or will go on working",
          "That data is kept, and is not lost or damaged",
          "That the outside services can be used, or that their answers are right",
          "That using the App does not go against the rights of others or the terms of the outside services",
        ],
        "The developer bears no responsibility whatsoever for anything in connection with the App.",
        "The same holds for any loss, damage, disadvantage or trouble of any kind arising from any of the following.",
        [
          "The use of the App, or not being able to use it",
          "What the App shows (including misreadings, mistakes and out-of-date information), and anything done in reliance on it",
          "The acts or the content of authors of posts, of those who run the outside services or the linked sites, or of any other third party",
          "A leak or disclosure of personal or other information, its becoming known to third parties, and its misuse",
          "Loss of or damage to data, and effects on the device or on other software",
          "A reminder that does not arrive, or arrives late",
          "A change, a fix or an update of the App (one that was made, one that was not, one that came late), an interruption of the App, or its ending",
          "Bugs, wrong behaviour and wrong fixes that the developer did not intend",
          "Cyberattacks, unauthorized access, tampering, viruses and other malicious programs, and the abuse of security flaws",
          "Anything named under \"9. Risks\", and anything else whatsoever to do with the App",
        ],
        "The losses for which no responsibility is borne include losses of every kind: direct, indirect, incidental, special and consequential losses, lost profits and opportunities, expenses, lost data, and distress.",
        "This holds whatever the claim is based on, whether contract, tort (including negligence) or anything else, and even if the developer knew, or was told, that the loss might arise.",
        "You do not hold the developer responsible for anything whatsoever to do with the App, a leak of personal information included, and you make no claim against the developer, for compensation or for anything else.",
        "If you are not satisfied with the App, the one thing you can do is stop using it.",
      ] },
      { h: "11. Your responsibility", p: [
        "Use the App on your own judgment and at your own risk. Before going out, buying a ticket or applying for anything, always check the original post or the organizer's own notice.",
        "If an issue arises between you and a third party (an author of a post, an organizer, those who run the outside services, or anyone else) in connection with your use of the App, you settle it at your own responsibility and expense. The developer takes no part in it and bears no responsibility whatsoever.",
        "If your use of the App against these Terms or against the law causes the developer loss or expense, you make it good.",
      ] },
      { h: "12. Trademarks", p: [
        "X, Twitter, Google, Google Calendar and other names are trademarks or registered trademarks of their owners. The App is not affiliated with, endorsed by or sponsored by X Corp., Google LLC, FxTwitter or vxTwitter.",
      ] },
      { h: "13. Changes to these Terms", p: [
        "These Terms may change together with an update of the App. The changed Terms are shown in the App. If you go on using the App after a change, you are taken to have agreed to the changed Terms.",
      ] },
      { h: "14. General", p: [
        "If any provision of these Terms is held to be invalid or unenforceable, it is limited or removed to the least extent necessary, and the rest of these Terms stays in force.",
        "If the developer does not use a right or a provision of these Terms, that is not a waiver of it.",
        "These Terms are written in Japanese, with an English and a French translation. Where they differ, the Japanese prevails.",
      ] },
      { h: "15. Governing law", p: [
        "These Terms are governed by the laws of Japan.",
      ] },
      { h: "16. Contact", p: [
        "Questions and bug reports: " + CONTACT,
      ] },
    ],
  },
  fr: {
    title: "Conditions d'utilisation",
    intro: "Les présentes conditions d'utilisation (les « Conditions ») fixent les conditions d'utilisation de l'application « EventX » (イベント予定帳 ; l'« Application »). Veuillez les lire avant d'utiliser l'Application. En utilisant l'Application, vous acceptez les présentes Conditions. Si vous ne les acceptez pas, n'utilisez pas l'Application.",
    sections: [
      { h: "1. À propos de l'Application", p: [
        "L'Application est destinée à un usage personnel. À partir des publications publiques des comptes X (anciennement Twitter) que vous indiquez, elle lit, sur votre appareil, les événements qu'ils annoncent (le jour, le lieu, les horaires) et les présente sous forme d'agenda.",
        "L'Application est gratuite et fournie en l'état. Il n'y a ni inscription ni identification.",
      ] },
      { h: "2. Qui peut utiliser l'Application", p: [
        "Vous ne pouvez utiliser l'Application que si vous acceptez les présentes Conditions, et seulement si les lois du lieu où vous vivez ne vous interdisent pas de l'utiliser.",
        "Vous devez avoir au moins 13 ans pour utiliser l'Application. Si vous êtes mineur, utilisez-la avec le consentement de votre parent ou de votre représentant légal. Un parent ou un représentant légal qui laisse un mineur utiliser l'Application est réputé avoir accepté les présentes Conditions.",
      ] },
      { h: "3. Où vos données sont conservées, et vie privée", p: [
        "Vos comptes favoris, les photos choisies comme leurs icônes, les événements lus, vos corrections, les événements que vous avez ajoutés vous-même, vos mémos et vos réglages sont conservés sur cet appareil.",
        "Supprimer l'Application efface les données de l'appareil. Pour les garder, exportez un fichier de sauvegarde depuis les Réglages et rangez-le vous-même. Les fichiers de sauvegarde, et les événements que vous avez ajoutés à Google Agenda ou ailleurs, restent là où vous les avez mis, et il vous appartient d'en prendre soin.",
        "Veuillez lire aussi la Politique de confidentialité, qui indique comment les informations sont traitées.",
      ] },
      { h: "4. Services extérieurs", p: [
        "Pour lire les publications, l'Application se connecte directement, depuis votre appareil, aux services extérieurs suivants.",
        [
          "FxTwitter (api.fxtwitter.com) et vxTwitter (api.vxtwitter.com) : des services gratuits gérés par des tiers, utilisés pour lire les publications publiques des comptes que vous indiquez. Ils ne sont gérés ni par le développeur ni par X Corp.",
          "L'hébergeur d'images de X (pbs.twimg.com) : utilisé pour lire, sur votre appareil, les mots des images jointes aux publications (les images des publications elles-mêmes ne sont pas affichées). Il sert aussi à récupérer l'icône (photo de profil) d'un compte X que vous gardez en favori : une petite copie en est conservée sur cet appareil et affichée comme icône du favori.",
        ],
        "Ces services peuvent s'arrêter ou changer sans préavis. Dans ce cas, les nouvelles publications ne peuvent plus être lues, mais les événements déjà conservés sur votre appareil peuvent toujours être affichés.",
        "Les liens tels que « Ajouter à Google Agenda », la publication d'origine et les pages de billetterie s'ouvrent dans votre navigateur ou dans les applications de ces entreprises. Chacun de ces services a ses propres conditions et sa propre politique de confidentialité.",
        "L'Application ne lit que les comptes que vous indiquez. Elle ne fait aucune recherche et ne propose aucune suggestion de recherche. Elle limite le nombre et le rythme de ses lectures afin de ne pas surcharger les services extérieurs.",
      ] },
      { h: "5. Ce que l'Application affiche", p: [
        "Les publications à l'origine des événements et des mémos affichés dans l'Application sont l'œuvre de ceux qui les ont publiées. Les droits sur les mots et les images des publications, et la responsabilité de ce qu'elles disent, appartiennent à leurs auteurs et aux titulaires des droits. L'icône (photo de profil) d'un compte X, affichée comme icône d'un favori, appartient de même au titulaire du compte ou aux titulaires de ses droits.",
        "Le développeur ne vérifie, ne surveille ni ne contrôle ce que disent les publications. Le développeur ne garantit pas que ce qui est affiché soit complet, vrai, exact ou fiable, et ne l'approuve ni ne le recommande.",
        "L'Application peut afficher des contenus choquants, nuisibles, inexacts ou inappropriés, ainsi que des contenus trompeurs ou faux (y compris des annonces de comptes qui se font passer pour quelqu'un d'autre). Il vous appartient de décider, à vos propres risques, d'utiliser ce qui est affiché ou de vous y fier.",
        "L'Application affiche les mots d'une publication (comme mémo d'un événement), avec un lien vers l'original, pour que vous puissiez vérifier un événement par vous-même. Elle n'affiche pas les images des publications. Pour un compte X que vous gardez en favori, elle affiche une petite copie de l'icône du compte (photo de profil) comme icône du favori (vous pouvez la remplacer par une photo ou une couleur de votre choix). Ne copiez pas et ne redistribuez pas ce qui est affiché sans l'autorisation du titulaire des droits.",
        "Vous pouvez ne plus voir un événement avec « Masquer cet événement », et un compte en le retirant de vos favoris. Si une publication pose problème en elle-même, veuillez la signaler à X depuis la publication d'origine. Si la façon dont l'Application affiche quelque chose pose problème, veuillez écrire à l'adresse de contact ci-dessous.",
      ] },
      { h: "6. Exactitude de ce qui est lu", p: [
        "Les événements sont des estimations lues automatiquement dans les mots et les images des publications. Le jour, l'heure, le lieu ou le prix peuvent être faux ou manquants, et les changements ou annulations survenus après une publication peuvent ne pas être pris en compte.",
        "Avant de vous déplacer ou d'acheter un billet, vérifiez toujours la publication d'origine ou l'annonce de l'organisateur lui-même. Vous pouvez corriger une erreur de lecture à la main dans l'Application (un événement corrigé porte la mention « Modifié »).",
      ] },
      { h: "7. Utilisation de l'Application", p: [
        "Utilisez l'Application pour votre usage personnel, afin de consulter des événements, dans le respect des présentes Conditions et de la loi.",
        "L'Application peut changer sans préavis. Le développeur peut cesser de fournir tout ou partie de l'Application, temporairement ou définitivement. Les mises à jour, les corrections et les réponses aux questions ne sont pas promises.",
        "Les rappels sont donnés par votre appareil lui-même et ne sont qu'une aide. Selon les réglages et l'état de l'appareil, ils peuvent ne pas arriver. Ne vous fiez pas uniquement à eux.",
      ] },
      { h: "8. Ce que vous ne devez pas faire", p: [
        "Vous ne devez pas utiliser l'Application pour faire l'une des choses suivantes.",
        [
          "Utiliser l'Application en violation de la loi ou des conditions des services extérieurs qu'elle utilise",
          "Modifier l'Application, ou l'utiliser autrement, de façon à imposer une charge excessive aux services extérieurs",
          "Contourner les mesures de sécurité ou les limites des services extérieurs ou de l'Application",
          "Utiliser l'Application pour porter atteinte aux droits d'autrui, ou pour suivre ou harceler une personne",
          "Copier, redistribuer ou vendre ce qui est affiché sans l'autorisation du titulaire des droits",
          "Faire faire l'une de ces choses par quelqu'un d'autre, ou l'y aider",
        ],
      ] },
      { h: "9. Risques", p: [
        "L'utilisation de l'Application comporte des risques tels que les suivants. Ne l'utilisez que si vous les comprenez et les acceptez.",
        [
          "Erreurs dans ce que vous avez écrit vous-même : un événement que vous avez ajouté, une correction que vous avez faite et un nom que vous avez donné sont affichés, et rappelés, exactement tels que vous les avez saisis. L'Application ne les vérifie pas.",
          "Photos choisies comme icônes : une petite copie de la photo que vous choisissez comme icône d'un favori est conservée sur cet appareil, et figure dans un fichier de sauvegarde. Tout ce qui se passe entre vous et les personnes de la photo, ou ceux qui détiennent des droits sur elle, relève de votre responsabilité.",
          "Icônes des comptes X : l'icône d'un compte X affichée pour un favori est récupérée à l'adresse que donne le service de lecture. Elle peut être périmée, ne pas être récupérée du tout, ou être une image à laquelle vous ne vous attendiez pas.",
          "Erreurs et oublis de lecture : le jour, le jour de la semaine, l'heure, le lieu, la préfecture, le prix, les artistes ou le titre peuvent être mal lus, ou pas lus du tout. Un événement peut être pris pour un autre jour, ou pour un autre lieu au nom semblable.",
          "Événements réunis ou séparés : les annonces prises pour le même événement sont affichées comme un seul événement. Des événements différents peuvent être affichés comme un seul, et un même événement comme plusieurs. Quand vous définissez un groupe, un événement annoncé par le compte du groupe affiche tous les membres du groupe, y compris un membre qui n'y participe pas. Un groupe peut être défini automatiquement à partir des noms et des mots de profil des comptes que vous gardez en favoris, et des comptes qui n'ont rien à voir ensemble peuvent être définis comme un groupe et son membre (vous pouvez le changer dans « Groupes », dans Favoris). Là où l'on ajoute un compte, les comptes qui apparaissent dans les profils et les publications de vos favoris sont proposés comme comptes à ajouter. Un compte sans rapport avec un favori peut être proposé, et un compte peut être présenté à tort comme son « Groupe » ou un « Membre ».",
          "Erreurs de lecture des images : les mots d'une image sont lus par une machine sur votre appareil, qui peut confondre une lettre ou un chiffre avec un autre. Quand les mots d'une publication ne donnent ni heure ni lieu, l'heure ou le lieu lus sur l'image de la publication sont ajoutés à l'événement (avec la mention « Heure lue sur une image »). Une heure mal lue, ou l'heure de l'image d'un autre événement, peut être ajoutée.",
          "Avis de changement : quand une publication indique qu'un événement a changé, est reporté ou est annulé, l'Application l'applique à l'événement de l'annonce que cette publication cite (ou, si elle n'en cite aucune, à l'événement du jour qu'elle indique) et marque l'événement « Changement », « Reporté » ou « Annulé ». Un avis peut ne pas être appliqué, être appliqué à un autre événement, ou être mal lu. Un événement marqué comme annulé n'est pas retiré.",
          "Projets lus dans les publications du quotidien : une publication qui n'est pas une annonce est tout de même lue comme un événement quand elle donne une heure et une chose à faire (« 23:59 en-cas de minuit »), dit ce que son auteur va faire (« manger des nouilles instantanées ») ou qu'il est venu manger (« venu manger une fondue »), ne fait que nommer quelque chose à manger ou à boire (« udon », « thon », « nodoguro, crabe, sériole », « café »), ce qu'on met dans une boulette de riz ou ce qu'on choisit de manger (« thon mayo », « bonite séchée », « tout le monde, ce sera thon mayo »), ou une spécialité locale (« jibuni », « curry de Kanazawa »), dit que son auteur mange en ce moment (« c'est l'heure de grignoter »), nomme une leçon ou une répétition (« je pars à ma leçon »), est un salut du matin ou du soir (« bonjour », « bonne nuit », ou « oha » suivi d'un nom, comme « ohaazu »), dit ce que son auteur fait en ce moment (« devenu un chat, là », « à Shibuya, là », « en déplacement », « en train de travailler », « en train de jouer à un jeu »), décrit la coiffure de son auteur ou ce qu'il porte (« queue de cheval », « coupe au carré », « je porte un pull tricoté main », « j'ai coupé ma frange »), dit que son auteur n'arrive pas à dormir (« impossible de dormir », « le chat est sur moi, impossible de dormir »), qu'il a le ventre plein (« je suis repu ») ou qu'il a faim (« j'ai trop faim »), raconte une étourderie (« j'ai oublié mon parapluie », « j'ai fait tomber mon portefeuille », « je ne me suis pas réveillé »), décrit le temps qu'il fait (« petite pluie », « beau temps », « on dirait qu'il va pleuvoir », « la pluie se changera en neige tard dans la nuit »), nomme un café ou une chaîne de restaurants, présente partout ou locale (« Go Go Curry », « Hachiban Ramen »), un restaurant et ce qu'on y mange, ou ce qu'on mange l'un après l'autre (« du poulet chez KFC », « l'Akakara d'Ippudo », « un gâteau après le yakiniku »), ou avec qui on le mange (« un malatang avec une amie », « Starbucks avec une amie »), ou dit que son auteur répond aux réponses (« je réponds aux réponses »), qu'il assistera à quelque chose (« j'assiste au sommet du G20 ») ou qu'il diffuse en direct, ou va le faire (« un petit direct », « je lance un live TikTok », « en live sur TikTok »), et il en va de même d'une publication faite seulement de visages dessinés avec des signes. Une phrase qui n'est pas un projet peut être lue comme tel, un projet peut être placé à un autre jour, ou ne pas être lu du tout. Quand aucune heure n'est écrite, l'heure de la publication est donnée comme son heure (rien n'est écrit à côté sur les écrans ; la description remise à Google Agenda et écrite dans un fichier d'agenda indique « Estimation »). Une heure estimée peut différer de l'heure réelle. Une publication sur le temps qu'il fait est ajoutée comme ses mots le disent, à l'heure que donne son moment de la journée (« tard dans la nuit » correspond à 23:00), et peut différer du temps et de l'heure réels. Les aliments, les spécialités locales et les lieux où manger ne sont lus que d'après les mots de listes écrites à la main : un mot absent de ces listes n'est pas ajouté, et un mot écrit de la même façon mais qui veut dire autre chose (le nom d'une personne, d'une entreprise ou d'une chose, ou « ikura » quand il demande un prix) peut l'être. Les directs, eux aussi, ne sont lus que d'après les mots d'une telle liste (« stream », « haishin » en kana, « TikTok live » et autres) : un direct écrit autrement peut ne pas être ajouté. Les mots placés devant « avec » un aliment ou un lieu où manger sont pris pour la personne avec qui l'on mange, et gardés dans le nom du projet : un projet peut porter des mots qui ne désignent personne, et un projet avec quelqu'un peut ne pas être lu. Jusqu'à trois des émojis et des visages dessinés avec des signes de la publication sont placés après le nom, et ils peuvent n'avoir rien à voir avec le projet. « Oha » suivi d'un nom se distingue des autres mots qui commencent ainsi (« ohashi », les baguettes ; « ohanashi », une histoire) grâce à une liste écrite à la main : un mot absent de la liste peut être lu comme un salut, et un salut avec un nom peut ne pas être lu. La raison donnée pour ne pas dormir (« le chat est sur moi », « il fait froid ») est mise dans le nom, et un lieu ou une heure placés devant sont laissés de côté : des mots qui ne sont pas une raison peuvent figurer dans le nom, et le nom peut être trop court. Une coiffure ou une chose portée n'est lue que d'après les mots d'une liste écrite à la main, y compris quand elle est dite comme faite (« je l'ai mis », « j'ai coupé ma frange ») : un mot absent de la liste n'est pas lu, et le même mot voulant dire autre chose (une bande dessinée, un nom) ou une chose qui n'est plus portée peut être lu comme un projet. « En ce moment » (なう) est lu après n'importe quel mot, et une action en cours (〜中, 〜してる) seulement pour les mots d'une liste écrite à la main : ce qui précède « en ce moment » peut ne pas être un projet, un mot absent de la liste n'est pas lu, et ce qui est terminé ou n'est pas en cours peut être lu comme un projet. Une longue phrase est nommée par sa dernière partie, après une virgule, quand celle-ci dit ce qui est fait ou où l'on va, et un projet d'assister à quelque chose par ce à quoi on assiste (« Sommet G20 de Miami ») : un mot important peut manquer au nom. Une longue publication n'est lue pour un projet que par sa première phrase, et seulement quand celle-ci commence par un départ immédiat (« dès maintenant » : これより, これから, 今から) : un projet écrit après n'est pas lu. Un salut est nommé avec le reste de sa ligne tel qu'il est écrit, qui peut ne rien dire d'un projet. Seuls les noms d'artistes et de duos comiques figurant sur une liste écrite à la main sont écartés de la lecture des projets : un nom qui n'y figure pas peut être lu comme un projet, et un projet contenant un mot qui est aussi un tel nom peut ne pas être lu.",
          "Quand un événement est considéré comme terminé : un événement sans heure de fin est considéré comme terminé une fois écoulée, depuis son début, la durée choisie dans les réglages (une heure tant qu'aucune n'est choisie), quel qu'il soit. Une fois sa fin passée, il est retiré de l'écran du jour, des listes et de la recherche, et ne reste que dans le calendrier. Un événement qui est en réalité toujours en cours (un long concert ou une longue pièce) peut être retiré de l'écran du jour. L'heure de fin affichée sur la ligne d'un événement et dans sa modification est celle lue dans la publication ou, à défaut, celle calculée à partir de cette durée : ce n'est pas forcément l'heure à laquelle l'événement se termine vraiment. Une heure de fin peut être mal lue, ou une autre heure (d'un accueil ou d'une rencontre avec les fans) être lue comme la fin. La durée remise à Google Agenda ou écrite dans un fichier d'agenda est elle aussi cette durée quand il n'y a pas d'heure de fin.",
          "Informations périmées : un changement, un report, une annulation, un changement de lieu ou le fait que tout soit complet après la publication peuvent ne pas être pris en compte. Un événement issu d'une publication supprimée peut rester.",
          "Publications erronées ou fausses : une publication peut contenir des erreurs de son auteur, provenir d'un compte qui se fait passer pour quelqu'un d'autre, être une fausse annonce, ou contenir un lien menant à une escroquerie. L'Application ne vérifie pas si une publication est vraie.",
          "Ce qui peut en découler : manquer un événement, arriver en retard, se rendre au mauvais endroit, le coût des billets, du transport, de l'hébergement ou d'une annulation, et des occasions perdues.",
          "Arrêt ou changement des services extérieurs : FxTwitter, vxTwitter, X et l'hébergeur d'images ne sont pas gérés par le développeur. Ils peuvent s'arrêter, changer, répondre de façon erronée ou limiter leur usage sans préavis ; la lecture peut alors échouer, ou ce qui est affiché peut être faux.",
          "La façon dont les publications sont lues : l'Application ne lit pas les publications par un moyen que fournit X lui-même, mais par des services gérés par des tiers. Les conditions de X restreignent l'utilisation de X par d'autres moyens que ceux que X publie. La lecture peut donc être limitée ou bloquée par X ou par ces services, et des différends peuvent survenir entre vous et X ou ces services.",
          "Rappels : un rappel peut ne pas arriver, arriver en retard ou sans son, ou arriver à un jour et à une heure inattendus (à cause des réglages de l'appareil, de l'économie d'énergie, d'un redémarrage, de l'horloge ou du fuseau horaire, ou d'un événement mal lu).",
          "Perte ou altération des données : les données de l'appareil peuvent être perdues ou altérées à la suite d'une panne, d'une perte ou d'une réinitialisation de l'appareil, d'une mise à jour du système ou de l'Application, de la suppression de l'Application, d'un manque d'espace de stockage ou d'un bug. L'exportation ou l'importation d'une sauvegarde peut échouer.",
          "Être vu par d'autres : ce qui est conservé peut être vu par d'autres s'ils utilisent votre appareil, ou selon l'endroit où vous mettez les fichiers de sauvegarde et les fichiers d'agenda, et selon la façon dont votre Google Agenda est partagé.",
          "Fuites d'informations personnelles : à la suite de la perte ou du vol de l'appareil, de son utilisation par d'autres, d'un accès non autorisé ou de cyberattaques, d'un bug, ou de la façon dont les services extérieurs, les sites liés, l'endroit où vous mettez une sauvegarde ou Google Agenda traitent les choses, vos informations personnelles (y compris vos comptes favoris, les photos choisies comme leurs icônes, vos événements, ce que vous avez écrit dans les mémos, la façon dont vous utilisez l'Application, et ce que transporte une connexion, comme votre adresse IP) et d'autres informations peuvent fuiter, être divulguées, venir à la connaissance de tiers ou être utilisées de façon abusive.",
          "Problèmes sur les sites liés : les pages de billetterie, les liens dans les publications, Google Agenda et autres appartiennent à ceux qui les gèrent. Les achats, les inscriptions, les informations personnelles que vous y saisissez, et tout problème qui y survient, ne concernent que vous et eux.",
          "Connexion et charge de l'appareil : la lecture utilise votre connexion, ce qui peut entraîner des frais de données. Les images sont lues sur l'appareil, ce qui peut consommer de la batterie, faire chauffer ou ralentir l'appareil, et occuper de l'espace de stockage.",
          "Modifications, corrections et mises à jour : l'Application peut être modifiée, corrigée ou mise à jour sans préavis. Cela peut changer son fonctionnement ou son apparence, supprimer une fonction, modifier ou effacer les réglages ou ce qui était conservé, introduire de nouveaux bugs, ou ne laisser aucun moyen de revenir à la version précédente. Une mise à jour peut aussi ne pas venir, ou venir tard.",
          "Bugs et comportements que le développeur n'avait pas prévus : l'Application peut contenir des bugs, des comportements erronés, des corrections erronées et des failles de sécurité que le développeur n'avait pas prévus. Sur certains appareils et certaines versions du système, elle peut ne pas fonctionner, ou ne pas s'afficher correctement.",
          "Cyberattaques et autres : à la suite d'un accès non autorisé, d'une falsification, de virus et d'autres programmes malveillants, de l'écoute ou de l'usurpation de connexions, de copies fausses ou modifiées présentées comme l'Application, d'attaques contre les services extérieurs, contre les lieux où l'Application est distribuée, contre l'appareil ou contre son système, ou de l'exploitation d'une faille de sécurité, l'Application peut ne pas fonctionner correctement, ce qu'elle affiche peut être modifié, des données peuvent être perdues ou divulguées, et l'appareil peut être endommagé.",
          "Fin de l'Application : sans préavis, l'Application peut cesser d'être mise à jour ou distribuée, ou cesser de fonctionner.",
          "Différends avec des tiers : des différends peuvent survenir, en lien avec votre utilisation de l'Application, avec les auteurs des publications, les organisateurs, les lieux, les titulaires de droits, ceux qui gèrent les services extérieurs, ou toute autre personne.",
          "Changements des lois et des règles : un changement de la loi, des conditions des services extérieurs ou des règles des boutiques d'applications peut rendre tout ou partie de l'Application inutilisable.",
        ],
        "Ce ne sont que des exemples ; les risques ne s'y limitent pas. Dans chacun de ces cas, comme dans tout cas qui n'est pas cité ici, le développeur n'assume aucune responsabilité, de quelque nature que ce soit.",
      ] },
      { h: "10. Clause de non-responsabilité", p: [
        "L'Application, et ce qu'elle affiche, sont fournis « en l'état » et « selon disponibilité ». Votre utilisation de l'Application, et de ce qu'elle affiche, relève entièrement de votre propre jugement et se fait à vos propres risques.",
        "Le développeur ne donne aucune garantie d'aucune sorte, expresse ou implicite. Par exemple, rien de ce qui suit n'est garanti.",
        [
          "Que l'Application ou ce qu'elle affiche soit exact, complet, à jour, fiable ou sûr",
          "Que l'Application convienne à votre objectif ou réponde à vos attentes",
          "Que l'Application fonctionne sans interruption, sans erreur et sans bug, ou continue de fonctionner",
          "Que les données soient gardées, et ne soient ni perdues ni altérées",
          "Que les services extérieurs puissent être utilisés, ou que leurs réponses soient justes",
          "Que l'utilisation de l'Application ne porte pas atteinte aux droits d'autrui ni aux conditions des services extérieurs",
        ],
        "Le développeur n'assume aucune responsabilité, de quelque nature que ce soit, à l'égard de quoi que ce soit en lien avec l'Application.",
        "Il en va de même pour toute perte, tout dommage, tout désavantage ou tout problème, de quelque sorte que ce soit, découlant de l'un des éléments suivants.",
        [
          "L'utilisation de l'Application, ou l'impossibilité de l'utiliser",
          "Ce que l'Application affiche (y compris les erreurs de lecture, les erreurs et les informations périmées), et tout ce qui est fait en s'y fiant",
          "Les actes ou le contenu des auteurs des publications, de ceux qui gèrent les services extérieurs ou les sites liés, ou de tout autre tiers",
          "Une fuite ou une divulgation d'informations personnelles ou autres, le fait qu'elles viennent à la connaissance de tiers, et leur utilisation abusive",
          "La perte ou l'altération de données, et les effets sur l'appareil ou sur d'autres logiciels",
          "Un rappel qui n'arrive pas, ou qui arrive en retard",
          "Une modification, une correction ou une mise à jour de l'Application (faite, non faite ou faite en retard), une interruption de l'Application, ou sa fin",
          "Les bugs, les comportements erronés et les corrections erronées que le développeur n'avait pas prévus",
          "Les cyberattaques, les accès non autorisés, les falsifications, les virus et autres programmes malveillants, et l'exploitation de failles de sécurité",
          "Tout ce qui est cité sous « 9. Risques », et toute autre chose, quelle qu'elle soit, en lien avec l'Application",
        ],
        "Les pertes pour lesquelles aucune responsabilité n'est assumée comprennent les pertes de toute sorte : pertes directes, indirectes, accessoires, spéciales et consécutives, manques à gagner et occasions perdues, frais, données perdues, et préjudice moral.",
        "Cela vaut quel que soit le fondement de la réclamation, qu'il s'agisse d'un contrat, d'une responsabilité délictuelle (y compris la négligence) ou de toute autre chose, et même si le développeur savait, ou avait été averti, que la perte pouvait survenir.",
        "Vous ne tenez le développeur pour responsable de quoi que ce soit en lien avec l'Application, y compris une fuite d'informations personnelles, et vous ne formulez contre lui aucune réclamation, en indemnisation ou pour toute autre raison.",
        "Si l'Application ne vous satisfait pas, la seule chose que vous puissiez faire est de cesser de l'utiliser.",
      ] },
      { h: "11. Votre responsabilité", p: [
        "Utilisez l'Application selon votre propre jugement et à vos propres risques. Avant de vous déplacer, d'acheter un billet ou de vous inscrire à quoi que ce soit, vérifiez toujours la publication d'origine ou l'annonce de l'organisateur lui-même.",
        "Si un différend survient entre vous et un tiers (l'auteur d'une publication, un organisateur, ceux qui gèrent les services extérieurs, ou toute autre personne) en lien avec votre utilisation de l'Application, vous le réglez sous votre propre responsabilité et à vos frais. Le développeur n'y prend aucune part et n'assume aucune responsabilité, de quelque nature que ce soit.",
        "Si votre utilisation de l'Application contraire aux présentes Conditions ou à la loi cause au développeur une perte ou des frais, vous les réparez.",
      ] },
      { h: "12. Marques", p: [
        "X, Twitter, Google, Google Agenda et les autres noms sont des marques ou des marques déposées de leurs propriétaires. L'Application n'est ni affiliée à X Corp., Google LLC, FxTwitter ou vxTwitter, ni approuvée ou parrainée par eux.",
      ] },
      { h: "13. Modification des présentes Conditions", p: [
        "Les présentes Conditions peuvent changer avec une mise à jour de l'Application. Les Conditions modifiées sont affichées dans l'Application. Si vous continuez à utiliser l'Application après une modification, vous êtes réputé avoir accepté les Conditions modifiées.",
      ] },
      { h: "14. Dispositions générales", p: [
        "Si une disposition des présentes Conditions est jugée nulle ou inapplicable, elle est limitée ou supprimée dans la mesure strictement nécessaire, et le reste des présentes Conditions reste en vigueur.",
        "Le fait que le développeur n'exerce pas un droit ou une disposition des présentes Conditions ne vaut pas renonciation à celui-ci.",
        "Les présentes Conditions sont rédigées en japonais, avec une traduction en anglais et une traduction en français. En cas de divergence, la version japonaise prévaut.",
      ] },
      { h: "15. Droit applicable", p: [
        "Les présentes Conditions sont régies par le droit japonais.",
      ] },
      { h: "16. Contact", p: [
        "Questions et signalements de bugs : " + CONTACT,
      ] },
    ],
  },
};

const privacy = {
  ja: {
    title: 'プライバシーポリシー',
    intro: 'アプリ「イベント予定帳」（以下「本アプリ」）での情報の扱いを説明します。本アプリが扱う情報は、この端末に保存されます。',
    sections: [
      { h: '1. 集めない情報', p: [
        [
          '会員登録・ログインはありません。氏名、メールアドレス、電話番号を求めません。',
          '広告、アクセス解析、行動の追跡（トラッキング）はありません。そのための部品（SDK）も入っていません。',
          '位置情報、連絡先、カメラ、マイクは使いません。写真は、お気に入りのアイコンにするために利用者が自分で選んだものだけを読み取ります（下の「2」）。',
        ],
      ] },
      { h: '2. 端末の中に保存する情報', p: [
        '次の情報は、この端末（本アプリ専用の保存領域）に保存されます。',
        [
          'お気に入りに登録した X のアカウント名と表示名、そのアカウントのアイコン（プロフィール画像）を小さくしたもの、そのアカウントのプロフィールの文章（グループとメンバーを見分けるために使います）、そのアカウントの投稿に出てくるほかの X のアカウント（リポストまたは引用された投稿の投稿者、投稿の中に @ で書かれたアカウント）のアカウント名・表示名・プロフィールの文章の一部（追加の候補として表示するために使います）、グループの設定、利用者が自分で入力したアカウント名（利用者が付けた表示名、アイコンの色、アイコンに選んだ写真を小さくしたもの、予定を非表示にする設定を含みます）',
          '投稿から読み取った予定（日付、時間、会場、料金、投稿の文章、画像から読み取った文字、画像のアドレス、元の投稿へのリンク）',
          '手で直した内容、メモ、表示しないようにした予定、自分で追加した予定',
          '設定（言語、カレンダー、通知）、Googleカレンダーに追加した印',
        ],
        '端末自体のバックアップ（iCloud や Google のバックアップ）を使っている場合、端末の設定に従って、これらがそのバックアップに含まれることがあります。これは利用者と Apple または Google との間の機能で、開発者は関与しません。',
      ] },
      { h: '3. 外部への通信', p: [
        '本アプリが通信する相手は、次の3つです。通信は端末から直接行われます。',
        [
          'api.fxtwitter.com、api.vxtwitter.com：利用者が指定したアカウントの公開投稿を読むとき（アカウントを入力したとき、更新したとき）',
          'pbs.twimg.com：投稿に付いている画像の中の文字を読み取るとき（投稿の画像は表示しません）と、お気に入りに登録した X のアカウントのアイコンを取得するとき（アカウントごとに1回。X でアイコンが変わったときは、もう1回）',
        ],
        'これらの通信では、インターネットの通信で一般に伝わる情報（IPアドレス、端末やアプリの種類など）と、読みたいアカウントの名前が、相手のサービスに伝わります。本アプリは、利用者を識別するための番号などを付け加えません。各サービスでの情報の扱いは、それぞれのサービスの方針に従います。',
        '機内モードなど通信できないときは、端末に保存済みの予定を表示します。',
      ] },
      { h: '4. 画像の文字の読み取り', p: [
        '画像の中の文字は、本アプリに同梱した読み取りエンジンが、端末の中で読み取ります。',
      ] },
      { h: '5. Googleカレンダーとカレンダーファイル', p: [
        '「Googleカレンダーに追加」を押すと、その予定の内容（題名、日時、場所、出演者、メモ（投稿の文章、または利用者が書き直したもの）、元の投稿へのリンク）を入れたリンクで、Google のページ（またはアプリ）が開きます。利用者がそこで保存すると、予定は利用者の Google アカウントに保存され、Google のプライバシーポリシーが適用されます。本アプリは Google にログインせず、利用者の Google カレンダーを読むこともありません。',
        'カレンダーファイル（.ics）は端末の中で作られ、利用者が選んだアプリや保存先に渡されます。',
      ] },
      { h: '6. 通知', p: [
        'リマインダーは、端末が自分で出す通知（ローカル通知）です。お知らせする日と時刻は、設定で選べます。通知の許可は、利用者がリマインダーをオンにしたときにだけ求めます。',
      ] },
      { h: '7. バックアップのファイル', p: [
        'バックアップのファイルは、利用者が「バックアップを書き出す」を押したときにだけ端末の中で作られ、利用者が選んだ場所に保存されます。中身は上の「2」の情報です。',
      ] },
      { h: '8. データの削除', p: [
        '設定の「この端末のデータをすべて消す」、または本アプリの削除で、端末の中のデータは消えます。Googleカレンダーに追加した予定や、書き出したファイルは、利用者が置いた場所でご自身で削除してください。',
      ] },
      { h: '9. お子さまの利用', p: [
        '本アプリは、どなたの個人情報も集めません。13歳未満のお子さまに向けて作られたものではありません。',
      ] },
      { h: '10. 責任について', p: [
        '本アプリが扱う情報（個人情報を含みます）の漏えい、流出、消失、破損、第三者による取得や悪用などについて、開発者は一切の責任を負いません。くわしくは、利用規約の「想定されるリスク」と「免責事項」をお読みください。',
      ] },
      { h: '11. このポリシーの変更', p: [
        'このポリシーは、アプリの更新とあわせて変更することがあります。変更後の内容は、本アプリの中に表示します。',
      ] },
      { h: '12. 連絡先', p: ['お問い合わせ：' + CONTACT] },
    ],
  },
  en: {
    title: 'Privacy Policy',
    intro: 'This policy says how the app "EventX" (イベント予定帳; the "App") handles information. What the App handles is kept on this device.',
    sections: [
      { h: '1. What is not collected', p: [
        [
          'There is no registration and no sign-in. The App does not ask for your name, e-mail address or phone number.',
          'There are no ads, no analytics and no tracking, and no components (SDKs) for them are included.',
          "The App does not use your location, contacts, camera or microphone. Of your photos it reads only the ones you choose yourself as a favorite's icon (see 2 below).",
        ],
      ] },
      { h: '2. What is kept on your device', p: [
        "The following is kept on this device (in the App's own storage).",
        [
          'The names of the X accounts you keep as favorites, a small copy of each such account\'s icon (profile picture), the words of each such account\'s profile (used to tell a group and its members), the other X accounts that appear in each such account\'s posts (the authors of the posts it reposted or quoted, and the accounts its posts name with an @): their account names, their names and a part of their profiles\' words (used to show them as accounts you may add), your groups, and the account names you typed yourself (including a name you gave one, the color of its icon, a small copy of a photo you chose as its icon, and whether you hid its events)',
          'The events read from posts (day, times, place, price, the post\'s words, the words read from its pictures, the addresses of its pictures, the link to the original post)',
          'Your corrections, your notes, the events you hid and the events you added yourself',
          'Your settings (language, calendar, reminders) and the marks of what you added to Google Calendar',
        ],
        "If you use your device's own backup (iCloud or Google backup), this data may be included in that backup according to your device's settings. That is a matter between you and Apple or Google; the developer has no part in it.",
      ] },
      { h: '3. Connections to the outside', p: [
        'The App connects to these three hosts. The connections are made directly from your device.',
        [
          'api.fxtwitter.com and api.vxtwitter.com: when the public posts of an account you named are read (when you enter an account, or refresh)',
          'pbs.twimg.com: when the words in the pictures attached to posts are read (the pictures of posts are not shown), and when the icon of an X account you keep as a favorite is fetched (once for an account, and once more when its icon on X has changed)',
        ],
        'With these connections, what any internet connection carries (your IP address, the kind of device and app) and the name of the account to be read reach those services. The App adds no number or other identifier of its own. How each service treats that information is governed by its own policy.',
        'Without a connection (in flight mode, for one), the App shows the events already kept on your device.',
      ] },
      { h: '4. Reading the words in pictures', p: [
        'The words in a picture are read on your device by an engine that is part of the App.',
      ] },
      { h: '5. Google Calendar and calendar files', p: [
        'When you press "Add to Google Calendar", Google\'s page (or app) opens through a link that carries the event (its title, day and time, place, performers, its memo (the post\'s words, or what you wrote in their place) and the link to the original post). If you save it there, the event is kept in your Google account under Google\'s privacy policy. The App does not sign in to Google and never reads your Google Calendar.',
        'A calendar file (.ics) is made on your device and handed to the app or place you choose.',
      ] },
      { h: '6. Reminders', p: [
        'Reminders are local notifications given by your device itself. You choose the day and the time of each in Settings. Permission for notifications is asked only when you turn reminders on.',
      ] },
      { h: '7. Backup files', p: [
        'A backup file is made on your device only when you press "Write a backup", and is saved where you choose. It holds the data listed under 2 above.',
      ] },
      { h: '8. Erasing your data', p: [
        '"Erase everything on this device" in Settings, or deleting the App, erases the data on the device. Events you added to Google Calendar and files you wrote out stay where you put them; please delete them there yourself.',
      ] },
      { h: '9. Children', p: [
        "The App collects nobody's personal information. It is not directed at children under 13.",
      ] },
      { h: '10. Responsibility', p: [
        'The developer bears no responsibility whatsoever for a leak, disclosure, loss or damage of the information the App handles (personal information included), or for its being obtained or misused by third parties. See "Risks" and "Disclaimer" in the Terms of Use.',
      ] },
      { h: '11. Changes to this policy', p: [
        'This policy may change together with an update of the App. The changed policy is shown in the App.',
      ] },
      { h: '12. Contact', p: ['Questions: ' + CONTACT] },
    ],
  },
  fr: {
    title: "Politique de confidentialité",
    intro: "Cette politique indique comment l'application « EventX » (イベント予定帳 ; l'« Application ») traite les informations. Ce que l'Application traite est conservé sur cet appareil.",
    sections: [
      { h: "1. Ce qui n'est pas collecté", p: [
        [
          "Il n'y a ni inscription ni identification. L'Application ne demande ni votre nom, ni votre adresse e-mail, ni votre numéro de téléphone.",
          "Il n'y a ni publicité, ni mesure d'audience, ni pistage, et aucun composant (SDK) servant à cela n'est inclus.",
          "L'Application n'utilise ni votre position, ni vos contacts, ni votre appareil photo, ni votre micro. Parmi vos photos, elle ne lit que celles que vous choisissez vous-même comme icône d'un favori (voir le point 2 ci-dessous).",
        ],
      ] },
      { h: "2. Ce qui est conservé sur votre appareil", p: [
        "Les informations suivantes sont conservées sur cet appareil (dans l'espace de stockage propre à l'Application).",
        [
          "Les noms des comptes X que vous gardez en favoris, une petite copie de l'icône (photo de profil) de chacun de ces comptes, les mots du profil de chacun d'eux (utilisés pour reconnaître un groupe et ses membres), les autres comptes X qui apparaissent dans les publications de chacun d'eux (les auteurs des publications qu'il a republiées ou citées, et les comptes que ses publications nomment avec un @) : leurs noms de compte, leurs noms et une partie des mots de leurs profils (utilisés pour les proposer comme comptes à ajouter), vos groupes, et les noms de compte que vous avez saisis vous-même (y compris un nom que vous avez donné à l'un d'eux, la couleur de son icône, une petite copie d'une photo choisie comme son icône, et le fait que vous avez masqué ses événements)",
          "Les événements lus dans les publications (jour, horaires, lieu, prix, mots de la publication, mots lus sur ses images, adresses de ses images, lien vers la publication d'origine)",
          "Vos corrections, vos mémos, les événements que vous avez masqués et les événements que vous avez ajoutés vous-même",
          "Vos réglages (langue, calendrier, rappels) et les marques de ce que vous avez ajouté à Google Agenda",
        ],
        "Si vous utilisez la sauvegarde propre à votre appareil (sauvegarde iCloud ou Google), ces données peuvent figurer dans cette sauvegarde selon les réglages de votre appareil. C'est une affaire entre vous et Apple ou Google ; le développeur n'y prend aucune part.",
      ] },
      { h: "3. Connexions vers l'extérieur", p: [
        "L'Application se connecte à ces trois hôtes. Les connexions se font directement depuis votre appareil.",
        [
          "api.fxtwitter.com et api.vxtwitter.com : quand les publications publiques d'un compte que vous avez indiqué sont lues (quand vous saisissez un compte, ou que vous actualisez)",
          "pbs.twimg.com : quand les mots des images jointes aux publications sont lus (les images des publications ne sont pas affichées), et quand l'icône d'un compte X que vous gardez en favori est récupérée (une fois par compte, et une fois de plus quand son icône sur X a changé)",
        ],
        "Avec ces connexions, ce que transporte toute connexion à Internet (votre adresse IP, le type d'appareil et d'application) et le nom du compte à lire parviennent à ces services. L'Application n'ajoute aucun numéro ni aucun autre identifiant qui lui soit propre. La façon dont chaque service traite ces informations relève de sa propre politique.",
        "Sans connexion (en mode avion, par exemple), l'Application affiche les événements déjà conservés sur votre appareil.",
      ] },
      { h: "4. Lecture des mots dans les images", p: [
        "Les mots d'une image sont lus sur votre appareil par un moteur qui fait partie de l'Application.",
      ] },
      { h: "5. Google Agenda et fichiers d'agenda", p: [
        "Quand vous appuyez sur « Ajouter à Google Agenda », la page (ou l'application) de Google s'ouvre par un lien qui porte l'événement (son titre, son jour et son heure, son lieu, ses artistes, son mémo (les mots de la publication, ou ce que vous avez écrit à leur place) et le lien vers la publication d'origine). Si vous l'y enregistrez, l'événement est gardé dans votre compte Google selon la politique de confidentialité de Google. L'Application ne s'identifie pas auprès de Google et ne lit jamais votre Google Agenda.",
        "Un fichier d'agenda (.ics) est créé sur votre appareil et remis à l'application ou à l'emplacement que vous choisissez.",
      ] },
      { h: "6. Rappels", p: [
        "Les rappels sont des notifications locales données par votre appareil lui-même. Vous choisissez le jour et l'heure de chacun dans les Réglages. L'autorisation des notifications n'est demandée que lorsque vous activez les rappels.",
      ] },
      { h: "7. Fichiers de sauvegarde", p: [
        "Un fichier de sauvegarde n'est créé sur votre appareil que lorsque vous appuyez sur « Exporter une sauvegarde », et il est enregistré à l'emplacement que vous choisissez. Il contient les données énumérées au point 2 ci-dessus.",
      ] },
      { h: "8. Effacer vos données", p: [
        "« Tout effacer sur cet appareil », dans les Réglages, ou supprimer l'Application, efface les données de l'appareil. Les événements que vous avez ajoutés à Google Agenda et les fichiers que vous avez exportés restent là où vous les avez mis ; veuillez les supprimer vous-même à cet endroit.",
      ] },
      { h: "9. Enfants", p: [
        "L'Application ne collecte les informations personnelles de personne. Elle ne s'adresse pas aux enfants de moins de 13 ans.",
      ] },
      { h: "10. Responsabilité", p: [
        "Le développeur n'assume aucune responsabilité, de quelque nature que ce soit, en cas de fuite, de divulgation, de perte ou d'altération des informations que l'Application traite (y compris les informations personnelles), ni en cas d'obtention ou d'utilisation abusive de celles-ci par des tiers. Voir « Risques » et « Clause de non-responsabilité » dans les Conditions d'utilisation.",
      ] },
      { h: "11. Modification de cette politique", p: [
        "Cette politique peut changer avec une mise à jour de l'Application. La politique modifiée est affichée dans l'Application.",
      ] },
      { h: "12. Contact", p: ["Questions : " + CONTACT] },
    ],
  },
};

const how = {
  ja: {
    title: 'アプリ',
    intro: 'このアプリは、アプリ本体に画面とプログラムをすべて入れてあります。ウェブサイトを表示しているのではないので、機内モードでも起動し、保存済みの予定を見たり、直したりできます。',
    sections: [
      { h: '通信しなくてもできること', p: [[
        '保存済みの予定を見る（今日・カレンダー・今後のイベント一覧）',
        '予定を手で直す、メモを書き直す、表示しないようにする（どれも元に戻せます）',
        'カレンダーファイル（.ics）やバックアップを書き出す・読み込む',
        'リマインダーの通知を受け取る（お知らせする日と時刻は、設定で選べます）',
        '言語・カレンダーの切り替え（日本の祝日・アメリカの祝日は、端末の中で計算しています）',
      ]] },
      { h: '通信が必要なこと', p: [[
        'アカウントの最新の投稿を読む（api.fxtwitter.com、答えないときは api.vxtwitter.com）',
        '投稿の画像の文字を読む（pbs.twimg.com。画像は表示しません。文字の読み取りは端末の中）',
        'お気に入りに登録した X のアカウントのアイコンを取得する（pbs.twimg.com。小さくしたものをこの端末に保存し、次からは通信なしで表示します）',
        'Googleカレンダーのページや、元の投稿、チケットのページを開く（ブラウザで開きます）',
      ]] },
      { h: 'データが残るしくみ', p: [
        'データは、端末のアプリ専用の保存領域に書き込みます。ブラウザの保存領域（一定期間で消えることがあります）は使いません。',
        'さらに残しておきたいときは、次の2つが使えます。どちらも、このアプリのデータを消しても残ります。',
        [
          'Googleカレンダーに追加：予定は Google 側に残ります。',
          'バックアップを書き出す：お気に入りと予定をまるごとファイルにして、好きな場所に保管できます。',
        ],
      ] },
      { h: '読み取りのきまり', p: [[
        '読むのは、名前を入力したアカウントだけです。検索や、検索の予想表示はありません。',
        '一度に読むのは2件ずつ、間を0.5秒あけます。30分以内に読んだアカウントは、自動では読み直しません。',
        '読めなかったときは、前に読めた内容をそのまま表示します。作り物は出しません。',
      ]] },
    ],
  },
  en: {
    title: 'App',
    intro: 'Every screen and all the code of this app are inside the app itself. It is not showing a website, so it starts in flight mode, and what is kept can be seen and corrected there.',
    sections: [
      { h: 'What works without a connection', p: [[
        'Seeing the events that are kept (Today, Calendar, All coming events)',
        'Correcting an event by hand, rewriting its memo, hiding it (each can be undone)',
        'Writing and reading calendar files (.ics) and backups',
        'Getting reminders (you choose the day and the time in Settings)',
        'Changing the language and the calendar (the holidays of Japan and of the United States are worked out on the device)',
      ]] },
      { h: 'What needs a connection', p: [[
        "Reading an account's latest posts (api.fxtwitter.com, or api.vxtwitter.com when that does not answer)",
        "Reading the words in a post's pictures (pbs.twimg.com; the pictures are not shown, and the reading itself is done on the device)",
        "Fetching the icon of an X account you keep as a favorite (pbs.twimg.com; a small copy is kept on this device and shown without a connection from then on)",
        'Opening Google Calendar, the original post or a ticket page (they open in your browser)',
      ]] },
      { h: 'How your data stays', p: [
        "Data is written to the app's own storage on the device, not to a browser's storage (which may be cleared after a while).",
        'To keep it further, there are two ways. Both outlast erasing this app\'s data.',
        [
          'Add to Google Calendar: the event stays with Google.',
          'Write a backup: your favorites and events as one file, kept wherever you like.',
        ],
      ] },
      { h: 'The rules of reading', p: [[
        'Only the accounts you name are read. There is no search and there are no search suggestions.',
        'Two reads at a time, half a second apart. An account read within half an hour is not read again by itself.',
        'What cannot be read is said to be unread, and what was read before stays. Nothing is made up.',
      ]] },
    ],
  },
  fr: {
    title: "Application",
    intro: "Tous les écrans et tout le code de cette application se trouvent dans l'application elle-même. Elle n'affiche pas un site web : elle démarre donc en mode avion, et ce qui est conservé peut y être consulté et corrigé.",
    sections: [
      { h: "Ce qui fonctionne sans connexion", p: [[
        "Voir les événements conservés (Aujourd'hui, Calendrier, Tous les événements à venir)",
        "Corriger un événement à la main, réécrire son mémo, le masquer (chaque action peut être annulée)",
        "Exporter et importer des fichiers d'agenda (.ics) et des sauvegardes",
        "Recevoir des rappels (vous choisissez le jour et l'heure dans les Réglages)",
        "Changer de langue et de calendrier (les jours fériés du Japon et des États-Unis sont calculés sur l'appareil)",
      ]] },
      { h: "Ce qui demande une connexion", p: [[
        "Lire les dernières publications d'un compte (api.fxtwitter.com, ou api.vxtwitter.com quand celui-ci ne répond pas)",
        "Lire les mots des images d'une publication (pbs.twimg.com ; les images ne sont pas affichées, et la lecture elle-même se fait sur l'appareil)",
        "Récupérer l'icône d'un compte X que vous gardez en favori (pbs.twimg.com ; une petite copie est conservée sur cet appareil et affichée ensuite sans connexion)",
        "Ouvrir Google Agenda, la publication d'origine ou une page de billetterie (elles s'ouvrent dans votre navigateur)",
      ]] },
      { h: "Comment vos données restent", p: [
        "Les données sont écrites dans l'espace de stockage propre à l'application, sur l'appareil, et non dans le stockage d'un navigateur (qui peut être effacé au bout d'un certain temps).",
        "Pour les garder plus longtemps, il existe deux moyens. Tous deux résistent à l'effacement des données de cette application.",
        [
          "Ajouter à Google Agenda : l'événement reste chez Google.",
          "Exporter une sauvegarde : vos favoris et vos événements dans un seul fichier, gardé où vous voulez.",
        ],
      ] },
      { h: "Les règles de lecture", p: [[
        "Seuls les comptes que vous indiquez sont lus. Il n'y a ni recherche ni suggestions de recherche.",
        "Deux lectures à la fois, à une demi-seconde d'intervalle. Un compte lu il y a moins d'une demi-heure n'est pas relu automatiquement.",
        "Ce qui ne peut pas être lu est signalé comme non lu, et ce qui a été lu auparavant reste. Rien n'est inventé.",
      ]] },
    ],
  },
};

const licenses = {
  ja: {
    title: 'ライセンス',
    intro: 'このアプリには、次のオープンソースソフトウェアが入っています。どれもアプリ本体に同梱しており、実行時に外部から読み込むことはありません。',
    sections: [
      { h: 'tesseract.js 7.0.0 / tesseract.js-core 6.1.2', p: ['画像の文字を端末の中で読み取るエンジン。Apache License 2.0。© Tesseract.js contributors'] },
      { h: 'tessdata（日本語の学習データ）', p: ['@tesseract.js-data/jpn 1.0.0（tesseract-ocr/tessdata）。Apache License 2.0。'] },
      { h: 'Capacitor 8 と公式プラグイン', p: ['アプリの土台（@capacitor/core、ios、android、app、filesystem、local-notifications、network、preferences、share）。MIT License。© Ionic / Capacitor contributors'] },
      { h: 'Apache License 2.0 / MIT License の全文', p: ['各ライセンスの全文は、このアプリのソースコード（https://github.com/Githitosh/app_event）の vendor/tesseract と node_modules に入っています。'] },
    ],
  },
  en: {
    title: 'Licenses',
    intro: 'This app includes the following open-source software. All of it is inside the app; nothing is loaded from outside when the app runs.',
    sections: [
      { h: 'tesseract.js 7.0.0 / tesseract.js-core 6.1.2', p: ['The engine that reads the words in pictures on the device. Apache License 2.0. © Tesseract.js contributors'] },
      { h: 'tessdata (Japanese data)', p: ['@tesseract.js-data/jpn 1.0.0 (tesseract-ocr/tessdata). Apache License 2.0.'] },
      { h: 'Capacitor 8 and its official plugins', p: ["The app's foundation (@capacitor/core, ios, android, app, filesystem, local-notifications, network, preferences, share). MIT License. © Ionic / Capacitor contributors"] },
      { h: 'Full text of the Apache License 2.0 and the MIT License', p: ["The full texts are in this app's source code (https://github.com/Githitosh/app_event), under vendor/tesseract and node_modules."] },
    ],
  },
  fr: {
    title: "Licences",
    intro: "Cette application comprend les logiciels open source suivants. Tous se trouvent dans l'application ; rien n'est chargé de l'extérieur quand l'application fonctionne.",
    sections: [
      { h: "tesseract.js 7.0.0 / tesseract.js-core 6.1.2", p: ["Le moteur qui lit les mots des images sur l'appareil. Apache License 2.0. © Tesseract.js contributors"] },
      { h: "tessdata (données japonaises)", p: ["@tesseract.js-data/jpn 1.0.0 (tesseract-ocr/tessdata). Apache License 2.0."] },
      { h: "Capacitor 8 et ses extensions officielles", p: ["La base de l'application (@capacitor/core, ios, android, app, filesystem, local-notifications, network, preferences, share). MIT License. © Ionic / Capacitor contributors"] },
      { h: "Texte intégral de l'Apache License 2.0 et de la MIT License", p: ["Les textes intégraux se trouvent dans le code source de cette application (https://github.com/Githitosh/app_event), dans vendor/tesseract et node_modules."] },
    ],
  },
};

export const PAGES = { terms, privacy, how, licenses };
export const DATED = ['terms', 'privacy'];
