type SSEHandler = (data: unknown) => void;

export function createSSEConnection(
  url: string,
  onMessage: SSEHandler,
  onError?: (err: Event) => void,
): () => void {
  let source: EventSource | null = null;
  let retryTimeout: ReturnType<typeof setTimeout> | null = null;
  let retryDelay = 1000;

  function connect() {
    source = new EventSource(url);

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
        retryDelay = 1000;
      } catch {
        // skip unparseable messages
      }
    };

    source.onerror = (err) => {
      onError?.(err);
      source?.close();
      retryTimeout = setTimeout(() => {
        retryDelay = Math.min(retryDelay * 2, 30_000);
        connect();
      }, retryDelay);
    };
  }

  connect();

  return () => {
    source?.close();
    if (retryTimeout) clearTimeout(retryTimeout);
  };
}
