import { ID, SUPPORT } from "../../src/controls";
import { type ClaimRowView, DECISION_COPY, type TraceRowView } from "../../src/decision-view";
import { Section, Tag } from "../ui";

// Claims vs records and how the gate decided (ADR 0034), as Meniscus tables. Shared by a
// decision's page and the attack page, so both show the gate's records the same way.

// Under 768px each pair stacks: the header row hides and each cell carries its own label.
const STACK_ROW =
  "max-md:flex max-md:flex-col max-md:gap-2.5 max-md:border-b max-md:border-well max-md:px-3 max-md:py-3.5 max-md:last:border-0";
const STACK_CELL = "max-md:h-auto! max-md:p-0!";
const STACK_LABEL = `block md:hidden ${SUPPORT}`;

export function ClaimsTable({ claims, id = "claims" }: { claims: ClaimRowView[]; id?: string }) {
  return (
    <Section id={id} title={DECISION_COPY.claimsHeading}>
      <div data-meniscus="table" className="overflow-x-auto mn-table">
        <table className="max-md:block">
          <thead className="max-md:hidden">
            <tr>
              <th scope="col">{DECISION_COPY.claimsColumn}</th>
              <th scope="col">{DECISION_COPY.recordsColumn}</th>
              <th scope="col">{DECISION_COPY.resultColumn}</th>
            </tr>
          </thead>
          <tbody className="max-md:block">
            {claims.map((pair) => (
              <tr key={pair.check} className={STACK_ROW}>
                <td className={`${STACK_CELL} md:w-2/5`}>
                  <span className={STACK_LABEL}>{DECISION_COPY.claimsColumn}</span>
                  {pair.claim === null ? (
                    <span className="text-ink-muted">{DECISION_COPY.noClaim}</span>
                  ) : (
                    <>
                      <span className="block font-medium">{pair.claim.text}</span>
                      {pair.claim.quote !== null ? (
                        <span className={`block break-words ${SUPPORT}`}>{pair.claim.quote}</span>
                      ) : null}
                      {pair.claim.simulated ? (
                        <span className="mt-1.5 block">
                          <Tag tone="neutral">{DECISION_COPY.simulated}</Tag>
                        </span>
                      ) : null}
                    </>
                  )}
                </td>
                <td className={STACK_CELL}>
                  <span className={STACK_LABEL}>{DECISION_COPY.recordsColumn}</span>
                  <span className="block font-medium">{pair.record.lead}</span>
                  {pair.record.detail !== "" ? (
                    <span className={`block ${SUPPORT}`}>{pair.record.detail}</span>
                  ) : null}
                  {pair.record.sources.map((source) => (
                    <span key={`${source.call}-${source.id}`} className={`block ${SUPPORT}`}>
                      {`${source.words}, ${source.call} `}
                      <span className={ID}>{source.id}</span>
                    </span>
                  ))}
                </td>
                <td className={STACK_CELL}>
                  <span className={`mb-1 ${STACK_LABEL}`}>{DECISION_COPY.resultColumn}</span>
                  <Tag tone={pair.verdict.tone}>{pair.verdict.label}</Tag>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function TraceTable({ trace, id = "trace" }: { trace: TraceRowView[]; id?: string }) {
  return (
    <Section id={id} title={DECISION_COPY.traceHeading}>
      <div data-meniscus="table" className="overflow-x-auto mn-table cs-table-list">
        <table>
          <thead>
            <tr>
              <th scope="col">{DECISION_COPY.traceCheck}</th>
              <th scope="col">{DECISION_COPY.traceRecords}</th>
              <th scope="col">{DECISION_COPY.traceResult}</th>
            </tr>
          </thead>
          <tbody>
            {trace.map((entry) => (
              <tr key={entry.verifier}>
                <td className="md:w-2/5">
                  <span className="block font-medium">{entry.words}</span>
                  <span className={`block ${ID} ${SUPPORT}`}>{entry.verifier}</span>
                  <span className={`block ${SUPPORT}`}>{entry.detail}</span>
                </td>
                <td className="max-rail:order-3 max-rail:col-span-2">
                  {entry.records.length === 0 ? (
                    <span className="text-ink-muted">{DECISION_COPY.noRecordsRead}</span>
                  ) : (
                    entry.records.map((record) => (
                      <span key={`${record.call}-${record.id}`} className={`block ${SUPPORT}`}>
                        {`${record.words}, ${record.call} `}
                        <span className={ID}>{record.id}</span>
                      </span>
                    ))
                  )}
                </td>
                <td>
                  <Tag tone={entry.result.tone}>{entry.result.label}</Tag>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
