import { AppLayout } from './components/layout/AppLayout';
import { GlobeView } from './components/globe/GlobeView';
import { FeedPanel } from './components/panels/FeedPanel';
import { DetailPanel } from './components/panels/DetailPanel';
import { TimelineBar } from './components/panels/TimelineBar';
import { useAISStream } from './hooks/useAISStream';

export function App() {
  useAISStream();

  return (
    <AppLayout>
      <GlobeView />
      <FeedPanel />
      <DetailPanel />
      <TimelineBar />
    </AppLayout>
  );
}
