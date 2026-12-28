"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../../ui";

// The suggested reply's copy button (Meniscus Button, plain): the icon swaps to a check
// for 2 seconds.

export function CopyReply({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button icon={copied ? Check : Copy} onClick={copy} className="self-start">
      <span aria-live="polite">{copied ? done : label}</span>
    </Button>
  );
}
