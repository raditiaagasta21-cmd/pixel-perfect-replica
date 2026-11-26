import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { KnowledgeQuiz } from "@/lib/solar-content";
import type { QuizRecord } from "@/lib/solar-storage";

export function QuizCard({
  quizId,
  quiz,
  record,
  onAnswer,
}: {
  quizId: string;
  quiz: KnowledgeQuiz;
  record: QuizRecord | undefined;
  onAnswer: (quizId: string, selected: number, correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(record?.selected ?? null);

  useEffect(() => {
    setSelected(record?.selected ?? null);
  }, [record?.answeredAt, record?.selected, quizId]);

  const correct = selected === quiz.answer;
  return (
    <section className="border border-border bg-card p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase text-primary">Knowledge check</p>
      <h3 className="mt-2 text-base font-semibold text-foreground">{quiz.question}</h3>
      <div className="mt-4 grid gap-2">
        {quiz.options.map((option, index) => {
          const isSelected = selected === index;
          const isCorrect = index === quiz.answer;
          const style = selected === null
            ? "border-border hover:border-primary/60 hover:bg-muted/50"
            : isCorrect
              ? "border-primary bg-primary/5"
              : isSelected
                ? "border-destructive/50 bg-destructive/5"
                : "border-border opacity-75";
          return (
            <Button
              key={`${quizId}-${index}`}
              type="button"
              variant="outline"
              className={`h-auto min-h-11 justify-start whitespace-normal px-3 py-2.5 text-left leading-5 ${style}`}
              onClick={() => {
                setSelected(index);
                onAnswer(quizId, index, index === quiz.answer);
              }}
              aria-pressed={isSelected}
            >
              <span className="mr-1 inline-flex size-5 shrink-0 items-center justify-center border border-current text-xs">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{option}</span>
            </Button>
          );
        })}
      </div>
      {selected !== null ? (
        <div className={`mt-4 border-l-2 pl-3 text-sm leading-6 ${correct ? "border-primary" : "border-destructive"}`}>
          <p className="font-semibold text-foreground">{correct ? "Correct" : "Not quite"}</p>
          <p className="mt-1 text-muted-foreground">{quiz.explanation}</p>
        </div>
      ) : null}
    </section>
  );
}