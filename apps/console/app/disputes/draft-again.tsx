"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { FIELD_ERROR } from "../../src/controls";
import { DISPUTES_COPY, draftAgain } from "../../src/disputes-view";
import { Button } from "../ui";

// "Draft again" on a failed draft (Meniscus Button, plain): posts to the console's
// route, then reloads the page's rows. A refusal shows its one sentence under the button.

export function DraftAgain({ disputeId }: { disputeId: string }) {
  const router = useRouter();
  const id = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function click() {
    if (pending) return;
    setPending(true);
    const result = await draftAgain(disputeId);
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        icon={RotateCw}
        onClick={click}
        disabled={pending}
        state={pending ? "busy" : "idle"}
        aria-describedby={error !== null ? `${id}-error` : undefined}
      >
        {DISPUTES_COPY.draftAgain}
        <span className="sr-only">{` for ${disputeId}`}</span>
      </Button>
      {error !== null ? (
        <p id={`${id}-error`} role="alert" className={FIELD_ERROR}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
