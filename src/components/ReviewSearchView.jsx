import React, { useState, useMemo } from "react";
import FormattedText from "./FormattedText";
import {
  Search,
  RotateCw,
  Download,
  Upload,
  Play,
  Bookmark,
  XCircle,
  ExternalLink,
  Image as ImageIcon,
} from "lucide-react";
import { exportProgressJson } from "../utils/storage";
import { resolveAsset } from "../utils/assets";

export default function ReviewSearchView({
  questions,
  progress,
  initialTab = "search",
  onStartPractice,
  onImportProgress,
  onOpenImage,
}) {
  const [tab, setTab] = useState(initialTab); // search | wrong | bookmarks | flashcard
  const [query, setQuery] = useState("");
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  const wrongList = useMemo(
    () =>
      questions.filter((q) => {
        const a = progress.answers[q.id];
        return a && !a.correct;
      }),
    [questions, progress]
  );

  const bookmarkList = useMemo(
    () => questions.filter((q) => progress.bookmarks[q.id]),
    [questions, progress]
  );

  const searchResults = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    if (!qLower) return questions.slice(0, 60);
    return questions
      .filter((item) => {
        const hay = [
          item.id,
          item.question,
          item.domain,
          item.topic,
          Object.values(item.options || {}).join(" "),
          item.explanation?.cli_or_formula || "",
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(qLower);
      })
      .slice(0, 100);
  }, [questions, query]);

  const activeList =
    tab === "wrong"
      ? wrongList
      : tab === "bookmarks"
      ? bookmarkList
      : searchResults;

  const flashPool = wrongList.length > 0 ? wrongList : bookmarkList.length > 0 ? bookmarkList : questions;
  const fcItem = flashPool[fcIndex % Math.max(1, flashPool.length)];

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        onImportProgress(parsed);
        alert("Đã nhập tiến độ học thành công!");
      } catch {
        alert("File JSON không hợp lệ.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-6">
      {/* Header & Export/Import */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("search")}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold ${
              tab === "search"
                ? "border-[#004a7c] bg-[#004a7c] text-white"
                : "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            Tìm kiếm toàn văn
          </button>
          <button
            onClick={() => setTab("wrong")}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold ${
              tab === "wrong"
                ? "border-rose-700 bg-rose-600 text-white"
                : "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <XCircle className="h-3.5 w-3.5" />
            Sổ tay câu sai ({wrongList.length})
          </button>
          <button
            onClick={() => setTab("bookmarks")}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold ${
              tab === "bookmarks"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Đã đánh dấu ({bookmarkList.length})
          </button>
          <button
            onClick={() => {
              setTab("flashcard");
              setFcFlipped(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold ${
              tab === "flashcard"
                ? "border-[#004a7c] bg-[#004a7c] text-white"
                : "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            Ôn Flashcard ({flashPool.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportProgressJson(progress)}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export tiến độ
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Upload className="h-3.5 w-3.5" />
            Import JSON
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>

      {/* Flashcard Mode */}
      {tab === "flashcard" && fcItem ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <div
            onClick={() => setFcFlipped((v) => !v)}
            className="min-h-[280px] cursor-pointer rounded border-2 border-[#004a7c] bg-white p-6 shadow-md transition hover:shadow-lg dark:border-sky-600 dark:bg-slate-900"
          >
            <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Flashcard {(fcIndex % flashPool.length) + 1} / {flashPool.length} • {fcItem.topic}
              </span>
              <span className="font-semibold text-[#0066a1] dark:text-sky-400">
                {fcFlipped ? "Mặt sau: Đáp án & Explain" : "Mặt trước: Bấm để lật"}
              </span>
            </div>

            {!fcFlipped ? (
              <div className="space-y-3">
                <div className="text-base font-semibold text-slate-900 dark:text-white">
                  {fcItem.question}
                </div>
                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {Object.entries(fcItem.options || {}).map(([k, v]) => (
                    <div key={k}>
                      <b>{k}.</b> {v}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  Đáp án đúng: {fcItem.correct_answer} —{" "}
                  {fcItem.correct_answer
                    ?.split("")
                    .map((k) => fcItem.options?.[k])
                    .filter(Boolean)
                    .join(" | ")}
                </div>
                <div className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {fcItem.explanation?.summary && <FormattedText text={fcItem.explanation.summary} />}
                  {fcItem.explanation?.why_correct && (
                    <div className="rounded bg-emerald-50/90 p-2.5 text-xs text-emerald-950 dark:bg-emerald-950/35 dark:text-emerald-200">
                      <div className="mb-1 font-semibold">✓ Lý do đáp án đúng:</div>
                      <FormattedText text={fcItem.explanation.why_correct} />
                    </div>
                  )}
                  {fcItem.explanation?.why_others_wrong && (
                    <div className="rounded bg-slate-100 p-2.5 text-xs text-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                      <div className="mb-1 font-semibold">✗ Loại trừ đáp án sai:</div>
                      <FormattedText text={fcItem.explanation.why_others_wrong} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setFcIndex((i) => (i - 1 + flashPool.length) % flashPool.length);
                setFcFlipped(false);
              }}
              className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              ← Thẻ trước
            </button>
            <button
              onClick={() => {
                setFcIndex((i) => (i + 1) % flashPool.length);
                setFcFlipped(false);
              }}
              className="rounded bg-[#004a7c] px-4 py-2 text-xs font-semibold text-white"
            >
              Thẻ tiếp →
            </button>
          </div>
        </div>
      ) : (
        <>
          {tab === "search" && (
            <div className="relative">
              <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm câu hỏi, lệnh CLI (ví dụ: ospf, 802.1Q, standby, 255.255.252.0, Q120)..."
                className="w-full rounded border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          )}

          {activeList.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={() => onStartPractice(activeList)}
                className="inline-flex items-center gap-1.5 rounded bg-[#004a7c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003a63]"
              >
                <Play className="h-3.5 w-3.5" />
                Luyện tập danh sách này ({activeList.length} câu)
              </button>
            </div>
          )}

          <div className="space-y-3">
            {activeList.length === 0 ? (
              <div className="rounded border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                Chưa có câu hỏi nào trong mục này.
              </div>
            ) : (
              activeList.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#004a7c] dark:text-sky-400">
                      {q.id} • {q.domain} → {q.topic}
                    </span>
                    <div className="flex items-center gap-2">
                      {q.image && (
                        <button
                          onClick={() => onOpenImage(resolveAsset(q.image), q.id)}
                          className="inline-flex items-center gap-1 text-[#0066a1] hover:underline dark:text-sky-400"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          Ảnh gốc
                        </button>
                      )}
                      <button
                        onClick={() => onStartPractice(activeList, idx)}
                        className="rounded bg-sky-100 px-2 py-0.5 font-semibold text-[#004a7c] hover:bg-sky-200 dark:bg-sky-900/40 dark:text-sky-300"
                      >
                        Làm câu này →
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-sm font-medium text-slate-900 dark:text-white">
                    {q.question}
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-emerald-800 dark:text-emerald-300">
                    <div>
                      Đáp án: <b>{q.correct_answer || "Xem ảnh gốc"}</b>
                    </div>
                    {q.explanation?.why_correct && <FormattedText text={q.explanation.why_correct} />}
                  </div>
                  {q.references?.[0] && (
                    <a
                      href={q.references[0].url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0066a1] dark:text-slate-400"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {q.references[0].title}
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
