"use client";

import { AllCommunityModule, type ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useMemo, useState } from "react";
import { ID, SUPPORT } from "../../src/controls";
import {
  ANALYST_COPY,
  type AnalystChart,
  type AnalystGroup,
  type AnalystSpec,
  type AnalystWidget,
  analystWidget,
  askAnalyst,
  MAX_QUESTION_CHARS,
} from "../../src/risk-analyst";
import { formatMinor, RISK_CHART_CURRENCY, type RiskView } from "../../src/risk-view";
import { Button, Card, CardHeading, Field, Problem } from "../ui";
import { useGridTheme } from "./use-grid-theme";

// The Risk desk analyst (PLAN D2): a typed question goes to `POST /api/risk/analyst`, which
// answers with a widget spec from a fixed allowlist. The widget itself is built here, from the
// decisions the page already read (src/risk-analyst.ts), so the model picks what to show but
// never supplies a number. Built from Meniscus's Field and Button, as the attack form.

const modules = [AllCommunityModule];
const NUMBER_CELL = "ag-right-aligned-cell tabular-nums";

const groupColumns = (label: string): ColDef<AnalystGroup>[] => [
  { field: "label", headerName: label, flex: 1, minWidth: 200 },
  {
    field: "count",
    headerName: "Decisions",
    width: 120,
    type: "numericColumn",
    cellClass: NUMBER_CELL,
  },
  {
    field: "usdMinor",
    headerName: "Amount",
    width: 140,
    type: "numericColumn",
    cellClass: NUMBER_CELL,
    valueFormatter: ({ value }) =>
      typeof value === "number" ? formatMinor(value, RISK_CHART_CURRENCY) : "",
  },
];

const GROUP_HEADINGS: Record<AnalystSpec["groupBy"], string> = {
  reason: "Reason code",
  decision: "Decision",
  action: "Action",
  day: "Day",
  agent: "Agent",
  none: "Group",
};

function Bars({ widget }: { widget: AnalystChart }) {
  const value = (group: AnalystGroup) =>
    widget.measure === "amount" ? group.usdMinor : group.count;
  const max = Math.max(1, ...widget.groups.map(value));
  return (
    <ul className="flex flex-col gap-3" aria-label={widget.title}>
      {widget.groups.map((group) => (
        <li key={group.label} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className={`min-w-0 ${ID}`}>{group.label}</span>
            <span className="font-control tabular-nums">{group.display}</span>
          </div>
          <div className="mn-prog__track" aria-hidden="true">
            <div
              className="h-full rounded-full bg-blue"
              style={{ width: `${(value(group) / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function WidgetBody({ widget, spec }: { widget: AnalystWidget; spec: AnalystSpec }) {
  const columns = useMemo(() => groupColumns(GROUP_HEADINGS[spec.groupBy]), [spec.groupBy]);
  const theme = useGridTheme();
  if (widget.kind === "none") {
    return <p className="cs-quote">{widget.message}</p>;
  }
  return (
    <div className="cs-rule flex flex-col gap-3.5 pt-4">
      <CardHeading as="h3" title={widget.title} description={ANALYST_COPY.modelLine} />
      {widget.kind === "total" ? (
        <p className="figure tabular-nums">{widget.total.display}</p>
      ) : widget.groups.length === 0 ? (
        <p className="text-ink-muted">{ANALYST_COPY.empty}</p>
      ) : widget.kind === "bars" ? (
        <Bars widget={widget} />
      ) : (
        <div className="overflow-hidden rounded-cell">
          <AgGridReact<AnalystGroup>
            modules={modules}
            theme={theme}
            rowData={widget.groups}
            columnDefs={columns}
            domLayout="autoHeight"
            suppressCellFocus
          />
        </div>
      )}
      <p className={SUPPORT}>{widget.notes.join(" ")}</p>
    </div>
  );
}

export function Analyst({ view }: { view: RiskView }) {
  const router = useRouter();
  const id = `${useId()}-question`;
  const [question, setQuestion] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [spec, setSpec] = useState<AnalystSpec | null>(null);
  const widget = useMemo(() => (spec === null ? null : analystWidget(spec, view)), [spec, view]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    if (question.trim().length < 3) {
      setProblem(ANALYST_COPY.tooShort);
      return;
    }
    setProblem(null);
    setPending(true);
    const answer = await askAnalyst(question);
    setPending(false);
    if (!answer.ok) {
      if (answer.signedOut === true) router.refresh();
      setError(answer.message);
      return;
    }
    setSpec(answer.spec);
  }

  return (
    <Card as="section" aria-labelledby={`${id}-title`}>
      <CardHeading
        id={`${id}-title`}
        title={ANALYST_COPY.title}
        description={ANALYST_COPY.description}
      />
      <form noValidate onSubmit={submit} className="flex flex-col gap-3 md:flex-row md:items-end">
        <Field
          id={id}
          label={ANALYST_COPY.label}
          error={problem}
          className="min-w-0 flex-1"
          type="text"
          autoComplete="off"
          maxLength={MAX_QUESTION_CHARS}
          placeholder={ANALYST_COPY.placeholder}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          icon={Sparkles}
          disabled={pending}
          state={pending ? "busy" : "idle"}
          busyLabel={ANALYST_COPY.asking}
          className={problem !== null ? "md:mb-6" : ""}
        >
          {ANALYST_COPY.ask}
        </Button>
      </form>
      {error !== null ? <Problem>{error}</Problem> : null}
      {widget !== null && spec !== null ? (
        <div aria-live="polite">
          <WidgetBody widget={widget} spec={spec} />
        </div>
      ) : null}
    </Card>
  );
}
