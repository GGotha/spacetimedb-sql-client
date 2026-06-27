import { QueryClientProvider } from "@tanstack/react-query";
import { Workspace } from "@/presentation/components/layout/workspace";
import { Toaster } from "@/presentation/components/ui/sonner";
import { TooltipProvider } from "@/presentation/components/ui/tooltip";
import { ConnectionManager } from "@/presentation/features/connections/connection-manager";
import { useConnections } from "@/presentation/features/connections/use-connections";
import { queryClient } from "@/presentation/query-client";
import { useActiveConnection } from "@/presentation/state/connection-store";
import { ThemeProvider } from "@/presentation/theme/theme-provider";

function Root() {
  useConnections();
  const active = useActiveConnection();
  if (!active) return <ConnectionManager />;
  return <Workspace connection={active} />;
}

export function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={200}>
          <Root />
          <Toaster position="bottom-right" closeButton />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
