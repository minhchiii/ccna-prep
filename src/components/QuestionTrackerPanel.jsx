import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  Bookmark,
  Flag,
  Search,
  Maximize2,
  Minimize2,
  FastForward,
  CheckCircle2,
  XCircle,
  Circle,
  X,
} from "lucide-react";

/**
 * Reusable Question Tracking & Quick-Jump Panel for both PracticeView and ExamView.
 *
 * mode = "practice": uses global progress.answers[q.id] & progress.bookmarks[q.id]
 * mode = "exam": uses session examAnswers[q.id], checkedMap[q.id], flaggedMap[q.id], plus optional bookmarks
 */
export default function QuestionTrackerPanel({
  mode = "practice",
  questions = [],
  currentIndex = 0,
  onSelectIndex,
  // Practice props
  progress,
  // Exam props
  examAnswers = {},
  checkedMap = {},
  flaggedMap = {},
  // Modal full-screen toggle support
  onCloseMobile,
}) {
  const [filter, setFilter] = useState("ALL"); // ALL | UNANSWERED | CORRECT | WRONG | ANSWERED | FLAGGED
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedModal, setExpandedModal] = useState(false);
  const activeBtnRef = useRef(null);

  // Compute per-item status
  const itemMeta = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let answeredPending = 0;
    let unanswered = 0;
    let marked = 0;

    const list = questions.map((q, idx) => {
      if (mode === "practice") {
        const ans = progress?.answers?.[q.id];
        const isMarked = Boolean(progress?.bookmarks?.[q.id]);
        if (isMarked) marked += 1;
        if (!ans || !ans.selected) {
          unanswered += 1;
          return { q, idx, state: "UNANSWERED", isMarked };
        }
        if (ans.correct) {
          correct += 1;
          return { q, idx, state: "CORRECT", isMarked };
        }
        wrong += 1;
        return { q, idx, state: "WRONG", isMarked };
      } else {
        // Exam mode
        const sel = (examAnswers[q.id] || []).slice().sort().join("");
        const isChecked = Boolean(checkedMap[q.id]);
        const isMarked = Boolean(flaggedMap[q.id]);
        if (isMarked) marked += 1;

        if (!sel && !isChecked) {
          unanswered += 1;
          return { q, idx, state: "UNANSWERED", isMarked };
        }
        if (isChecked) {
          const target = (q.correct_answer || "").split("").sort().join("");
          const ok = sel.length > 0 && sel === target;
          if (ok) {
            correct += 1;
            return { q, idx, state: "CORRECT", isMarked };
          }
          wrong += 1;
          return { q, idx, state: "WRONG", isMarked };
        }
        answeredPending += 1;
        return { q, idx, state: "ANSWERED", isMarked };
      }
    });

    return {
      list,
      counts: {
        total: questions.length,
        correct,
        wrong,
        answeredPending,
        unanswered,
        marked,
        done: correct + wrong + answeredPending,
      },
    };
  }, [mode, questions, progress, examAnswers, checkedMap, flaggedMap]);

  const filteredItems = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    return itemMeta.list.filter((item) => {
      if (filter === "UNANSWERED" && item.state !== "UNANSWERED") return false;
      if (filter === "CORRECT" && item.state !== "CORRECT") return false;
      if (filter === "WRONG" && item.state !== "WRONG") return false;
      if (filter === "ANSWERED" && item.state === "UNANSWERED") return false;
      if (filter === "FLAGGED" && !item.isMarked) return false;

      if (kw) {
        const numStr = String(item.idx + 1);
        const idStr = (item.q.id || "").toLowerCase();
        const qStr = (item.q.question || "").toLowerCase();
        if (
          numStr !== kw &&
          !idStr.includes(kw) &&
          !qStr.includes(kw)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [itemMeta.list, filter, searchTerm]);

  // Auto-scroll current question tile into view smoothly within sidebar
  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [currentIndex]);

  const jumpNextUnanswered = () => {
    const afterCurrent = itemMeta.list.find(
      (it) => it.idx > currentIndex && it.state === "UNANSWERED"
    );
    const fromStart = itemMeta.list.find((it) => it.state === "UNANSWERED");
    const target = afterCurrent || fromStart;
    if (target) {
      onSelectIndex(target.idx);
      if (onCloseMobile) onCloseMobile();
    }
  };

  const getTileStyle = (item, isCurrent) => {
    let base =
      "relative flex h-9 items-center justify-center rounded border font-mono text-xs font-bold transition select-none ";
    if (item.state === "CORRECT") {
      base +=
        "border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600 dark:border-emerald-500 dark:bg-emerald-600 ";
    } else if (item.state === "WRONG") {
      base +=
        "border-rose-500 bg-rose-500 text-white hover:bg-rose-600 dark:border-rose-500 dark:bg-rose-600 ";
    } else if (item.state === "ANSWERED") {
      base +=
        "border-sky-500 bg-sky-100 text-sky-900 hover:bg-sky-200 dark:border-sky-500 dark:bg-sky-900/60 dark:text-sky-200 ";
    } else {
      base +=
        "border-slate-300 bg-white text-slate-700 hover:border-[#004a7c] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-sky-400 ";
    }
    if (isCurrent) {
      base += "ring-2 ring-[#004a7c] ring-offset-2 dark:ring-sky-400 dark:ring-offset-slate-900 z-10 scale-105 ";
    }
    return base;
  };

  const { counts } = itemMeta;
  const pct = counts.total ? Math.round((counts.done / counts.total) * 100) : 0;

  const renderGridContent = (isModal = false) => (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-300 bg-[#e8f0f7] px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800">
        <div>
          <div className="text-xs font-bold text-[#004a7c] dark:text-sky-300">
            Bảng Theo Dõi Câu Hỏi ({counts.done}/{counts.total})
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            Hoàn thành {pct}% • Còn {counts.unanswered} câu chưa làm
          </div>
        </div>
        <div className="flex items-center gap-1">
          {!isModal && (
            <button
              type="button"
              onClick={() => setExpandedModal(true)}
              title="Mở rộng toàn màn hình"
              className="rounded border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
          {(isModal || onCloseMobile) && (
            <button
              type="button"
              onClick={() => {
                if (isModal) setExpandedModal(false);
                else if (onCloseMobile) onCloseMobile();
              }}
              className="rounded border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              {isModal ? <Minimize2 className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar + Legend Stats */}
      <div className="space-y-2.5 border-b border-slate-200 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          {counts.correct > 0 && (
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${(counts.correct / Math.max(1, counts.total)) * 100}%` }}
            />
          )}
          {counts.wrong > 0 && (
            <div
              className="h-full bg-rose-500 transition-all"
              style={{ width: `${(counts.wrong / Math.max(1, counts.total)) * 100}%` }}
            />
          )}
          {counts.answeredPending > 0 && (
            <div
              className="h-full bg-sky-500 transition-all"
              style={{ width: `${(counts.answeredPending / Math.max(1, counts.total)) * 100}%` }}
            />
          )}
        </div>

        {/* Stat Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilter("ALL")}
            className={`rounded px-2 py-1 text-[11px] font-semibold transition ${
              filter === "ALL"
                ? "bg-[#004a7c] text-white"
                : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
          >
            Tất cả ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => setFilter("UNANSWERED")}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
              filter === "UNANSWERED"
                ? "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900"
                : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
          >
            <Circle className="h-2.5 w-2.5" />
            Chưa làm ({counts.unanswered})
          </button>
          <button
            type="button"
            onClick={() => setFilter("CORRECT")}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
              filter === "CORRECT"
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
            }`}
          >
            <CheckCircle2 className="h-3 w-3" />
            Đúng ({counts.correct})
          </button>
          <button
            type="button"
            onClick={() => setFilter("WRONG")}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
              filter === "WRONG"
                ? "bg-rose-600 text-white"
                : "bg-rose-50 text-rose-800 border border-rose-300 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800"
            }`}
          >
            <XCircle className="h-3 w-3" />
            Sai ({counts.wrong})
          </button>
          {mode === "exam" && counts.answeredPending > 0 && (
            <button
              type="button"
              onClick={() => setFilter("ANSWERED")}
              className={`rounded px-2 py-1 text-[11px] font-semibold transition ${
                filter === "ANSWERED"
                  ? "bg-sky-600 text-white"
                  : "bg-sky-50 text-sky-800 border border-sky-300 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800"
              }`}
            >
              Đã chọn ({counts.answeredPending})
            </button>
          )}
          <button
            type="button"
            onClick={() => setFilter("FLAGGED")}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
              filter === "FLAGGED"
                ? "bg-amber-500 text-white"
                : "bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
            }`}
          >
            {mode === "exam" ? <Flag className="h-3 w-3" /> : <Bookmark className="h-3 w-3" />}
            {mode === "exam" ? "Flag" : "Lưu"} ({counts.marked})
          </button>
        </div>

        {/* Search + Jump Next Unanswered */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Số câu / CCNA-0068..."
              className="w-full rounded border border-slate-300 bg-white py-1 pr-2 pl-7 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          {counts.unanswered > 0 && (
            <button
              type="button"
              onClick={jumpNextUnanswered}
              title="Nhảy tới câu chưa làm tiếp theo"
              className="inline-flex shrink-0 items-center gap-1 rounded bg-[#004a7c] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#003a63]"
            >
              <FastForward className="h-3 w-3" />
              Câu chưa làm
            </button>
          )}
        </div>
      </div>

      {/* Numbered Question Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredItems.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Không có câu hỏi nào khớp bộ lọc này.
          </div>
        ) : (
          <div
            className={
              isModal
                ? "grid grid-cols-6 gap-2 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-15"
                : "grid grid-cols-5 gap-1.5"
            }
          >
            {filteredItems.map((item) => {
              const isCurrent = item.idx === currentIndex;
              const statusLabel =
                item.state === "CORRECT"
                  ? "Đã làm ĐÚNG"
                  : item.state === "WRONG"
                  ? "Đã làm SAI"
                  : item.state === "ANSWERED"
                  ? "Đã chọn (chưa chấm)"
                  : "Chưa làm";

              return (
                <button
                  key={item.q.id}
                  ref={isCurrent && !isModal ? activeBtnRef : null}
                  type="button"
                  onClick={() => {
                    onSelectIndex(item.idx);
                    if (isModal) setExpandedModal(false);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  title={`Câu ${item.idx + 1} (${item.q.id}) — ${statusLabel}\n${item.q.topic || ""}`}
                  className={getTileStyle(item, isCurrent)}
                >
                  {item.idx + 1}
                  {item.isMarked && (
                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-400 text-[9px] font-bold text-slate-950 shadow">
                      ★
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {renderGridContent(false)}

      {/* Expanded Full-Screen Modal for huge 619-item overview */}
      {expandedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 md:p-6">
          <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-slate-400 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            {renderGridContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
