import { AgentProvider } from "@/components/AgentContext";
import ChatInterface from "@/components/ChatInterface";
import SpinnerPanel from "@/components/SpinnerPanel";
import SplitView from "@/components/SplitView";

export default function Home() {
  return (
    <main className="h-dvh w-screen">
      <AgentProvider>
        <SplitView left={<ChatInterface />} right={<SpinnerPanel />} />
      </AgentProvider>
    </main>
  );
}
