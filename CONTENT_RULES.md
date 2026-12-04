# 語彙・語句コンテンツ作成ルール

この文書は、単語・コロケーション・イディオム・例文を追加・修正するときの基準です。アプリの表示、クイズ生成、音声、辞書の件数表示と一致させます。追加・変更のたびに、この文書全体を確認してから作業します。

## 1. 件数とデータの責務

- 単語は次の12個のJSONを統合して管理する。vocabulary.json、vocabulary-extra.json、vocabulary-more.json、vocabulary-final.json、vocabulary-expansion.json、vocabulary-expansion-2.json、vocabulary-expansion-3.json、vocabulary-expansion-4.json、vocabulary-expansion-5.json、vocabulary-expansion-6.json、vocabulary-expansion-7.json、vocabulary-expansion-8.json。現在は合計1550語。
- Level 1〜4は基礎・標準語彙、Level 5は大学入試共通テストレベルを目安とする。Level 6は国公立大学二次試験レベル〜英検準1級、Level 7は英検準1級〜英検1級、Level 8は英検1級の上級レベルを目安とする。試験の公式対応を保証するものではなく、学習上の目安として運用する。
- 語句問題は phraseCatalog.ts と5つの拡張カタログを allPhraseCatalog で統合して管理する。現在は単語1550語とは別に300問。
- 辞書には「単語」「語句」の2タブがあり、語句タブで300問すべてを直接確認できる。語句を単語カード内だけに頼らない。
- 単語の例文は `src/data/exampleResolver.ts` の `getWordExamples()` で統合する。画面やクイズ側で個別に配列を組み立てない。
  - JSONの `entry.examples`: 各単語の基本例文。
  - `exampleCatalog.ts`: 旧データに直接例文がない単語を補う旧例文。
  - `exampleRevisionCatalog.ts` / `exampleRevisionExtra.ts`: 既存の先頭例文を、より自然で別の用法の例文へ差し替える編集レイヤー。
  - `exampleSupplementA.ts`〜`E.ts`: 既存500語のレビュー済み追加例文。
  - `exampleThirdCatalog.ts`: 複数の意味・用法がある既存語の3つ目の例文。
  - exampleDiversityRevision.ts: 例文1・例文2が同じ構文や同じ場面になった場合に、別用法の例文へ差し替えるレビュー済みレイヤー。
  - vocabulary-expansion-3.json: Level 6〜8の追加単語200語。発音記号、英語定義、2例文以上をデータ内に持つ。
  - vocabulary-expansion-4.json: Level 6〜8の追加単語200語。発音記号、英語定義、2例文以上をデータ内に持つ。
  - vocabulary-expansion-5.json: Level 5の追加単語100語。
  - vocabulary-expansion-6.json: Level 6の追加単語100語。
  - vocabulary-expansion-7.json: Level 7の追加単語100語。
- vocabulary-expansion-8.json: Level 5の必修語30語とLevel 6の必修語20語。すべてに米国英語の発音記号、英語定義、自然な日本語訳付き例文を2つ以上収録する。意味や用法が複数ある語は3例文以上にする。
  - expansion-5〜7の新規データも発音記号・英語定義・自然な日本語訳付きの例文を最低2つ持ち、複数の意味・品詞・用法を例示する項目は3つ以上持つ。例文は語形を含め、空所問題で実際に問える見出し語またはその活用形を含める。
- `clozeChoiceOverrides.ts`: 文脈上の別解を排除する必要がある単語空所補充のレビュー済み選択肢。
- `meaningChoiceOverrides.ts`: reviewed Japanese-meaning choices for cases where an automatically selected distractor shares a Japanese sense with the answer.
- 語句の例文は `getPhraseExamples()` で統合する。
  - phraseCatalog.ts / phraseCatalogExpansion.ts / phraseCatalogExpansion2.ts / phraseCatalogExpansion3.ts, phraseCatalogExpansion4.ts: 基本例文。
  - phraseCatalogExpansion5.ts: Level 5〜6の重要表現を追加する50問。ことわざ・格言も、実際の用法が自然で一意に問える場合に採用する。
  - phraseExampleCatalog.ts / phraseExampleExpansion.ts / phraseExampleExpansion2.ts / phraseExampleExpansion3.ts, phraseExampleExpansion4.ts / phraseExampleExpansion5.ts: 追加例文。
  - `phraseExampleRevision.ts` / `phraseExampleRevision2.ts`: 基本例文と同じ文になった追加例文や、最終レビューで語法を直した例文を別用例へ差し替える編集レイヤー。
  - `phraseChoiceOverrides.ts`: `from/against`、`fill out/fill in` のように、選択肢自体が文法的に成立する語句問題のレビュー済み選択肢。

## 2. 単語データ

`VocabularyEntry` の必須確認項目は次のとおり。

- `id` と `lemma` はそれぞれ一意にする。`lemma` は見出し語の基本形にする。
- level は1〜8。Level 5は common-test、Level 6は second-exam と eiken-pre1、Level 7は eiken-pre1 と eiken-1、Level 8は eiken-1 と advanced など、対象レベル・分野が分かるタグを付ける。
- `senses[0]` は主要な品詞・日本語訳にする。英語定義は短く自然な辞書的英文にし、見出し語を循環的に説明しない。
- 発音記号は米国英語を優先する。JSONにない場合は `pronunciationCatalog.ts` に追加し、アプリ起動後の全単語に発音記号がある状態にする。
- コロケーション／イディオムを単語側にも登録する場合、表現・意味・例文の主語と用法が自然であることを確認する。
- 多義語・品詞違いがある単語は `senses` に用法を分ける。`senses.length > 1` の単語は最低3例文にする。

### レベル設計と今後の拡張ルール

- Level 5の共通テスト語彙とLevel 6〜8の上位語彙は同じ配列で管理するが、levelとタグで必ず区別する。上位語彙には `advanced-secondary`、`eiken-pre1`、`eiken-1` など、出典・対象レベルが分かるタグを付ける。
- 同じ語の難しい意味を追加するときは、既存の `senses` に追加し、例文をその意味専用にする。単語を重複登録しない。
- 新しい試験レベルを追加するときは、件数だけでなく、抽象語・学術語・社会問題・自然科学・読解頻出語などの分野の偏りを点検する。
- 発音記号・品詞・英語定義・日本語訳・例文がそろわない語は、登録件数に含めない。

## 3. 例文

### 必須条件

- `getWordExamples(entry)` の結果が、すべての単語で最低2例文になるようにする。
- 複数の意味・品詞・一般的な使われ方がある単語は最低3例文にする。例文ごとに意味・品詞・場面のどれを示すかを確認する。
- 複数の意味・使われ方がある単語・語句では、2例文で止めず、最低3例文を用意する。3例目は別の意味、品詞、定型表現、または実際によく使われる場面を示すものにする。
- 英文は対象語が実際の意味・品詞で使われる自然な文にする。
- 日本語は英文全体の自然で忠実な訳にする。英文に書かれていない状況・研究目的・評価内容を補わず、英語の主語・動詞・目的語・修飾関係を訳に反映する。
- 日本語訳に見出し語の辞書的意味を引用符で埋め込み、英文の内容を訳さない方法は禁止する。例：`The researchers chose to enervate the heat.` に対し「『弱らせる』働きが起きる条件を調べた」としない。英文自体を自然な用例へ直し、その文全体を訳す。
- 語義を例文に当てはめたとき、主語がその動作を行えるか、目的語と補語が語法に合うか、文の出来事が意味として成立するかを確認する。見出し語だけを差し替えた品詞別テンプレートは採用せず、語ごとの自然な連語・項構造を使う。
- `clozeTarget` を持つ例文では、その活用形が英文中に実際に現れること。例：`identify` に対して `identified`。
- `exampleCatalog` 由来の旧例文は `clozeTarget` を持たない場合があるため、クイズ生成側が基本形・活用形を検出する。新規例文には可能な限り `clozeTarget` を明示する。
- `The word "..." is useful in context.`、`This example shows how to use ...` などの仮テンプレートは禁止する。
- 見出し語を不自然な目的語に置いただけの文は禁止する。単語固有の意味・用法が分かる文にする。
- ことわざ、名言、定着した比喩表現がその語の意味・用法を自然に示す場合は、優先して採用する。ただし、出典不明の引用を無理に作らない。
- ことわざ、名言・格言、日常的によく使う比喩表現は、対象語の意味・用法を正確に示せる場合に積極的に採用する。単なる飾りとして使わず、英文と日本語訳の自然さ、出典の確かさ、学習上の有用性を確認する。

### 複数例文の差別化

- 例文1・例文2は、単語だけを置き換えたり、後ろに説明を足しただけにしない。
- 一方の例文が他方の短文に語句を足しただけになっていないか、共通する主語・述語・構文・場面を確認する。共通前半が長く続く場合も別用例として不十分とみなし、別の主語・場面・品詞・意味へ作り直す。
- 主語、場面、対象、時間、場所、結果、または意味・品詞の少なくとも複数を変える。
- 例：次の組み合わせは不可。

  - `The campaign targets young adults.`
  - `The campaign targets young drivers who are new to the city.`

- 上記のような場合は、詳しい方を残し、短い方を別場面の文に差し替える。
- 例文を追加したら、辞書では全例文、クイズ回答後では全例文が表示されることを確認する。表示名は `例文1`、`例文2`、`例文3` の形式にする。

### 空所補充

- 生成後の出題文には `_____` がちょうど1つ残ること。
- `clozeTarget` が活用形の場合、表示上はその実際の語形を空欄にする。正解判定は内部の見出し語・選択肢IDで行う。
- 単語の空所補充では、4選択肢を空欄の語形にそろえる。たとえば `absorbed` が正解なら、選択肢は `absorbed`、`assigned`、`inspected`、`published` のようにすべて過去形にする。三単現・`-ing`・不規則変化も同様にそろえる。
- 選択肢の活用は `src/quiz/inflection.ts` の共通処理で行い、規則変化だけでなく不規則変化と綴り変化を扱う。例文の `clozeTarget` と生成結果が一致するかをテストする。
- 回答後は、活用形と見出し語が異なる選択肢に限り `absorbed（原形: absorb）` のように表示する。見出し語と同じ形なら注記しない。注記は音声読み上げテキストには含めない。
- 解答語の直前に `a` / `an` がある場合は、不定冠詞も空欄に含める。

  - 例文：`We need an alternative solution.`
  - 出題文：`We need _____ solution.`
  - 正解：`an alternative`

- a/anを含める処理で他の選択肢が文法的に明らかになる場合は、例文を変更するか、選択肢にも正しい冠詞を付ける。
- 空欄がない、複数ある、対象語が見つからない例文は採用しない。
- 正解以外の候補を実際に空欄へ入れて確認する。文法的に成立する同義語、句動詞、前置詞の別形、米英差（例：`different from/than`、`fill out/in`、`replace with/by`）が1つでもあれば、その候補を選択肢から外し、文脈を補うかレビュー済みオーバーライドを登録する。
- 「意味的には少し不自然だが文法的には成立する」候補も正解扱いになる。出題者の意図だけで不正解にせず、文そのものから1つに限定できるかを確認する。
- 活用形（過去形・三単現・過去分詞など）を空欄にする場合は、残った文に時制・数・態を判断できる自然な手掛かりを置き、4選択肢の語形もその手掛かりに対応させる。`_____d` や `(past tense)` のような人工的なヒントで補わない。

### 正解の一意性（全クイズ共通）

- 単語の意味選択、英単語選択、空所補充、語句・コロケーション・イディオムのいずれも、正解は必ず1つだけにする。
- 問題文と各選択肢を実際に組み合わせ、文法・語法・意味・自然さのすべてを確認する。正解以外が「やや不自然」でも、文法的かつ意味的に成立するなら別解とみなす。
- 同義語、近い意味の語、前置詞の別形、句動詞の別形、米英差、冠詞の違いだけで排除できる候補は選択肢に入れない。文脈で一意にできない場合は、選択肢を変更するか、出題文そのものを作り直す。
- 自動生成されたレベル近似の選択肢をそのまま信用しない。個別に確認した選択肢は、必要に応じて clozeChoiceOverrides.ts または phraseChoiceOverrides.ts に固定し、同じ曖昧さが再発しないテストを追加する。
- 「模範解答として最も自然」という理由だけで、他の成立する答えを不正解にしない。複数解答が成立した時点で、その問題は不採用または要修正とする。

## 4. コロケーション／イディオム

- 各IDは一意にする。基本60問、追加40問、追加50問を4つの拡張カタログに登録し、出題・辞書では allPhraseCatalog を使う。合計300問にする。
- 各問題は完成した `expression`、関連語 `word`、日本語訳、英語説明、例文を持つ。
- `prompt` は空欄をちょうど1つ含める。`answer` は完成した表現の空欄部分であること。
- 選択肢は4つ、テキストはすべて異なるものにする。複数語の答えも可とする（例：`down on`）。
- phraseMeaningCatalog.ts / phraseMeaningExpansion.ts / phraseMeaningExpansion2.ts / phraseMeaningExpansion3.ts, phraseMeaningExpansion4.ts / phraseMeaningExpansion5.ts: 4選択肢すべての意味。
- 例文の日本語訳は、語句の意味を括弧で足すのではなく、文全体を自然に訳す。
- 追加例文は phraseExampleCatalog.ts / phraseExampleExpansion.ts / phraseExampleExpansion2.ts / phraseExampleExpansion3.ts, phraseExampleExpansion4.ts / phraseExampleExpansion5.ts に登録し、英文・日本語訳・必要なら専用の prompt を持たせる。
- 語句の例文も、主語・場面・用法を変え、元の例文の単なる長文化や再掲にしない。
- 語句の分類は、前置詞を伴う定型表現、句動詞、慣用表現、一般的なコロケーションを含む。単なる任意の単語の組み合わせは登録しない。
- 通常のレベル近似選択肢で別解が成立する語句は、`phraseChoiceOverrides.ts` で4選択肢を明示し、正解以外はその文では成立しないものにする。修正後の選択肢にも4つの意味表示を持たせる。

## 5. クイズ・辞書・音声の表示仕様

- 辞書は初期状態では単語または語句の見出しだけを表示する。展開ボタンで発音記号、品詞、意味、定義、例文、日本語訳、音声を表示する。
- 単語カードは `.compact` で表示される場合がある。詳細を追加・変更するときは、`.compact .word-details` のCSSで詳細が隠れないことを確認する。
- クイズ回答前は、日本語の選択肢訳と、問題・選択肢・英文の発音ボタンを表示しない。
- 回答後は、英単語・英文・英語定義の発音を表示する。日本語は読み上げない。
- 音声は `en-US` を優先し、英語音声がない場合に他言語へフォールバックしない。
- クイズ解説の例文は、英文と日本語訳を別行にし、`例文1`、`例文2` のように番号を付ける。
- お気に入りは単語ID、語句は `phrase:<phraseId>` の形式で保存する。
- お気に入りは複数のグループに分類できる。保存先は `vocab-app-favorite-groups` とし、各グループは一意なID・表示名・単語IDまたは `phrase:<phraseId>` の配列を持つ。
- 初期グループは「お気に入り1」「お気に入り2」「お気に入り3」「苦手1」「苦手2」「難関1」「難関2」の7つとし、それぞれ異なる星色を持つ。ユーザーはプルダウンからグループの追加・名前変更・削除ができる。名前を変えても色と登録項目は維持する。既存の旧お気に入り保存データは失わず、「お気に入り1」へ移行する。
- 辞書ではグループを選択して表示を絞り込める。各カードの星位置にあるお気に入りドロップダウンでグループごとの登録・解除を行い、1つの項目を複数グループへ登録できる。辞書のグループ絞り込みプルダウンからもグループの追加・名前変更・削除を行える。カード上の星は登録先グループの色で示し、複数グループ登録時は登録色を併記する。選択が「すべて」の場合は既定の1つ目のグループを対象にする。

## 6. 追加・レビュー手順

1. この文書を最初から最後まで読む。
2. 単語は適切な vocabulary JSON、語句は基本または拡張カタログに登録する。
3. 品詞、日本語訳、英語定義、発音記号、最低2例文をそろえる。多義語は最低3例文にする。
4. 例文ごとに英文の語法・主語と目的語の意味関係を確認し、その英文を忠実に表す自然な日本語訳、`clozeTarget`、活用形、冠詞、句読点を確認する。語義を引用符で埋めた訳や、英文にない状況を補った訳は差し戻す。
5. 例文同士が別場面・別用法になっているか確認する。長い文を短い文に足しただけなら作り直す。
6. 語句は4選択肢の意味、空欄1つ、追加例文、語句の分類を確認し、4選択肢を実際に代入して別解がないか確認する。必要なら `phraseChoiceOverrides.ts` を更新する。 正解が1つに絞れない問題は公開しない。
7. 辞書の単語タブ・語句タブで、折りたたみ状態と展開状態を確認する。
8. クイズで回答前／回答後の訳・音声・例文表示を確認する。
9. `pnpm.cmd run test` と `pnpm.cmd run build` を実行する。
10. 問題がなければ、件数・データ構造・ルール文書を同じコミットに含める。

## 7. 自動チェック

テストでは少なくとも次を検証する。

- 単語1550語、ID・見出し語の重複なし。現在の目安はLevel 5が365語、Level 6が255語、Level 7が270語。追加時は対象レベルをデータと件数監査の両方で確認する。
- 1550語すべてに発音記号と英語定義がある。
- 1550語すべての統合済み例文が2つ以上あり、複数意味語は3つ以上ある。
- 例文に空欄・日本語訳不足・仮テンプレートの問題がない。
- 品詞別の共通英文骨格や、辞書的意味を引用符で差し込んだ日本語訳が残っていない。例文の英文と日本語訳が同じ出来事・意味を表す。
- 例文ペアの内容語がほぼ同じになるケースを検出する。
- 例文ペアの構文骨格と共通する内容語を確認し、短文への説明追加型や同じ主語・述語のペアを検出する。
- 300語句、語句ID、空欄1つ、4選択肢、選択肢意味、追加例文を検証する。
- クイズ生成後の全空所補充問題に `_____` がちょうど1つあり、実際に空欄にした語形と4選択肢の活用形が一致する。
- `clozeAmbiguity.test.ts` で、レビュー済み単語・語句の選択肢が指定どおりで、正解が1つだけであることを検証する。
- `clozeInflection.test.ts` で、過去形・三単現・`-ing`・不規則変化の全選択肢が同じ語形になり、回答後の原形表示に必要な情報が保持されることを検証する。
- 全クイズ形式について、各問題の選択肢を文脈へ代入したときに成立する候補が1つだけであることを、人手レビューとレビュー済みオーバーライドのテストで確認する。
- クイズ結果画面の全問題レビューで、各問題の回答状態・解説・お気に入りキーが保持されることを検証する。
- お気に入りグループの追加・名前変更・削除、旧お気に入りからの移行、複数グループへの同一項目登録、グループ別フィルターを検証する。
- 語句の追加例文が基本例文と同一でないことを検証する。
- TypeScriptの型チェックと本番ビルドが成功する。

自然さ、語法、意味の適切さは自動テストだけでは保証できないため、最終的に人間が英文と日本語訳を読む。

## 8. 追加時に提案するルール

- 追加語彙には、試験レベルだけでなく出典・分野タグを付け、将来「共通テスト」「二次試験」「英検準1級」「英検1級」を別々に絞り込めるようにする。
- 単語と語句の件数表示は、データファイルの数値を直接書かず、統合後の配列長から表示する。現在の1550／300対応でもこの方式を維持する。
- 例文作成時は、追加前に既存例文との内容語・主語・構造を比較し、追加後に自動類似度テストを実行する。
- 例文や語句を大きく追加する場合は、今回のように「基本データ」「追加データ」「編集・修正レイヤー」「共通Resolver」「自動テスト」を分離し、画面ごとの個別実装を増やさない。
- 空所補充の選択肢は自動生成だけを信頼せず、曖昧性が見つかった語・語句をオーバーライド層へ隔離する。オーバーライドには、なぜ通常候補では不適切か分かるテストを添える。
- 例文を追加・修正したときは、全例文を対象に `clozeTarget` の検出、活用形の分類、選択肢4つの語形そろえを一括監査する。単語ごとの手作業確認だけで済ませない。

## Choice uniqueness audit

- Every addition must generate all five word-question forms (English-to-Japanese, Japanese-to-English, English-definition-to-English, cloze, and phrase cloze) across the full dataset before release.
- A distractor that is grammatically possible, semantically acceptable, or a recognized synonym is a second answer even if the intended answer sounds more natural. Rewrite the sentence or replace the distractor.
- Meaning questions must not pair an answer with a distractor that shares any complete Japanese sense component. Register reviewed replacements in `meaningChoiceOverrides.ts`.
- English-definition questions must be checked for part of speech, countability, argument frame, and typical complements; similar definitions alone are not enough to establish uniqueness.
- Word choices use the same primary part of speech as the answer whenever at least four candidates exist. If a rare part of speech has fewer candidates, use a reviewed fallback; never mechanically inflect nouns or adjectives into invalid forms such as `absurded`.
- Cloze choices must be substituted into the actual sentence and checked for grammar, collocation, meaning, tense, voice, article, and preposition. One valid answer only.

## Quiz difficulty filtering

- The quiz offers these inclusive vocabulary-level ranges: All = 1–8, Easy = 1–4, Medium = 3–6, Hard = 5–8, and a user-defined range from level 1 through 8. The preset boundaries are fixed and visible in the UI.
- Difficulty applies to the correct vocabulary item in every word-question format and to the phrase being asked in phrase questions. Mixed quizzes include only question formats that have eligible content in the selected range; a range with no eligible item produces an empty-state message instead of silently widening the range.
- For word questions, review modes may fall back to all words inside the selected level range if no word matches the review status. They must never fall back outside the chosen range. Phrase questions use the selected level range; phrase review scheduling is separate from the word-level review filter.
- Each phrase question must carry a level from 1 to 8 before it can participate in difficulty filtering. Until each phrase receives an individually reviewed level, the current 300 phrases use explicit approximate ID cohorts in `phraseLevelCatalog.ts`: p001–p150 = Level 4; p151–p180 = Level 5; p181–p200 = Level 6; p201–p225 = Level 5; p226–p250 = Level 6; p251–p290 = Level 5; p291–p300 = Level 6. These are learning estimates, not official exam classifications.
- When adding phrases, assign and review the level for each item. Do not extend a numeric ID cohort by assumption; update the mapping and check that every catalog ID has exactly one level. Prefer storing per-item levels directly in phrase data once the catalog is next substantially revised.
- The counts displayed beside the difficulty control report eligible answer items (words and phrases) for that range. Distractors may be drawn from the wider dictionary so that each question can retain four plausible choices; this does not change the level assigned to the correct answer.

## 9. クイズ結果レビュー

- デフォルトの1セット（10問）を最後まで解き終えたら、出題順を保った全問題を回答結果・正解・解説付きで一覧表示する。
- 結果一覧では、知らない単語や記憶が曖昧な単語・語句を個別にお気に入り登録・解除できるようにする。単語は単語ID、語句は phrase:<phraseId> 形式で辞書のお気に入りと同じ保存領域を使う。
- 結果一覧の語句問題は、関連する単語IDではなく語句自身のIDをお気に入り対象にする。
