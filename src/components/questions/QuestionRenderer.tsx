import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SingleChoiceQuestion = {
  id: string;
  text: string;
  type: "single_choice";
  options: Array<string | { label: string; score: number }>;
};

type OpenQuestion = {
  id: string;
  text: string;
  type: "open";
};

export type Question = SingleChoiceQuestion | OpenQuestion;

export function QuestionRenderer({
  question,
  defaultValue,
}: {
  question: Question;
  defaultValue?: string;
}) {
  if (question.type === "single_choice") {
    return (
      <div className="space-y-2">
        <div className="text-sm font-medium text-neutral-900">{question.text}</div>
        <div className="grid gap-2 sm:grid-cols-3">
          {question.options.map((opt) => {
            const label = typeof opt === "string" ? opt : opt.label;
            return (
            <label
              key={label}
              className="flex items-center gap-2 rounded-md ring-1 ring-neutral-200 bg-white px-3 py-2 text-sm"
            >
              <input
                type="radio"
                name={question.id}
                value={label}
                defaultChecked={defaultValue === label}
              />
              <span>{label}</span>
            </label>
          )})}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={question.id}>{question.text}</Label>
      <Input id={question.id} name={question.id} defaultValue={defaultValue ?? ""} />
    </div>
  );
}

