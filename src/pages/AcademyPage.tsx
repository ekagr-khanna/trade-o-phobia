import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { InteractiveDemo } from '../components/InteractiveDemo';
import { SafeImage } from '../components/SafeImage';
import { LEARNING_TOPICS } from '../data/lessons';

interface AcademyPageProps {
  completedLessons: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  onCompleteLesson: (lessonId: string) => void;
  onRecordQuiz: (lessonId: string, correct: number, total: number) => void;
}

export function AcademyPage({
  completedLessons,
  quizScores,
  onCompleteLesson,
  onRecordQuiz,
}: AcademyPageProps) {
  const [selectedId, setSelectedId] = useState(LEARNING_TOPICS[0].id);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  const topic = LEARNING_TOPICS.find((t) => t.id === selectedId) ?? LEARNING_TOPICS[0];
  const isCompleted = completedLessons.includes(topic.id);
  const existingScore = quizScores[topic.id];
  const isSubmitted = submitted[topic.id];

  const handleSubmitQuiz = () => {
    let correct = 0;
    for (const q of topic.quiz) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    setSubmitted((prev) => ({ ...prev, [topic.id]: true }));
    onRecordQuiz(topic.id, correct, topic.quiz.length);
  };

  return (
    <div className="space-y-8 animate-rise">
      {/* Academy Header Banner */}
      <section className="rounded-[26px] border border-line bg-card overflow-hidden soft-shadow grid md:grid-cols-[1.1fr_0.9fr]">
        <div className="p-7 sm:p-9 flex flex-col justify-center gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Academy
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            Understand why markets move
          </h1>
          <p className="text-[15.5px] leading-relaxed text-muted">
            Ten concise, neutral chapters pairing plain-language explanations with hands-on
            simulations and reflection checks.{' '}
            <strong className="text-ink font-semibold">
              {completedLessons.length} of {LEARNING_TOPICS.length}
            </strong>{' '}
            chapters completed.
          </p>
        </div>
        <div className="relative min-h-[190px] bg-surface">
          <SafeImage
            src="/src/assets/images/editorial_academy_objects_1798718742295.jpg"
            alt="Minimal geometric balance scale and blocks representing market concepts"
            aspectClass=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
      </section>

      <div className="grid lg:grid-cols-[310px_1fr] gap-6 items-start">
        {/* Chapter List */}
        <aside className="rounded-[22px] border border-line bg-card p-3 space-y-1 lg:sticky lg:top-24">
          {LEARNING_TOPICS.map((item) => {
            const active = item.id === topic.id;
            const done = completedLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-start justify-between gap-2.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink hover:bg-surface/70'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-muted">
                    {String(item.order).padStart(2, '0')} · {item.readTime}
                  </p>
                  <p className="text-sm font-semibold leading-snug mt-0.5">{item.title}</p>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-gain shrink-0 mt-1" />}
              </button>
            );
          })}
        </aside>

        {/* Active Lesson Reader */}
        <article className="rounded-[24px] border border-line bg-card p-6 sm:p-9 soft-shadow space-y-7">
          <header className="space-y-2 border-b border-line pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span className="font-mono">
                Chapter {String(topic.order).padStart(2, '0')} · {topic.readTime}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-gain font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Completed
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              {topic.title}
            </h2>
            <p className="text-[15.5px] text-muted leading-relaxed">{topic.summary}</p>
          </header>

          <div className="space-y-4 text-[15.5px] leading-[1.72] text-ink/90">
            {topic.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {topic.demoType && (
            <div className="pt-2">
              <InteractiveDemo type={topic.demoType} />
            </div>
          )}

          <div className="rounded-2xl bg-surface/75 border border-line p-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              Neutral example
            </p>
            <p className="text-sm leading-relaxed text-ink/85">{topic.neutralExample}</p>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-lg font-semibold text-ink">Key takeaways</h3>
            <ul className="space-y-2">
              {topic.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-ink/85">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0 mt-2" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Knowledge Check */}
          {topic.quiz.length > 0 && (
            <section className="pt-6 border-t border-line space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-ink">Knowledge check</h3>
                {existingScore && (
                  <span className="font-mono text-xs text-muted">
                    Saved score: {existingScore.correct}/{existingScore.total}
                  </span>
                )}
              </div>

              <div className="space-y-5">
                {topic.quiz.map((q, qi) => {
                  const chosen = answers[q.id];
                  return (
                    <div key={q.id} className="space-y-2.5">
                      <p className="text-[15px] font-medium text-ink">
                        {qi + 1}. {q.prompt}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, oi) => {
                          const selected = chosen === oi;
                          const isCorrect = isSubmitted && oi === q.correctIndex;
                          const isWrong = isSubmitted && selected && oi !== q.correctIndex;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                              className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer ${
                                isCorrect
                                  ? 'bg-[#E8F6F2] border-gain text-gain font-medium'
                                  : isWrong
                                    ? 'bg-[#FCEEEF] border-loss text-loss'
                                    : selected
                                      ? 'bg-accent-soft border-accent/40 text-ink font-medium'
                                      : 'bg-app/50 border-line text-ink hover:border-ink/20'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {isSubmitted && (
                        <p className="text-xs text-muted leading-relaxed pl-1">{q.explanation}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="px-5 py-2.5 rounded-full bg-accent text-white text-sm font-semibold hover:bg-accent/92 transition-colors cursor-pointer"
                >
                  Check answers
                </button>
                {!isCompleted && (
                  <button
                    type="button"
                    onClick={() => onCompleteLesson(topic.id)}
                    className="px-4 py-2.5 rounded-full bg-surface text-ink text-sm font-medium hover:bg-line/70 transition-colors cursor-pointer"
                  >
                    Mark chapter complete
                  </button>
                )}
              </div>
            </section>
          )}
        </article>
      </div>
    </div>
  );
}
