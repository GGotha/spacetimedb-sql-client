import { useRef, useState } from "react";
import { Input } from "@/presentation/components/ui/input";

function toInputValue(value: unknown): string {
  if (value == null) return "";
  return String(value);
}

export function EditCell({
  value,
  onCommit,
  onCancel,
}: {
  value: unknown;
  onCommit: (newValue: string) => void;
  onCancel: () => void;
}) {
  const initial = toInputValue(value);
  const [draft, setDraft] = useState(initial);
  const settled = useRef(false);

  const commit = () => {
    if (settled.current) return;
    settled.current = true;
    if (draft === initial) return onCancel();
    onCommit(draft);
  };

  const cancel = () => {
    if (settled.current) return;
    settled.current = true;
    onCancel();
  };

  return (
    <Input
      autoFocus
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") return commit();
        if (event.key === "Escape") return cancel();
      }}
      className="h-6 rounded-sm px-1 py-0 font-mono text-xs"
    />
  );
}
