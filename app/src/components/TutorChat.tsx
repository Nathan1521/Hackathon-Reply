"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Lightbulb, BookOpenCheck, Lock, Sparkles } from "lucide-react";
import type { Exercise } from "@/lib/course-content";
import {
  type ChatMsg,
  type EngineState,
  initialState,
  introMessage,
  respond,
  hintMessage,
  canShowSolution,
  solutionMessage,
} from "@/lib/tutor-engine";
import { RichText, cx } from "./ui";

export type ChatSnapshot = { messages: ChatMsg[]; state: EngineState; exercise: Exercise };

export default function TutorChat({
  exercise,
  hintLevels = 3,
  solutionPolicy = "apres_indices",
  compact = false,
  onChange,
  suggestions = true,
}: {
  exercise: Exercise;
  hintLevels?: number;
  solutionPolicy?: string;
  compact?: boolean;
  onChange?: (s: ChatSnapshot) => void;
  suggestions?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([introMessage(exercise)]);
  const [state, setState] = useState<EngineState>(initialState());
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([introMessage(exercise)]);
    setState(initialState());
  }, [exercise]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
    onChange?.({ messages, state, exercise });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, state]);

  function push(student: string | null, reply: { msg: ChatMsg; state: EngineState }) {
    if (student) setMessages((m) => [...m, { role: "student", content: student }]);
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, reply.msg]);
      setState(reply.state);
      setTyping(false);
    }, 550 + Math.min(reply.msg.content.length * 4, 900));
  }

  function send(text: string) {
    const t = text.trim();
    if (!t || typing) return;
    setInput("");
    const recent = messages.filter((m) => m.role === "student").map((m) => m.content);
    push(t, respond(exercise, state, t, recent, solutionPolicy, hintLevels));
  }

  const solutionOk = canShowSolution(state, solutionPolicy, hintLevels);
  const maxHints = Math.min(hintLevels, 3);
  const quick =
    exercise.ref === "TD4-Q2"
      ? ["Je prends la plus grosse pièce : 4 + 1 + 1", "3 + 3, ça fait 2 pièces !", "Donne-moi la solution"]
      : exercise.ref === "TD3-Q2"
        ? ["Je prends la plus courte", "Celle qui finit le plus tôt", "Je bloque"]
        : ["C'est en O(n²)", "On peut stocker dans un tableau", "Je bloque"];

  return (
    <div className={cx("flex flex-col overflow-hidden", compact ? "h-[460px]" : "h-full")}>
      <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
        {messages.map((m, i) => (
          <div key={i} className={cx("rise flex", m.role === "student" ? "justify-end" : "justify-start")}>
            <div
              className={cx(
                "max-w-[85%] rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed",
                m.role === "student" && "rounded-br-md bg-ink text-paper",
                m.role === "tutor" && !m.kind && "rounded-bl-md bg-white border border-line",
                m.kind === "intro" && "rounded-bl-md bg-white border border-line",
                m.kind === "hint" && "rounded-bl-md border border-gold/40 bg-gold-soft",
                m.kind === "solution" && "rounded-bl-md border border-accent/30 bg-accent-soft",
                m.kind === "refusal" && "rounded-bl-md border border-line bg-white"
              )}
            >
              {m.kind === "refusal" && (
                <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-muted">
                  <Lock size={12} /> Le corrigé reste confidentiel
                </div>
              )}
              <RichText text={m.content} />
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex gap-1 px-2 py-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-faint" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-line bg-card px-3 pb-3 pt-2.5 sm:px-4">
        {suggestions && messages.length < 4 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="cursor-pointer rounded-full border border-line bg-white px-3 py-1 text-[12.5px] text-ink-2 hover:border-ink-2"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <button
            disabled={typing || state.hints >= maxHints}
            onClick={() => push(null, hintMessage(exercise, state, hintLevels))}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-[12.5px] font-medium text-[#8a6118] disabled:cursor-default disabled:opacity-40"
          >
            <Lightbulb size={13} /> Indice {Math.min(state.hints + 1, maxHints)}/{maxHints}
          </button>
          <button
            disabled={typing || !solutionOk || state.solutionShown}
            onClick={() => push(null, solutionMessage(exercise, state))}
            title={solutionOk ? "" : "Disponible après une tentative et tous les indices"}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-[12.5px] font-medium text-accent disabled:cursor-default disabled:opacity-40"
          >
            {solutionOk ? <BookOpenCheck size={13} /> : <Lock size={13} />} Voir la correction
          </button>
          {state.done && (
            <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent">
              <Sparkles size={13} /> Exercice résolu
            </span>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2 rounded-2xl border border-line-2 bg-white p-1.5 pl-4 focus-within:border-ink"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder="Écris ta démarche, même incomplète…"
            className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent py-2 text-[14.5px] outline-none placeholder:text-faint"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            aria-label="Envoyer"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl bg-ink text-paper disabled:opacity-30"
          >
            <ArrowUp size={17} />
          </button>
        </form>
      </div>
    </div>
  );
}
