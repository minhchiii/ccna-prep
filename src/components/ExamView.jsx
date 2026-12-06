import React, { useState, useEffect, useMemo } from "react";
import FormattedText from "./FormattedText";
import {
  Clock,
  Flag,
  Calculator,
  Grid,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { DOMAINS } from "../data/knowledgeHub";
import { resolveAsset } from "../utils/assets";

function sampleWeightedExam(allQuestions, count = 100) {
  const usable = allQuestions.filter((q) => Object.keys(q.options || {}).length >= 2 && q.correct_answer);
  const picked = [];
  const usedIds = new Set();

  DOMAINS.forEach((d) => {
    const quota = Math.round((d.weight / 100) * count);
    const pool = usable
      .filter((q) => q.domain === d.id)
      .sort(() => Math.random() - 0.5);
    for (const q of pool.slice(0, quota)) {
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        picked.push(q);
      }
    }
  });

  if (picked.length < count) {
    const rest = usable
      .filter((q) => !usedIds.has(q.id))
      .sort(() => Math.random() - 0.5);
    picked.push(...rest.slice(0, count - picked.length));
  }
  return picked.slice(0, count).sort(() => Math.random() - 0.5);
}

export default function ExamView({
  questions,
  onSaveExamResult,
  onOpenCalculator,
  onOpenImage,
  onExit,
}) {
  const [examQuestions, setExamQuestions] = useState(() => sampleWeightedExam(questions, 100));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(120 * 60);
  const [showReviewGrid, setShowReviewGrid] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          handleFinish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [submitted]);

  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const results = useMemo(() => {
    if (!submitted) return null;
    let correct = 0;
    const domainStats = {};
    DOMAINS.forEach((d) => {
      domainStats[d.id] = { total: 0, correct: 0, weight: d.weight };
    });

    examQuestions.forEach((q) => {
      const sel = (answers[q.id] || []).slice().sort().join("");
      const ans = (q.correct_answer || "").split("").sort().join("");
      const ok = sel.length > 0 && sel === ans;
      if (ok) correct += 1;
      if (!domainStats[q.domain]) domainStats[q.domain] = { total: 0, correct: 0, weight: 0 };
      domainStats[q.domain].total += 1;
      if (ok) domainStats[q.domain].correct += 1;
    });

    const score1000 = Math.round(300 + (correct / Math.max(1, examQuestions.length)) * 700);
    return { correct, total: examQuestions.length, score1000, domainStats };
  }, [submitted, examQuestions, answers]);

  const handleFinish = () => {
    setSubmitted(true);
    setShowReviewGrid(false);
  };

  useEffect(() => {
    if (submitted && results) {
      onSaveExamResult({
        id: Date.now(),
        date: new Date().toISOString(),
        score1000: results.score1000,
        total: results.total,
        correct: results.correct,
        domainStats: results.domainStats,
      });
    }
  }, [submitted]);

  const restartExam = () => {
    setExamQuestions(sampleWeightedExam(questions, 100));
    setIndex(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft(120 * 60);
    setSubmitted(false);
    setShowReviewGrid(false);
  };

  if (submitted && results) {
    const passed = results.score1000 >= 825;
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
        <div className="rounded border border-slate-300 bg-white shadow-md dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#004a7c] px-6 py-4 text-white">
            <div>
              <div className="text-xs uppercase tracking-wider text-sky-200">
                Pearson VUE Examination Score Report
              </div>
              <h1 className="text-xl font-bold">200-301 Cisco Certified Network Associate (CCNA)</h1>
            </div>
            <div className="text-right">
              <div className="text-3xl font-extrabold">{results.score1000} / 1000</div>
              <div
                className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${
                  passed ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                }`}
              >
                {passed ? "PASS (Mốc đạt: 825)" : "FAIL (Mốc đạt: 825)"}
              </div>
            </div>
          </div>

          <div className="space-y-5 p-6">
            <div className="text-sm text-slate-700 dark:text-slate-300">
              Bạn trả lời đúng <b>{results.correct}</b> / <b>{results.total}</b> câu hỏi. Dưới đây là tỷ lệ điểm theo từng Domain:
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {DOMAINS.map((d) => {
                const st = results.domainStats[d.id] || { total: 0, correct: 0 };
                const pct = st.total ? Math.round((st.correct / st.total) * 100) : 0;
                return (
                  <div
                    key={d.id}
                    className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <div className="flex justify-between text-sm font-semibold">
                      <span>{d.id}</span>
                      <span>
                        {st.correct}/{st.total} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: d.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={restartExam}
                className="inline-flex items-center gap-2 rounded bg-[#004a7c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003a63]"
              >
                <RotateCcw className="h-4 w-4" />
                Làm đề thi mới (100 câu)
              </button>
              <button
                onClick={onExit}
                className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Về Dashboard
              </button>
            </div>

            {/* Detailed Review List */}
            <div className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Xem lại toàn bộ bài thi &amp; Giải thích
              </h2>
              {examQuestions.map((q, i) => {
                const sel = (answers[q.id] || []).slice().sort().join("");
                const ok = sel && sel === (q.correct_answer || "").split("").sort().join("");
                return (
                  <div
                    key={q.id}
                    className={`rounded border p-4 text-sm ${
                      ok
                        ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                        : "border-rose-200 bg-rose-50/40 dark:border-rose-900/50 dark:bg-rose-950/20"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        Câu {i + 1}: {q.question}
                      </div>
                      {ok ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </div>
                    <div className="mt-1.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      Bạn chọn: <b>{sel || "(Chưa chọn)"}</b> | Đáp án đúng:{" "}
                      <b className="text-emerald-700 dark:text-emerald-400">{q.correct_answer}</b>
                    </div>
                    <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {q.explanation?.summary && <FormattedText text={q.explanation.summary} />}
                      {q.explanation?.why_correct && (
                        <div className="rounded bg-emerald-50/90 p-2 text-emerald-950 dark:bg-emerald-950/35 dark:text-emerald-200">
                          <div className="mb-1 font-semibold">✓ Lý do đáp án đúng:</div>
                          <FormattedText text={q.explanation.why_correct} />
                        </div>
                      )}
                      {q.explanation?.why_others_wrong && (
                        <div className="rounded bg-slate-100 p-2 text-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                          <div className="mb-1 font-semibold">✗ Loại trừ đáp án sai:</div>
                          <FormattedText text={q.explanation.why_others_wrong} />
                        </div>
                      )}
                    </div>
                    {q.references?.[0] && (
                      <a
                        href={q.references[0].url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#0066a1] hover:underline dark:text-sky-400"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {q.references[0].title}
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const q = examQuestions[index];
  const optionKeys = Object.keys(q?.options || {}).sort();
  const isMulti =
    (q?.correct_answer || "").length > 1 ||
    /choose\s+(two|three|four|2|3|4)/i.test(q?.question || "");
  const curSel = answers[q?.id] || [];

  const toggleAnswer = (k) => {
    setAnswers((prev) => {
      const existing = prev[q.id] || [];
      if (isMulti) {
        const next = existing.includes(k)
          ? existing.filter((x) => x !== k)
          : [...existing, k];
        return { ...prev, [q.id]: next };
      }
      return { ...prev, [q.id]: [k] };
    });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col p-3 md:p-5">
      <div className="flex flex-1 flex-col overflow-hidden rounded border border-slate-400 bg-white shadow-md dark:border-slate-700 dark:bg-slate-900">
        {/* Pearson VUE Exam Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#004a7c] px-4 py-2.5 text-xs text-white">
          <div className="font-semibold">
            200-301 Cisco CCNA Exam Simulation — Item {index + 1} of {examQuestions.length}
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-amber-200">
              <Clock className="h-4 w-4" />
              Time Remaining: {formatTime(secondsLeft)}
            </span>
          </div>
        </div>

        {/* Pearson VUE Secondary Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-[#e8f0f7] px-4 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-white">
              <input
                type="checkbox"
                checked={Boolean(flagged[q.id])}
                onChange={() =>
                  setFlagged((p) => ({ ...p, [q.id]: !p[q.id] }))
                }
                className="accent-[#004a7c]"
              />
              <Flag className={`h-3.5 w-3.5 ${flagged[q.id] ? "fill-amber-500 text-amber-500" : ""}`} />
              Flag for Review
            </label>
            <button
              onClick={onOpenCalculator}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            >
              <Calculator className="h-3.5 w-3.5" />
              Calculator
            </button>
            {q.exhibit_image && (
              <button
                onClick={() => onOpenImage(resolveAsset(q.exhibit_image), `Item ${index + 1} — Exhibit`)}
                className="inline-flex items-center gap-1 rounded border border-[#004a7c] bg-[#004a7c] px-2.5 py-1 font-medium text-white"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Exhibit
              </button>
            )}
          </div>

          <button
            onClick={() => setShowReviewGrid((v) => !v)}
            className="inline-flex items-center gap-1 rounded border border-slate-400 bg-white px-2.5 py-1 font-semibold text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
          >
            <Grid className="h-3.5 w-3.5" />
            {showReviewGrid ? "Quay lại câu hỏi" : "Review Screen"}
          </button>
        </div>

        {/* Body */}
        {showReviewGrid ? (
          <div className="flex-1 overflow-y-auto p-5">
            <h2 className="mb-3 text-sm font-bold text-slate-800 dark:text-white">
              Pearson VUE Item Review Screen (Đã trả lời {Object.keys(answers).length}/{examQuestions.length})
            </h2>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {examQuestions.map((item, idx) => {
                const answered = (answers[item.id] || []).length > 0;
                const isFlag = Boolean(flagged[item.id]);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setIndex(idx);
                      setShowReviewGrid(false);
                    }}
                    className={`relative rounded border py-2 font-mono text-xs font-semibold ${
                      idx === index
                        ? "border-[#004a7c] bg-[#004a7c] text-white"
                        : answered
                        ? "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200"
                        : "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {idx + 1}
                    {isFlag && (
                      <Flag className="absolute top-0.5 right-0.5 h-3 w-3 fill-amber-500 text-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto p-5 md:p-7">
            <div className="text-[15px] leading-relaxed font-medium text-slate-900 md:text-base dark:text-slate-100">
              {q.question}
            </div>

            {q.exhibit_image && (
              <img
                src={resolveAsset(q.exhibit_image)}
                alt={q.id}
                onClick={() => onOpenImage(resolveAsset(q.exhibit_image), `Item ${index + 1}`)}
                className="max-h-80 cursor-zoom-in rounded border border-slate-300 bg-white object-contain dark:border-slate-700"
              />
            )}

            <div className="space-y-2.5">
              {optionKeys.map((k) => {
                const sel = curSel.includes(k);
                return (
                  <button
                    key={k}
                    onClick={() => toggleAnswer(k)}
                    className={`flex w-full items-start gap-3 rounded border px-4 py-3 text-left transition ${
                      sel
                        ? "border-[#004a7c] bg-sky-50 dark:border-sky-500 dark:bg-sky-950/40"
                        : "border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    }`}
                  >
                    <input
                      type={isMulti ? "checkbox" : "radio"}
                      checked={sel}
                      readOnly
                      className="mt-1 h-4 w-4 shrink-0 accent-[#004a7c]"
                    />
                    <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">
                      {k}.
                    </span>
                    <span className="text-sm text-slate-900 dark:text-slate-100">
                      {q.options[k]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-[#e8f0f7] px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="inline-flex items-center gap-1 rounded border border-slate-400 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 disabled:opacity-40 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              onClick={() => setIndex((i) => Math.min(examQuestions.length - 1, i + 1))}
              disabled={index === examQuestions.length - 1}
              className="inline-flex items-center gap-1 rounded border border-[#004a7c] bg-[#004a7c] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={handleFinish}
            className="rounded border border-rose-700 bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            End Exam &amp; Chấm điểm
          </button>
        </div>
      </div>
    </div>
  );
}
