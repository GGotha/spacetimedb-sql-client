import { useState } from "react";
import type { TTableSchema } from "@/domain/schema/database-schema";
import type { TSqlLiteral } from "@/libs/utils/sql-builder";
import { TypeBadge } from "@/presentation/components/data/type-badge";
import { Button } from "@/presentation/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/presentation/components/ui/dialog";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";

export function AddRowDialog({
  table,
  open,
  onOpenChange,
  onInsert,
}: {
  table: TTableSchema;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (values: Record<string, TSqlLiteral>) => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>({});

  const set = (name: string, value: string) => setDraft((prev) => ({ ...prev, [name]: value }));

  const close = (next: boolean) => {
    if (!next) setDraft({});
    onOpenChange(next);
  };

  const submit = () => {
    const values = Object.fromEntries(
      Object.entries(draft).filter(([, value]) => value.trim().length > 0),
    ) as Record<string, TSqlLiteral>;
    onInsert(values);
    close(false);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-mono text-sm">INSERT INTO {table.name}</DialogTitle>
        </DialogHeader>
        <div className="grid max-h-[60vh] gap-3 overflow-auto py-2">
          {table.columns.map((column) => (
            <div key={column.name} className="grid gap-1.5">
              <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="font-mono text-foreground">{column.name}</span>
                {table.primaryKey.includes(column.name) ? (
                  <span className="font-mono text-2xs font-bold text-primary">PK</span>
                ) : null}
                <TypeBadge type={column.type} />
              </Label>
              <Input
                value={draft[column.name] ?? ""}
                onChange={(event) => set(column.name, event.target.value)}
                placeholder="NULL"
                className="h-7 font-mono text-xs"
              />
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button size="sm" className="h-7 text-xs" onClick={submit}>
            Insert
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
