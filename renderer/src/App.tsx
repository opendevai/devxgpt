import { useMemo, useState, useRef, useEffect } from "react";
import { Bot, Plus, UserRound, Trash2, MessageCircle, Square } from "lucide-react";
import { AI_Prompt } from "@/components/ui/animated-ai-input";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { cn, parseMessageContent } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
};

function createId() {
  return crypto.randomUUID();
}

export default function App() {
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [ollamaStatus, setOllamaStatus] = useState<"loading" | "connected" | "error">("loading");
  const abortControllerRef = useRef<AbortController | null>(null);

  const hasMessages = currentMessages.length > 0;

  // Auto-detect available models on component mount
  useEffect(() => {
    fetchAvailableModels();
    const interval = setInterval(fetchAvailableModels, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAvailableModels = async () => {
    try {
      const response = await fetch("http://localhost:11434/api/tags");
      if (!response.ok) throw new Error("Ollama not responding");
      
      const data = await response.json();
      const models = data.models?.map((m: any) => m.name) || [];
      
      if (models.length > 0) {
        setAvailableModels(models);
        setOllamaStatus("connected");
        
        // Set first model if not set
        if (!selectedModel && models.length > 0) {
          setSelectedModel(models[0]);
        }
      }
    } catch (error) {
      setOllamaStatus("error");
      setAvailableModels([]);
    }
  };

  const statusText = useMemo(() => {
    if (ollamaStatus === "loading") return "Connecting to Ollama...";
    if (ollamaStatus === "error") return "Ollama not running";
    if (isGenerating) return `Generating with ${selectedModel}`;
    return `Ready with ${selectedModel}`;
  }, [isGenerating, selectedModel, ollamaStatus]);

  const newChat = () => {
    if (isGenerating) return;
    if (hasMessages) {
      // Save current chat to history
      const chatTitle =
        currentMessages.find((m) => m.role === "user")?.text.slice(0, 50) ||
        "Untitled Chat";
      setChatHistory((prev) => [
        {
          id: crypto.randomUUID(),
          title: chatTitle,
          messages: currentMessages,
          timestamp: Date.now(),
        },
        ...prev,
      ]);
    }
    setCurrentMessages([]);
  };

  const loadChatFromHistory = (session: ChatSession) => {
    if (isGenerating) return;
    // Save current chat before loading new one
    if (hasMessages) {
      const chatTitle =
        currentMessages.find((m) => m.role === "user")?.text.slice(0, 50) ||
        "Untitled Chat";
      setChatHistory((prev) =>
        prev.map((h) =>
          h.id === session.id
            ? h
            : h.id === currentMessages[0]?.id
              ? { ...h, messages: currentMessages }
              : h
        )
      );
    }
    setCurrentMessages(session.messages);
  };

  const deleteChatFromHistory = (sessionId: string) => {
    setChatHistory((prev) => prev.filter((h) => h.id !== sessionId));
  };

  const interruptGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  };

  const sendMessage = async (prompt: string, model: string) => {
    const assistantId = createId();

    setCurrentMessages((currentMessages) => [
      ...currentMessages,
      { id: createId(), role: "user", text: prompt },
      { id: assistantId, role: "assistant", text: "" },
    ]);
    setIsGenerating(true);

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          prompt,
          stream: true,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`Ollama request failed with ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const json = JSON.parse(line) as { response?: string };
            setCurrentMessages((currentMessages) =>
              currentMessages.map((message) =>
                message.id === assistantId
                  ? { ...message, text: message.text + (json.response ?? "") }
                  : message
              )
            );
          } catch {
            // Ollama streams newline-delimited JSON; incomplete chunks can be ignored.
          }
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setCurrentMessages((currentMessages) =>
          currentMessages.map((chatMessage) =>
            chatMessage.id === assistantId
              ? {
                  ...chatMessage,
                  text: chatMessage.text + "\n\n[Generation interrupted]",
                }
              : chatMessage
          )
        );
      } else {
        const message =
          error instanceof Error
            ? error.message
            : "Could not reach the local model.";

        setCurrentMessages((currentMessages) =>
          currentMessages.map((chatMessage) =>
            chatMessage.id === assistantId
              ? {
                  ...chatMessage,
                  text: `I couldn't reach Ollama. ${message}`,
                }
              : chatMessage
          )
        );
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <main className="flex min-h-screen bg-white text-neutral-950">
      {/* Sidebar with History */}
      <aside className="hidden w-72 shrink-0 border-r border-gray-200 bg-gray-50 px-4 py-5 md:flex md:flex-col overflow-hidden flex-col">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
            DEVxGPT
          </p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Chat</h1>
        </div>

        <Button
          type="button"
          variant="outline"
          className="justify-start rounded-lg border-gray-300 bg-white text-gray-900 hover:bg-gray-100 font-medium"
          onClick={newChat}
          disabled={isGenerating}
        >
          <Plus className="mr-2 h-4 w-4" />
          New chat
        </Button>

        {/* Chat History */}
        <div className="mt-8 flex-1 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
            History
          </p>
          {chatHistory.length === 0 ? (
            <p className="text-xs text-gray-400 italic">No chat history yet</p>
          ) : (
            <div className="space-y-2">
              {chatHistory.map((session) => (
                <div
                  key={session.id}
                  className="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-white cursor-pointer"
                  onClick={() => loadChatFromHistory(session)}
                >
                  <MessageCircle className="h-4 w-4 flex-shrink-0 text-blue-600" />
                  <span className="flex-1 truncate text-xs">{session.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChatFromHistory(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3 w-3 text-red-500 hover:text-red-600" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Chat</h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-xs text-gray-500">{statusText}</p>
              {ollamaStatus === "connected" && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                  <span className="h-2 w-2 bg-green-600 rounded-full animate-pulse"></span>
                  {availableModels.length} models
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {isGenerating && (
              <Button
                type="button"
                variant="outline"
                className="rounded-lg border-red-300 bg-red-50 text-red-700 hover:bg-red-100 font-medium"
                onClick={interruptGeneration}
              >
                <Square className="mr-2 h-4 w-4 fill-current" />
                Stop
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="rounded-lg border-gray-300 bg-white text-gray-900 hover:bg-gray-100 md:hidden"
              onClick={newChat}
              disabled={isGenerating}
            >
              <Plus className="mr-2 h-4 w-4" />
              New
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 bg-white">
          {!hasMessages && (
            <div className="mx-auto flex max-w-3xl flex-col justify-center pt-10">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-blue-600">
                DEVxGPT
              </p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
                What should we build, debug, or untangle?
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-gray-600">
                Ask your local Ollama model for code, explanations, drafts, or
                a second pair of eyes. Get syntax-highlighted code with one-click copy.
              </p>
            </div>
          )}

          {hasMessages && (
            <div className="mx-auto flex max-w-4xl flex-col gap-6">
              {currentMessages.map((message) => (
                <article key={message.id} className="flex gap-4">
                  <div
                    className={cn(
                      "mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg flex-shrink-0",
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-900"
                    )}
                  >
                    {message.role === "user" ? (
                      <UserRound className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {message.role === "user" ? (
                      <div className="bg-blue-50 rounded-lg px-4 py-3 text-gray-900 whitespace-pre-wrap break-words border border-blue-100">
                        {message.text || "Thinking..."}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {parseMessageContent(message.text || "").map(
                          (segment, idx) =>
                            segment.type === "code" ? (
                              <CodeBlock
                                key={idx}
                                code={segment.content}
                                language={segment.language}
                              />
                            ) : (
                              <div
                                key={idx}
                                className="text-gray-700 leading-relaxed whitespace-pre-wrap break-words"
                              >
                                {segment.content}
                              </div>
                            )
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 bg-white px-4 py-4 sm:px-6">
          <AI_Prompt
            models={availableModels}
            model={selectedModel}
            onModelChange={setSelectedModel}
            onSubmit={sendMessage}
            disabled={isGenerating || ollamaStatus === "error"}
            placeholder="Ask me anything... (press Ctrl+Enter to send)"
            className="py-0"
          />
        </div>
      </section>
    </main>
  );
}
