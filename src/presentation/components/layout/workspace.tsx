import type { TConnection } from "@/domain/connection/connection";
import { MainPanel } from "@/presentation/components/layout/main-panel";
import { Sidebar } from "@/presentation/components/layout/sidebar";
import { TopToolbar } from "@/presentation/components/layout/top-toolbar";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/presentation/components/ui/resizable";

export function Workspace({ connection }: { connection: TConnection }) {
  return (
    <div className="flex h-full flex-col">
      <TopToolbar connection={connection} />
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel defaultSize={20} minSize={14} maxSize={34} className="bg-sidebar">
          <Sidebar connection={connection} />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={80}>
          <MainPanel connection={connection} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
