import React from 'react';
import { CheckCircle2, Info } from 'lucide-react';

interface ExplanationBoxProps {
  explanation: string;
  answer: string;
  compact?: boolean;
}

interface ParsedStep {
  label: string;
  body: string;
}

function parseSteps(text: string): ParsedStep[] | null {
  const regex = /(Step\s+\d+\s*:)/gi;
  if (!regex.test(text)) return null;

  const normalized = text.replace(/\n(?!Step\s+\d+\s*:)/gi, ' · ');
  const parts = normalized.split(/(Step\s+\d+\s*:)/gi).filter((p) => p.trim().length > 0);
  const steps: ParsedStep[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    if (/^Step\s+\d+\s*:$/i.test(part) && i + 1 < parts.length) {
      steps.push({
        label: part.replace(':', '').trim(),
        body: parts[i + 1].replace(/\s*·\s*/g, '\n').trim(),
      });
      i++;
    }
  }

  return steps.length >= 2 ? steps : null;
}

export const ExplanationBox: React.FC<ExplanationBoxProps> = ({
  explanation,
  answer,
  compact = false,
}) => {
  const steps = parseSteps(explanation);

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/50 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-2.5">
        <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{steps ? 'Step-by-Step Solution' : 'Detailed Explanation'}</span>
      </div>

      {steps ? (
        <div className="space-y-2.5">
          {steps.map((step, index) => (
            <div
              key={`${step.label}-${index}`}
              className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200"
            >
              <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-300 shrink-0 pt-0.5 tabular-nums w-14">
                {step.label}
              </span>
              <div className="whitespace-pre-line font-normal flex-1">{step.body}</div>
            </div>
          ))}
          <div className="pt-2.5 mt-2.5 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Final Answer:</span>
            <span className="font-mono tabular-nums">{answer}</span>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
            {explanation}
          </p>
          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Correct Option: {answer}</span>
          </div>
        </div>
      )}
    </div>
  );
};
