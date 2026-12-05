import React, { useMemo, useState } from "react";
import {
  Play,
  FileCheck2,
  BookOpen,
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  XCircle,
  Filter,
  Sparkles,
  Layers,
} from "lucide-react";
import { DOMAINS } from "../data/knowledgeHub";

export default function Dashboard({
  questions,
  progress,
  onStartPractice,
  onStartExam,
  onGoKnowledge,
  onGoReview,
}) {
  const [selectedSource, setSelectedSource] = useState("ALL");
  const [selectedDomain, setSelectedDomain] = useState("ALL");
  const [selectedTopic, setSelectedTopic] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const sources = useMemo(() => {
    const s = new Set();
    questions.forEach((q) => {
      (q.exam_sources || [q.exam_source]).forEach((src) => s.add(src));
    });
    return Array.from(s).sort();
  }, [questions]);

  const availableTopics = useMemo(() => {
    const t = new Set();
    questions.forEach((q) => {
      if (selectedDomain === "ALL" || q.domain === selectedDomain) {
        t.add(q.topic);
      }
    });
    return Array.from(t).sort();
  }, [questions, selectedDomain]);

  const stats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    let bookmarked = 0;
    let customCompleted = 0;

    const domainMap = {};
    const topicMap = {};
    DOMAINS.forEach((d) => {
      domainMap[d.id] = { total: 0, attempted: 0, correct: 0, weight: d.weight, color: d.color };
    });

    questions.forEach((q) => {
      const dom = q.domain || "Network Fundamentals";
      if (!domainMap[dom]) {
        domainMap[dom] = { total: 0, attempted: 0, correct: 0, weight: 0, color: "#0066a1" };
      }
      domainMap[dom].total += 1;

      const top = q.topic || "General";
      if (!topicMap[top]) {
        topicMap[top] = { domain: dom, total: 0, attempted: 0, correct: 0 };
      }
      topicMap[top].total += 1;

      if (q.is_custom_completed) customCompleted += 1;
      if (progress.bookmarks[q.id]) bookmarked += 1;

      const ans = progress.answers[q.id];
      if (ans) {
        attempted += 1;
        domainMap[dom].attempted += 1;
        topicMap[top].attempted += 1;
        if (ans.correct) {
          correct += 1;
          domainMap[dom].correct += 1;
          topicMap[top].correct += 1;
        } else {
          wrong += 1;
        }
      }
    });

    return {
      total: questions.length,
      attempted,
      correct,
      wrong,
      bookmarked,
      customCompleted,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
      domainMap,
      topicList: Object.entries(topicMap)
        .map(([name, val]) => ({ name, ...val }))
        .sort((a, b) => b.total - a.total),
    };
  }, [questions, progress]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const srcs = q.exam_sources || [q.exam_source];
      if (selectedSource !== "ALL" && !srcs.includes(selectedSource)) return false;
      if (selectedDomain !== "ALL" && q.domain !== selectedDomain) return false;
      if (selectedTopic !== "ALL" && q.topic !== selectedTopic) return false;
      const ans = progress.answers[q.id];
      if (selectedStatus === "UNANSWERED" && ans) return false;
      if (selectedStatus === "WRONG" && (!ans || ans.correct)) return false;
      if (selectedStatus === "BOOKMARKED" && !progress.bookmarks[q.id]) return false;
      if (selectedStatus === "CUSTOM" && !q.is_custom_completed) return false;
      return true;
    });
  }, [questions, progress, selectedSource, selectedDomain, selectedTopic, selectedStatus]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      {/* Pearson VUE Hero Banner */}
      <div className="rounded border border-slate-300 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-[#004a7c] to-[#0066a1] px-5 py-4 text-white md:flex-row md:items-center dark:border-slate-700">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Cisco Certified Network Associate • Exam 200-301
            </div>
            <h1 className="mt-0.5 text-xl font-bold md:text-2xl">
              Trung tâm Ôn Thi CCNA 200-301 (Pearson VUE Practice Suite)
            </h1>
            <p className="mt-1 text-sm text-sky-100">
              Tổng hợp {stats.total} câu hỏi duy nhất từ bộ v18 &amp; t6-2026 • Chia 6 Domain &amp;{" "}
              {stats.topicList.length} Topic • Giải thích chi tiết + Tham chiếu Cisco
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onStartPractice(filteredQuestions)}
              disabled={filteredQuestions.length === 0}
              className="inline-flex items-center gap-2 rounded bg-white px-4 py-2 text-sm font-semibold text-[#004a7c] shadow hover:bg-sky-50 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              Luyện tập ({filteredQuestions.length} câu)
            </button>
            <button
              onClick={onStartExam}
              className="inline-flex items-center gap-2 rounded border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
            >
              <FileCheck2 className="h-4 w-4" />
              Thi thử Pearson VUE (100 câu)
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Ngân hàng câu hỏi</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Đã khử trùng lặp</div>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Đã hoàn thành</div>
            <div className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-400">
              {stats.attempted}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {stats.total ? Math.round((stats.attempted / stats.total) * 100) : 0}% tiến độ
            </div>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Tỷ lệ chính xác</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              {stats.accuracy}%
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{stats.correct} câu đúng</div>
          </div>
          <button
            onClick={() => onGoReview("wrong")}
            className="rounded border border-rose-200 bg-rose-50/70 p-3 text-left transition hover:bg-rose-100/70 dark:border-rose-900/50 dark:bg-rose-950/30 dark:hover:bg-rose-950/50"
          >
            <div className="text-xs text-rose-700 dark:text-rose-300">Câu làm sai</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-rose-700 dark:text-rose-400">
              <XCircle className="h-5 w-5" />
              {stats.wrong}
            </div>
            <div className="text-[11px] text-rose-600 dark:text-rose-400">Bấm để ôn lại ngay →</div>
          </button>
          <button
            onClick={() => onGoReview("bookmarks")}
            className="rounded border border-amber-200 bg-amber-50/70 p-3 text-left transition hover:bg-amber-100/70 dark:border-amber-900/50 dark:bg-amber-950/30 dark:hover:bg-amber-950/50"
          >
            <div className="text-xs text-amber-800 dark:text-amber-300">Đánh dấu sao</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-amber-700 dark:text-amber-400">
              <Bookmark className="h-5 w-5" />
              {stats.bookmarked}
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400">Xem danh sách →</div>
          </button>
          <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Câu bổ sung (tự chế)</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-violet-700 dark:text-violet-400">
              <Sparkles className="h-5 w-5" />
              {stats.customCompleted}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Bổ sung phần ảnh bị cắt</div>
          </div>
        </div>
      </div>

      {/* Quick Filter Bar */}
      <div className="rounded border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
            <Filter className="h-4 w-4 text-[#004a7c] dark:text-sky-400" />
            Bộ lọc luyện tập theo Bộ đề • Domain • Topic
          </h2>
          <button
            onClick={() => {
              setSelectedSource("ALL");
              setSelectedDomain("ALL");
              setSelectedTopic("ALL");
              setSelectedStatus("ALL");
            }}
            className="text-xs font-medium text-[#0066a1] hover:underline dark:text-sky-400"
          >
            Đặt lại bộ lọc
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Bộ đề (Exam Source)
            </label>
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="ALL">Tất cả bộ đề ({questions.length})</option>
              {sources.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Chủ đề lớn (6 Domains)
            </label>
            <select
              value={selectedDomain}
              onChange={(e) => {
                setSelectedDomain(e.target.value);
                setSelectedTopic("ALL");
              }}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="ALL">Tất cả 6 Domains</option>
              {DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id} ({d.weight}%)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Topic chi tiết
            </label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="ALL">Tất cả Topics ({availableTopics.length})</option>
              {availableTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Trạng thái câu hỏi
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="UNANSWERED">Chưa làm</option>
              <option value="WRONG">Câu làm sai</option>
              <option value="BOOKMARKED">Đã đánh dấu sao</option>
              <option value="CUSTOM">Câu tự chế (bổ sung)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => onStartPractice(filteredQuestions)}
              disabled={filteredQuestions.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded bg-[#004a7c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003a63] disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              Bắt đầu ({filteredQuestions.length})
            </button>
          </div>
        </div>
      </div>

      {/* 6 Official CCNA Domains Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              <Layers className="h-4 w-4 text-[#004a7c] dark:text-sky-400" />
              Tiến độ theo 6 Domain chuẩn CCNA 200-301
            </h2>
            <button
              onClick={() => onGoKnowledge()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066a1] hover:underline dark:text-sky-400"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Ôn lý thuyết
            </button>
          </div>

          <div className="space-y-3">
            {DOMAINS.map((d) => {
              const st = stats.domainMap[d.id] || { total: 0, attempted: 0, correct: 0 };
              const acc = st.attempted ? Math.round((st.correct / st.attempted) * 100) : 0;
              const cov = st.total ? Math.round((st.attempted / st.total) * 100) : 0;
              return (
                <div
                  key={d.id}
                  onClick={() => {
                    const list = questions.filter((q) => q.domain === d.id);
                    if (list.length) onStartPractice(list);
                  }}
                  className="cursor-pointer rounded border border-slate-200 p-3 transition hover:border-[#0066a1] hover:bg-sky-50/40 dark:border-slate-800 dark:hover:border-sky-600 dark:hover:bg-slate-800/70"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">{d.id}</span>
                      <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Tỷ trọng {d.weight}%
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {st.attempted}/{st.total} câu • Đúng{" "}
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{acc}%</span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{d.description}</p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${cov}%`, backgroundColor: d.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sub-topics Breakdown */}
        <div className="rounded border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
            Phân bổ theo từng Topic con (bấm để luyện ngay)
          </h2>
          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {stats.topicList.map((t) => {
              const acc = t.attempted ? Math.round((t.correct / t.attempted) * 100) : 0;
              return (
                <button
                  key={t.name}
                  onClick={() => onStartPractice(questions.filter((q) => q.topic === t.name))}
                  className="flex w-full items-center justify-between rounded border border-slate-200 px-3 py-2 text-left text-sm transition hover:border-[#0066a1] hover:bg-sky-50/50 dark:border-slate-800 dark:hover:border-sky-600 dark:hover:bg-slate-800/70"
                >
                  <div className="min-w-0 pr-3">
                    <div className="truncate font-medium text-slate-900 dark:text-white">
                      {t.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.domain}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      {t.total} câu
                    </span>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {t.attempted ? `Đã làm ${t.attempted} (${acc}%)` : "Chưa làm"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Exam History */}
      {progress.examHistory.length > 0 && (
        <div className="rounded border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
            Lịch sử bài thi thử Pearson VUE gần đây
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {progress.examHistory.slice(0, 8).map((h) => (
              <div
                key={h.id}
                className="rounded border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-800 dark:bg-slate-800/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {new Date(h.date).toLocaleString("vi-VN")}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-xs font-bold ${
                      h.score1000 >= 825
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300"
                    }`}
                  >
                    {h.score1000 >= 825 ? "PASS" : "FAIL"}
                  </span>
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {h.score1000} / 1000
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Đúng {h.correct}/{h.total} câu
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
