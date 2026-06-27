import { resolveType, type TAlgebraicType } from "@/domain/schema/algebraic-type";
import type { TReducerParam } from "@/domain/schema/database-schema";
import { Input } from "@/presentation/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Switch } from "@/presentation/components/ui/switch";
import { Textarea } from "@/presentation/components/ui/textarea";

export function ArgInput({
  param,
  value,
  onChange,
  typespace,
}: {
  param: TReducerParam;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
  typespace: TAlgebraicType[];
}) {
  const resolved = resolveType(param.type, typespace);
  const text = typeof value === "string" ? value : "";

  if (resolved.kind === "primitive" && resolved.name === "Bool") {
    return <Switch checked={value === true} onCheckedChange={onChange} />;
  }

  if (resolved.kind === "sum") {
    return (
      <Select value={text} onValueChange={onChange}>
        <SelectTrigger className="h-7 font-mono text-xs">
          <SelectValue placeholder="Select variant" />
        </SelectTrigger>
        <SelectContent>
          {resolved.variants.map((variant, index) => (
            <SelectItem
              key={variant.name ?? index}
              value={variant.name ?? String(index)}
              className="font-mono text-xs"
            >
              {variant.name ?? String(index)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (resolved.kind === "option") {
    return (
      <Input
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder="leave empty for none"
        className="h-7 font-mono text-xs"
      />
    );
  }

  if (resolved.kind === "product" || resolved.kind === "array") {
    return (
      <Textarea
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder="JSON"
        className="min-h-[64px] font-mono text-xs"
        spellCheck={false}
      />
    );
  }

  const isNumeric = resolved.kind === "primitive" && resolved.name !== "String";

  return (
    <Input
      value={text}
      onChange={(event) => onChange(event.target.value)}
      inputMode={isNumeric ? "numeric" : undefined}
      placeholder={describePlaceholder(resolved)}
      className="h-7 font-mono text-xs"
    />
  );
}

function describePlaceholder(type: TAlgebraicType): string {
  if (type.kind === "identity") return "0x…";
  if (type.kind === "connectionId") return "0x…";
  if (type.kind === "timestamp") return "micros since epoch";
  if (type.kind === "timeDuration") return "micros";
  return "";
}
