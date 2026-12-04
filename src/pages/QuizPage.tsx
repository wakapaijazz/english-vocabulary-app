import { useEffect, useState } from "react";
import type { LearningHistory, QuizResult } from "../types/learning";
import type { QuizDifficulty, QuizQuestion, QuizType } from "../types/quiz";
import type { VocabularyEntry } from "../types/vocabulary";
import { allPhraseCatalog } from "../data/phraseCatalogAll";
import { ProgressBar } from "../components/ProgressBar";
import { QuizCard } from "../components/QuizCard";
import { generateQuizQuestions, type QuizMode } from "../quiz/quizGenerator";
import { getStoredFavoriteGroups, updateFavoriteGroups } from "../services/storageService";
import { getFavoriteGroupColor, getFavoriteGroupIds, toggleFavoriteInGroup } from "../services/favoriteGroups";
import type { FavoriteGroup } from "../types/favorites";

interface QuizPageProps {
  entries: VocabularyEntry[];
  history: LearningHistory;
  questionCount: number;
  config: { type: QuizType; mode: QuizMode; difficulty: QuizDifficulty };
  onAnswer: (result: QuizResult) => void;
  onExit: () => void;
  onConfigChange: (type: QuizType) => void;
  onDifficultyChange: (difficulty: QuizDifficulty) => void;
}

const difficultyPresets: Record<QuizDifficulty["preset"], QuizDifficulty> = {
  all: { preset: "all", minLevel: 1, maxLevel: 8 },
  easy: { preset: "easy", minLevel: 1, maxLevel: 4 },
  medium: { preset: "medium", minLevel: 3, maxLevel: 6 },
  hard: { preset: "hard", minLevel: 5, maxLevel: 8 },
  custom: { preset: "custom", minLevel: 1, maxLevel: 8 },
};

export function QuizPage({ entries, history, questionCount, config, onAnswer, onExit, onConfigChange, onDifficultyChange }: QuizPageProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string>();
  const [startedAt, setStartedAt] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [favoriteGroups, setFavoriteGroups] = useState<FavoriteGroup[]>(() => getStoredFavoriteGroups());

  useEffect(() => {
    setQuestions(generateQuizQuestions(entries, { ...config, levelRange: { min: config.difficulty.minLevel, max: config.difficulty.maxLevel }, count: questionCount, history }));
    setCurrentIndex(0);
    setSelectedChoiceId(undefined);
    setFinished(false);
    setScore(0);
    setAnswers({});
    setStartedAt(Date.now());
  }, [entries, questionCount, config.type, config.mode, config.difficulty.preset, config.difficulty.minLevel, config.difficulty.maxLevel]);

  const question = questions[currentIndex];
  const eligibleWordCount = entries.filter((entry) => entry.level >= config.difficulty.minLevel && entry.level <= config.difficulty.maxLevel).length;
  const eligiblePhraseCount = allPhraseCatalog.filter((seed) => seed.level >= config.difficulty.minLevel && seed.level <= config.difficulty.maxLevel).length;

  const handleSelect = (choice: { id: string }) => {
    if (!question || selectedChoiceId) return;
    const isCorrect = choice.id === question.correctChoiceId;
    setSelectedChoiceId(choice.id);
    setAnswers((current) => ({ ...current, [question.id]: choice.id }));
    if (isCorrect) setScore((value) => value + 1);
    onAnswer({
      questionId: question.id,
      vocabularyId: question.vocabularyId,
      quizType: question.type,
      isCorrect,
      answeredAt: new Date().toISOString(),
      selectedChoiceId: choice.id,
      responseTimeMs: Date.now() - startedAt,
    });
  };

  const next = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((value) => value + 1);
      setSelectedChoiceId(undefined);
      setStartedAt(Date.now());
    }
  };

  const restart = () => {
    setQuestions(generateQuizQuestions(entries, { ...config, levelRange: { min: config.difficulty.minLevel, max: config.difficulty.maxLevel }, count: questionCount, history }));
    setCurrentIndex(0);
    setSelectedChoiceId(undefined);
    setFinished(false);
    setScore(0);
    setAnswers({});
    setStartedAt(Date.now());
  };

  const toggleFavoriteGroup = (reviewQuestion: QuizQuestion, groupId: string) => {
    const id = reviewQuestion.favoriteId ?? reviewQuestion.vocabularyId;
    setFavoriteGroups((current) => {
      const next = toggleFavoriteInGroup(current, groupId, id);
      updateFavoriteGroups(next);
      return next;
    });
  };

  const createFavoriteGroup = () => {
    const name = window.prompt("新しいお気に入りグループ名", "");
    if (!name?.trim()) return;
    setFavoriteGroups((current) => {
      const id = "favorite-" + Date.now();
      const next = [...current, { id, name: name.trim(), itemIds: [], color: getFavoriteGroupColor(id, current.length) }];
      updateFavoriteGroups(next);
      return next;
    });
  };

  const renameFavoriteGroup = (group: FavoriteGroup) => {
    const name = window.prompt("お気に入りグループ名を変更", group.name);
    if (!name?.trim()) return;
    setFavoriteGroups((current) => {
      const next = current.map((candidate) => candidate.id === group.id ? { ...candidate, name: name.trim() } : candidate);
      updateFavoriteGroups(next);
      return next;
    });
  };

  const deleteFavoriteGroup = (group: FavoriteGroup) => {
    if (favoriteGroups.length <= 1 || !window.confirm("「" + group.name + "」を削除しますか？このグループ内の分類だけが削除されます。")) return;
    setFavoriteGroups((current) => {
      const next = current.filter((candidate) => candidate.id !== group.id);
      updateFavoriteGroups(next);
      return next;
    });
  };

  if (finished) {
    return (
      <div className="page result-page quiz-result-page">
        <div className="result-mark">✦</div>
        <span className="eyebrow">QUIZ COMPLETE</span>
        <h1>おつかれさまでした。</h1>
        <p className="result-score"><strong>{score}</strong> / {questions.length} 問正解</p>
        <ProgressBar value={questions.length ? score / questions.length * 100 : 0} label="今回の正答率" tone="teal" />

        <section className="quiz-review-list">
          <div className="section-heading">
            <div><span className="eyebrow">ANSWER REVIEW</span><h2>今回の問題を振り返る</h2></div>
            <p>知らない単語や、あとで復習したい語句は右上のボタンからお気に入りグループに登録できます。</p>
          </div>
          {questions.map((reviewQuestion, index) => (
            <article className="quiz-review-item" key={reviewQuestion.id}>
              <div className="quiz-review-heading">
                <span>QUESTION {String(index + 1).padStart(2, "0")}</span>
                <strong>{answers[reviewQuestion.id] === reviewQuestion.correctChoiceId ? "正解" : "不正解"}</strong>
              </div>
              <QuizCard
                question={reviewQuestion}
                selectedChoiceId={answers[reviewQuestion.id]}
                answered={Boolean(answers[reviewQuestion.id])}
                onSelect={() => undefined}
                isFavorite={getFavoriteGroupIds(favoriteGroups, reviewQuestion.favoriteId ?? reviewQuestion.vocabularyId).length > 0}
                favoriteGroups={favoriteGroups}
                favoriteGroupIds={getFavoriteGroupIds(favoriteGroups, reviewQuestion.favoriteId ?? reviewQuestion.vocabularyId)}
                onToggleFavoriteGroup={(groupId) => toggleFavoriteGroup(reviewQuestion, groupId)}
                onCreateFavoriteGroup={createFavoriteGroup}
                onRenameFavoriteGroup={renameFavoriteGroup}
                onDeleteFavoriteGroup={deleteFavoriteGroup}
              />
            </article>
          ))}
        </section>

        <div className="result-actions">
          <button className="primary-button" onClick={restart}>もう一度挑戦</button>
          <button className="outline-button" onClick={onExit}>ホームへ戻る</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page quiz-page">
      <div className="quiz-toolbar">
        <button className="back-button" onClick={onExit}>← 戻る</button>
        <div className="quiz-switcher">
          <button className={config.type === "mixed" ? "active" : ""} onClick={() => onConfigChange("mixed")}>MIXED</button>
          <button className={config.type === "en-to-ja" ? "active" : ""} onClick={() => onConfigChange("en-to-ja")}>英→日</button>
          <button className={config.type === "ja-to-en" ? "active" : ""} onClick={() => onConfigChange("ja-to-en")}>日→英</button>
          <button className={config.type === "en-to-en" ? "active" : ""} onClick={() => onConfigChange("en-to-en")}>英→英</button>
          <button className={config.type === "cloze" ? "active" : ""} onClick={() => onConfigChange("cloze")}>CLOZE</button>
          <button className={config.type === "collocation" ? "active" : ""} onClick={() => onConfigChange("collocation")}>語句</button>
        </div>
      </div>
      <section className="quiz-filter-panel" aria-label="難易度設定">
        <label className="quiz-difficulty-select">
          <span>難易度</span>
          <select value={config.difficulty.preset} onChange={(event) => onDifficultyChange(difficultyPresets[event.target.value as QuizDifficulty["preset"]])}>
            <option value="all">すべて（レベル1〜8）</option>
            <option value="easy">Easy（レベル1〜4）</option>
            <option value="medium">Medium（レベル3〜6）</option>
            <option value="hard">Hard（レベル5〜8）</option>
            <option value="custom">カスタム範囲</option>
          </select>
        </label>
        {config.difficulty.preset === "custom" && <div className="quiz-level-range">
          <label>レベル <select aria-label="最低レベル" value={config.difficulty.minLevel} onChange={(event) => {
            const minLevel = Number(event.target.value);
            onDifficultyChange({ ...config.difficulty, minLevel, maxLevel: Math.max(minLevel, config.difficulty.maxLevel) });
          }}>{Array.from({ length: 8 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label>
          <span>〜</span>
          <label><span className="sr-only">最高レベル</span><select aria-label="最高レベル" value={config.difficulty.maxLevel} onChange={(event) => {
            const maxLevel = Number(event.target.value);
            onDifficultyChange({ ...config.difficulty, maxLevel, minLevel: Math.min(config.difficulty.minLevel, maxLevel) });
          }}>{Array.from({ length: 8 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label>
        </div>}
        <p>対象: 単語 {eligibleWordCount.toLocaleString()} 語 / 語句 {eligiblePhraseCount.toLocaleString()} 件。難易度を変えると問題セットを作り直します。語句のレベルは学習目安です。</p>
      </section>
      {question ? (
        <>
          <div className="quiz-progress-row"><span>QUESTION <strong>{String(currentIndex + 1).padStart(2, "0")}</strong> / {String(questions.length).padStart(2, "0")}</span><span>{score} correct</span></div>
          <ProgressBar value={currentIndex / Math.max(questions.length, 1) * 100} />
          <QuizCard question={question} selectedChoiceId={selectedChoiceId} answered={Boolean(selectedChoiceId)} onSelect={handleSelect} />
          {selectedChoiceId && <div className="quiz-next-wrap"><button className="primary-button" onClick={next}>{currentIndex + 1 === questions.length ? "結果を見る" : "次の問題へ"} <span>→</span></button></div>}
        </>
      ) : (
        <div className="empty-state"><span>◌</span><h2>この範囲で出題できる問題がありません</h2><p>難易度の範囲を広げるか、別の問題形式を選んでください。</p></div>
      )}
    </div>
  );
}
