import React, { useState, useEffect } from "react";
import FormattedText from "./FormattedText";
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Calculator,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Terminal,
  Sparkles,
  Eye,
  StickyNote,
  ArrowLeft,
} from "lucide-react";
import { resolveAsset } from "../utils/assets";

export default function PracticeView({
  questions,
  progress,
  onRecordAnswer,
  onToggleBookmark,
  onSaveNote,
  onOpenCalculator,
  onOpenImage,
  onExit,
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [showExhibitInline, setShowExhibitInline] = useState(true);

  const q = questions[index];

  useEffect(() => {
    setIndex(0);
    setSelected([]);
    setRevealed(false);
  }, [questions]);

  useEffect(() => {
    if (!q) return;
    const prev = progress.answers[q.id];
    if (prev && prev.selected) {
      setSelected(prev.selected.split(""));
      setRevealed(true);
    } else {
      setSelected([]);
      setRevealed(false);
    }
  }, [index, q?.id]);

  if (!q) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <p className="text-slate-600 dark:text-slate-300">Không có câu hỏi nào khớp bộ lọc.</p>
        <button
          onClick={onExit}
          className="mt-4 rounded bg-[#004a7c] px-4 py-2 text-sm font-semibold text-white"
        >
          Quay lại Dashboard
        </button>
      </div>
    );
  }

  const optionKeys = Object.keys(q.options || {}).sort();
  const requiredCount = Math.max(1, (q.correct_answer || "").length);
  const isMulti =
    requiredCount > 1 ||
    /choose\s+(two|three|four|2|3|4)/i.test(q.question || "");
  const isBookmarked = Boolean(progress.bookmarks[q.id]);
  const noteVal = progress.notes[q.id] || "";

  const handleSelectOption = (key) => {
    if (revealed) return;
    if (isMulti) {
      setSelected((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key].sort()
      );
    } else {
      const nextSel = [key];
      setSelected(nextSel);
      submitSelection(nextSel);
    }
  };

  const submitSelection = (selList = selected) => {
    const joined = [...selList].sort().join("");
    const target = (q.correct_answer || "").split("").sort().join("");
    const isCorrect = joined.length > 0 && joined === target;
    setRevealed(true);
    onRecordAnswer(q.id, joined, isCorrect);
  };

  const handleRevealOnly = () => {
    setRevealed(true);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col p-3 md:p-5">
      {/* Pearson VUE Window Frame */}
      <div className="flex flex-1 flex-col overflow-hidden rounded border border-slate-400 bg-white shadow-md dark:border-slate-700 dark:bg-slate-900">
        {/* Top Pearson VUE Sub-header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-[#e8f0f7] px-4 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onExit}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </button>
            <span className="font-bold text-[#004a7c] dark:text-sky-300">
              Item {index + 1} of {questions.length}
            </span>
            <span className="rounded bg-white px-2 py-0.5 font-mono text-slate-600 dark:bg-slate-900 dark:text-slate-300">
              {q.id} • {q.domain} → {q.topic}
            </span>
            {q.exam_sources && (
              <span className="hidden rounded bg-sky-100 px-2 py-0.5 font-mono text-[11px] text-sky-900 sm:inline-block dark:bg-sky-900/40 dark:text-sky-200">
                {q.exam_sources.join(" + ")}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={isBookmarked}
                onChange={() => onToggleBookmark(q.id)}
                className="accent-[#004a7c]"
              />
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? "fill-amber-500 text-amber-500" : ""}`} />
              Mark / Lưu câu
            </label>
            <button
              onClick={onOpenCalculator}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              <Calculator className="h-3.5 w-3.5" />
              Calculator
            </button>
            {q.image && (
              <button
                onClick={() => onOpenImage(resolveAsset(q.image), `${q.id} — Ảnh gốc Visual CertExam`)}
                className="inline-flex items-center gap-1 rounded border border-[#004a7c] bg-[#004a7c] px-2.5 py-1 font-medium text-white hover:bg-[#003a63]"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Xem ảnh gốc
              </button>
            )}
          </div>
        </div>

        {/* Main Pearson VUE Question Canvas */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 md:p-7">
          {q.is_custom_completed && (
            <div className="flex items-start gap-2.5 rounded border border-violet-300 bg-violet-50 px-3.5 py-2.5 text-xs text-violet-900 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
              <div>
                <span className="font-bold">Câu này tự chế (bổ sung phần bị cắt):</span> Ảnh gốc
                không hiển thị hết các lựa chọn hoặc đáp án do hình exhibit dài, nên câu hỏi/lựa chọn
                đã được hoàn thiện bổ sung. Bấm <b>Xem ảnh gốc</b> để đối chiếu thêm.
              </div>
            </div>
          )}

          {/* Question Stem */}
          <div className="text-[15px] leading-relaxed font-medium text-slate-900 md:text-base dark:text-slate-100">
            {q.question}
          </div>

          {/* Exhibit / Drag & Drop Spoiler-Free Diagram Preview */}
          {q.exhibit_image && (
            <div className="rounded border border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {q.is_drag_drop
                    ? "Giao diện Drag & Drop (bấm ảnh để phóng to)"
                    : "Exhibit / Hình minh họa từ đề gốc"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowExhibitInline((v) => !v)}
                    className="text-[#0066a1] hover:underline dark:text-sky-400"
                  >
                    {showExhibitInline ? "Thu gọn" : "Hiện ảnh"}
                  </button>
                  <button
                    onClick={() => onOpenImage(resolveAsset(q.exhibit_image), `${q.id} — Exhibit`)}
                    className="font-semibold text-[#0066a1] hover:underline dark:text-sky-400"
                  >
                    Phóng to ↗
                  </button>
                </div>
              </div>
              {showExhibitInline && (
                <img
                  src={resolveAsset(q.exhibit_image)}
                  alt={q.id}
                  onClick={() => onOpenImage(resolveAsset(q.exhibit_image), `${q.id} — Exhibit`)}
                  className="max-h-96 cursor-zoom-in rounded border border-slate-300 bg-white object-contain dark:border-slate-700"
                />
              )}
            </div>
          )}

          {/* Answer Options */}
          {optionKeys.length > 0 && (
            <div className="space-y-2.5">
              {optionKeys.map((key) => {
                const isSel = selected.includes(key);
                const isCorrectOpt = (q.correct_answer || "").includes(key);

                let borderClass =
                  "border-slate-300 hover:border-[#0066a1] hover:bg-sky-50/40 dark:border-slate-700 dark:hover:border-sky-500 dark:hover:bg-slate-800/70";
                if (revealed) {
                  if (isCorrectOpt) {
                    borderClass =
                      "border-emerald-500 bg-emerald-50/80 dark:border-emerald-600 dark:bg-emerald-950/40";
                  } else if (isSel && !isCorrectOpt) {
                    borderClass =
                      "border-rose-400 bg-rose-50/80 dark:border-rose-600 dark:bg-rose-950/40";
                  } else {
                    borderClass = "border-slate-200 opacity-75 dark:border-slate-800";
                  }
                } else if (isSel) {
                  borderClass =
                    "border-[#004a7c] bg-sky-50 dark:border-sky-500 dark:bg-sky-950/40";
                }

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectOption(key)}
                    className={`flex w-full items-start gap-3 rounded border px-4 py-3 text-left transition ${borderClass}`}
                  >
                    <input
                      type={isMulti ? "checkbox" : "radio"}
                      checked={isSel}
                      readOnly
                      className="mt-1 h-4 w-4 shrink-0 accent-[#004a7c]"
                    />
                    <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">
                      {key}.
                    </span>
                    <span className="flex-1 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                      {q.options[key]}
                    </span>
                    {revealed && isCorrectOpt && (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {revealed && isSel && !isCorrectOpt && (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Action buttons before reveal */}
          <div className="flex flex-wrap items-center gap-3">
            {isMulti && !revealed && (
              <button
                onClick={() => submitSelection(selected)}
                disabled={selected.length === 0}
                className="rounded bg-[#004a7c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003a63] disabled:opacity-50"
              >
                Kiểm tra đáp án ({selected.length}/{requiredCount})
              </button>
            )}
            {!revealed && (
              <button
                onClick={handleRevealOnly}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Eye className="h-4 w-4" />
                Show Answer
              </button>
            )}
          </div>

          {/* Pearson VUE Yellow-tint Answer + Detailed Explanation Box */}
          {revealed && (
            <div className="space-y-4 rounded border border-amber-300 bg-[#fffef0] p-4 shadow-xs dark:border-amber-800/70 dark:bg-slate-800/80">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2.5 dark:border-slate-700">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Đáp án đúng:{" "}
                  <span className="rounded bg-emerald-600 px-2 py-0.5 font-mono text-white">
                    {q.correct_answer || "Xem ảnh gốc"}
                  </span>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {q.domain} • {q.topic}
                </span>
              </div>

              {/* Detailed Explanation (Boson ExSim-Max style) */}
              <div className="space-y-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                <div className="font-semibold text-[#004a7c] dark:text-sky-300">
                  Giải thích chi tiết (Boson-style Explanation):
                </div>
                <FormattedText text={q.explanation?.summary} />
                {q.explanation?.why_correct && (
                  <div className="rounded border border-emerald-200 bg-emerald-50/90 p-3 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/35 dark:text-emerald-200">
                    <div className="mb-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                      ✓ Lý do đáp án đúng:
                    </div>
                    <FormattedText text={q.explanation.why_correct} />
                  </div>
                )}
                {q.explanation?.why_others_wrong && (
                  <div className="rounded border border-slate-200 bg-slate-100/90 p-3 text-slate-800 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300">
                    <div className="mb-1.5 font-semibold text-slate-900 dark:text-slate-100">
                      ✗ Phân tích & loại trừ các đáp án sai:
                    </div>
                    <FormattedText text={q.explanation.why_others_wrong} />
                  </div>
                )}
              </div>

              {/* CLI / Formula */}
              {q.explanation?.cli_or_formula && (
                <div className="rounded border border-slate-800 bg-slate-950 p-3 text-xs text-emerald-300">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-slate-400">
                    <Terminal className="h-3.5 w-3.5" />
                    Lệnh CLI / Công thức liên quan
                  </div>
                  <pre className="overflow-x-auto font-mono whitespace-pre-wrap">
                    {q.explanation.cli_or_formula}
                  </pre>
                </div>
              )}

              {/* Web References */}
              {q.references && q.references.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    Tham chiếu Web:
                  </span>
                  {q.references.map((ref, idx) => (
                    <a
                      key={idx}
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-1 font-medium text-[#004a7c] hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {ref.title}
                    </a>
                  ))}
                </div>
              )}

              {/* Personal Note */}
              <div className="border-t border-amber-200 pt-3 dark:border-slate-700">
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <StickyNote className="h-3.5 w-3.5" />
                  Ghi chú cá nhân (tự lưu vào trình duyệt)
                </label>
                <textarea
                  rows={2}
                  value={noteVal}
                  onChange={(e) => onSaveNote(q.id, e.target.value)}
                  placeholder="Ghi mẹo nhớ nhanh cho câu này..."
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Pearson VUE Bottom Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-300 bg-[#e8f0f7] px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="inline-flex items-center gap-1 rounded border border-slate-400 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              disabled={index === questions.length - 1}
              className="inline-flex items-center gap-1 rounded border border-[#004a7c] bg-[#004a7c] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#003a63] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-600 dark:text-slate-300">Tới câu:</span>
            <input
              type="number"
              min={1}
              max={questions.length}
              value={index + 1}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v >= 1 && v <= questions.length) setIndex(v - 1);
              }}
              className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            />
            <span className="text-slate-500 dark:text-slate-400">/ {questions.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
