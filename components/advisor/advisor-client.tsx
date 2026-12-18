"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Send,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  User,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import type { AdvisorResponse } from "@/lib/ai/advisor";
import { useStudentStore } from "@/components/providers/student-store";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/card";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  response?: AdvisorResponse;
}

const STARTER_PROMPTS = [
  "Compare UT Austin, Texas A&M, and UT Dallas for Computer Science under $25k net price",
  "How does the Texas Top 10% automatic admission rule work?",
  "What are the most affordable Texas nursing schools and community college pathways?",
  "What Texas scholarships and grants are available for families under $75,000 income?",
  "Best engineering universities in Houston or Dallas-Fort Worth with strong graduation rates",
];

function renderFormattedText(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    if (trimmed.startsWith("### ")) {
      return (
        <h3
          key={i}
          className="font-display text-sm font-bold text-[#22D3EE] mt-2 mb-1"
        >
          {trimmed.replace("### ", "")}
        </h3>
      );
    }
    if (trimmed.startsWith("> ")) {
      return (
        <div
          key={i}
          className="mt-2 rounded-xl border border-slate-700/70 bg-[#080D18]/80 px-3 py-2 text-xs text-[#94A3B8]"
        >
          {trimmed.replace(/^>\s*/, "").replace(/\*\*/g, "")}
        </div>
      );
    }
    // Render inline bold segments safely without dangerouslySetInnerHTML
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="text-sm leading-relaxed text-slate-200">
        {parts.map((part, idx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={idx} className="font-semibold text-[#F8FAFC]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
          )
        )}
      </p>
    );
  });
}

export function AdvisorClient() {
  const { profile, savedSlugs } = useStudentStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usePersonalContext, setUsePersonalContext] = useState(true);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;
    setError(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          studentContext: usePersonalContext
            ? {
                texasResident: profile.texasResident,
                annualBudget: profile.annualBudget,
                preferredMajors: profile.preferredMajors,
                preferredRegions: profile.preferredRegions,
                savedSlugs,
              }
            : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to get advisor response.");
        return;
      }

      const advisorData = data as AdvisorResponse;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: advisorData.answer,
          response: advisorData,
        },
      ]);
    } catch {
      setError("Network error contacting Advisor API. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="cyan" className="mb-2">
            <Bot className="h-3.5 w-3.5" />
            Retrieval-Augmented Grounded Advisor
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
            AI Texas College Advisor
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Ask about Texas universities, majors, net price, scholarships, Top
            10% admission, or transfer pathways — grounded strictly in verified
            IPEDS & THECB data.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-700/70 bg-[#111827] px-3 py-2 text-xs text-slate-300 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={usePersonalContext}
            onChange={(e) => setUsePersonalContext(e.target.checked)}
            className="h-4 w-4 rounded accent-[#22D3EE]"
          />
          Include my budget & major preferences
        </label>
      </div>

      {/* Chat Viewport */}
      <div className="glass-panel rounded-[22px] p-4 sm:p-6 min-h-[460px] flex flex-col justify-between gap-6">
        <div className="space-y-5">
          {messages.length === 0 ? (
            <div className="py-8 text-center space-y-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#22D3EE]/20 to-[#8B5CF6]/20 border border-[#22D3EE]/30 text-[#22D3EE]">
                <Sparkles className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                  What would you like to explore in Texas?
                </h2>
                <p className="text-xs text-[#94A3B8] max-w-lg mx-auto">
                  Every response cites official College Scorecard / IPEDS
                  institutions and verified THECB scholarship links. Works with
                  OpenAI, Azure OpenAI, or zero-key Verified Retrieval Mode.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 max-w-3xl mx-auto text-left">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-2xl border border-slate-700/70 bg-[#0B1221] p-3.5 text-xs text-slate-200 hover:border-[#22D3EE]/50 hover:bg-[#172033] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE] mt-1">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-2xl p-4 space-y-4 ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-[#22D3EE]/20 to-[#60A5FA]/20 border border-[#22D3EE]/35 text-[#F8FAFC]"
                      : "bg-[#0B1221] border border-slate-800 text-slate-200"
                  }`}
                >
                  {msg.role === "assistant" && msg.response && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          msg.response.mode === "grounded_retrieval"
                            ? "blue"
                            : "emerald"
                        }
                      >
                        {msg.response.mode === "openai"
                          ? "OpenAI Grounded RAG"
                          : msg.response.mode === "azure_openai"
                            ? "Azure OpenAI Grounded RAG"
                            : "Verified IPEDS Retrieval Mode"}
                      </Badge>
                    </div>
                  )}

                  <div className="space-y-1">
                    {msg.role === "user" ? (
                      <p className="text-sm">{msg.content}</p>
                    ) : (
                      renderFormattedText(msg.content)
                    )}
                  </div>

                  {/* Matched Quick Cards */}
                  {msg.response && msg.response.matchedUniversities.length > 0 && (
                    <div className="space-y-2 border-t border-slate-800 pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                        Referenced Verified Campuses
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {msg.response.matchedUniversities.slice(0, 4).map((u) => (
                          <Link
                            key={u.slug}
                            href={`/universities/${u.slug}`}
                            className="rounded-xl border border-slate-800 bg-[#111827] p-3 hover:border-[#22D3EE]/50 transition-colors flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#F8FAFC] truncate">
                                {u.name}
                              </p>
                              <p className="text-[11px] text-[#94A3B8]">
                                {u.city} · Net: {formatCurrency(u.avgNetPrice)} ·
                                Grad: {formatPercent(u.graduationRate6Yr, 0)}
                              </p>
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#22D3EE] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Official Source Citations */}
                  {msg.response && msg.response.citations.length > 0 && (
                    <div className="space-y-1.5 border-t border-slate-800 pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                        Verified Sources & Reporting Dates
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.response.citations.slice(0, 6).map((c, idx) => (
                          <a
                            key={idx}
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700/70 bg-[#172033]/70 px-2.5 py-1 text-[11px] text-[#94A3B8] hover:text-[#22D3EE] transition-colors"
                          >
                            <span className="max-w-[200px] truncate">
                              {c.title}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ))}
                      </div>
                      <p className="text-[10px] text-slate-500 pt-1">
                        {msg.response.uncertaintyNotice}
                      </p>
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/20 text-[#C4B5FD] mt-1">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#22D3EE]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Retrieving verified Texas IPEDS & THECB records...
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300"
            >
              {error}
            </div>
          )}
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex flex-col sm:flex-row gap-2.5 border-t border-slate-800 pt-4"
        >
          <Input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Texas colleges, majors, net price, scholarships, or Top 10% rules..."
            aria-label="Ask the Texas College Advisor"
            disabled={loading}
            className="flex-1"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={loading || input.trim().length < 2}
          >
            <Send className="h-4 w-4" />
            Ask Advisor
          </Button>
        </form>
      </div>

      <div className="flex items-start gap-2.5 text-xs text-[#94A3B8]">
        <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
        <p>
          All LLM API keys remain strictly server-side. No GPA or test scores
          are sent to external model providers.
        </p>
      </div>
    </div>
  );
}
