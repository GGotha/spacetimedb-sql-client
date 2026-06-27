import { Play } from "lucide-react";
import { useState } from "react";
import { buildCliInvocation } from "@/application/run-cli-command.use-case";
import type { TCliArgSpec, TCliCommandSpec } from "@/domain/cli/cli-command-spec";
import type { TConnection } from "@/domain/connection/connection";
import { cn } from "@/libs/utils/cn";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/presentation/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Switch } from "@/presentation/components/ui/switch";
import { commandDisplayName, type TCliValues } from "@/presentation/features/cli/use-cli-runner";

function initialValues(spec: TCliCommandSpec, connection: TConnection): TCliValues {
  return spec.args.reduce<TCliValues>((accumulator, arg) => {
    if (arg.kind === "flag") return { ...accumulator, [arg.name]: arg.defaultValue === "true" };
    const prefill =
      arg.name === "database"
        ? connection.database
        : arg.name === "server"
          ? connection.host
          : undefined;
    return { ...accumulator, [arg.name]: prefill ?? arg.defaultValue ?? "" };
  }, {});
}

function usesSelect(arg: TCliArgSpec): boolean {
  return arg.kind === "enum" || (arg.kind === "positional" && Boolean(arg.choices));
}

function isComplete(arg: TCliArgSpec, values: TCliValues): boolean {
  if (!arg.required) return true;
  if (arg.kind === "flag") return values[arg.name] === true;
  return typeof values[arg.name] === "string" && (values[arg.name] as string).trim() !== "";
}

export function CommandForm({
  spec,
  connection,
  onRun,
}: {
  spec: TCliCommandSpec;
  connection: TConnection;
  onRun: (values: TCliValues) => void;
}) {
  const [values, setValues] = useState<TCliValues>(() => initialValues(spec, connection));
  const set = (name: string, value: string | boolean) =>
    setValues((previous) => ({ ...previous, [name]: value }));

  const invocation = buildCliInvocation(spec, values);
  const canRun = spec.args.every((arg) => isComplete(arg, values));

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="overflow-x-auto rounded-md border border-border bg-muted/40 px-2.5 py-1.5 font-mono text-2xs text-muted-foreground">
        <span className="text-foreground">spacetime</span> {invocation.command}{" "}
        {invocation.args.join(" ")}
      </div>

      <div className="grid gap-3">
        {spec.args.map((arg) => {
          if (arg.kind === "flag") {
            return (
              <div key={arg.name} className="flex items-center justify-between gap-3">
                <Label htmlFor={arg.name} className="text-2xs text-muted-foreground">
                  {arg.label}
                  {arg.required ? " *" : ""}
                </Label>
                <Switch
                  id={arg.name}
                  checked={values[arg.name] === true}
                  onCheckedChange={(checked) => set(arg.name, checked)}
                />
              </div>
            );
          }
          return (
            <div key={arg.name} className="grid gap-1.5">
              <Label htmlFor={arg.name} className="text-2xs text-muted-foreground">
                {arg.label}
                {arg.required ? " *" : ""}
              </Label>
              {usesSelect(arg) ? (
                <Select
                  value={String(values[arg.name] ?? "")}
                  onValueChange={(next) => set(arg.name, next)}
                >
                  <SelectTrigger id={arg.name} className="h-7 font-mono text-xs">
                    <SelectValue placeholder={arg.placeholder ?? "Select…"} />
                  </SelectTrigger>
                  <SelectContent>
                    {arg.choices?.map((choice) => (
                      <SelectItem key={choice} value={choice} className="font-mono text-xs">
                        {choice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={arg.name}
                  value={String(values[arg.name] ?? "")}
                  onChange={(event) => set(arg.name, event.target.value)}
                  placeholder={arg.placeholder}
                  className="h-7 font-mono text-xs"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 pt-1">
        {spec.destructive ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="destructive" className="h-7" disabled={!canRun}>
                <Play className="h-3.5 w-3.5" /> Run
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Run destructive command?</AlertDialogTitle>
                <AlertDialogDescription className="font-mono text-xs">
                  Run spacetime {commandDisplayName(spec)}? This may be destructive.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="h-8 text-xs">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className={cn(buttonVariants({ variant: "destructive" }), "h-8 text-xs")}
                  onClick={() => onRun(values)}
                >
                  Run command
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button size="sm" className="h-7" disabled={!canRun} onClick={() => onRun(values)}>
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
        )}
      </div>
    </div>
  );
}
