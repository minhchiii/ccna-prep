import React, { useMemo, useState } from "react";
import {
  Play,
  FileCheck2,
  BookOpen,
  Bookmark,
  CheckCircle2,
  XCircle,
  Filter,
  Layers,
  Grid,
  Circle,
  FastForward,
  ChevronDown,
  ChevronUp,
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
  const [showMap, setShowMap] = useState(true);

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

      if (progress.bookmarks[q.id]) bookmarked += 1;

      const ans = progress.answers[q.id];
      if (ans && ans.selected) {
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

    const firstUnansweredIdx = questions.findIndex((q) => !progress.answers[q.id]?.selected);

    return {
      total: questions.length,
      attempted,
      unanswered: questions.length - attempted,
      correct,
      wrong,
      bookmarked,
      firstUnansweredIdx,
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
      const hasAns = Boolean(ans && ans.selected);
      if (selectedStatus === "UNANSWERED" && hasAns) return false;
      if (selectedStatus === "CORRECT" && (!hasAns || !ans.correct)) return false;
      if (selectedStatus === "WRONG" && (!hasAns || ans.correct)) return false;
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
              Tổng hợp {stats.total} câu hỏi duy nhất • Giải thích cặn kẽ chuẩn Boson ExSim-Max • Hệ thống theo dõi từng câu trực quan
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {stats.firstUnansweredIdx >= 0 && (
              <button
                onClick={() => onStartPractice(questions, stats.firstUnansweredIdx)}
                className="inline-flex items-center gap-2 rounded bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 shadow hover:bg-amber-300"
              >
                <FastForward className="h-4 w-4" />
                Làm tiếp câu #{stats.firstUnansweredIdx + 1}
              </button>
            )}
            <button
              onClick={() => onStartPractice(filteredQuestions)}
              disabled={filteredQuestions.length === 0}
              className="inline-flex items-center gap-2 rounded bg-white px-4 py-2 text-sm font-semibold text-[#004a7c] shadow hover:bg-sky-50 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              Luyện theo lọc ({filteredQuestions.length})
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

        {/* Clickable Summary KPI Cards */}
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
          <button
            type="button"
            onClick={() => setSelectedStatus("ALL")}
            className={`rounded border p-3 text-left transition ${
              selectedStatus === "ALL"
                ? "border-[#004a7c] bg-sky-50/70 dark:border-sky-500 dark:bg-sky-950/30"
                : "border-slate-200 bg-slate-50 hover:border-slate-400 dark:border-slate-800 dark:bg-slate-800/60"
            }`}
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">Tổng ngân hàng</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</div>
            <div className="text-[11px] text-[#0066a1] dark:text-sky-400">Xem tất cả →</div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus("UNANSWERED")}
            className={`rounded border p-3 text-left transition ${
              selectedStatus === "UNANSWERED"
                ? "border-slate-700 bg-slate-100 dark:border-slate-300 dark:bg-slate-800"
                : "border-slate-200 bg-slate-50 hover:border-slate-400 dark:border-slate-800 dark:bg-slate-800/60"
            }`}
          >
            <div className="text-xs text-slate-600 dark:text-slate-300">Câu chưa làm</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-slate-800 dark:text-slate-100">
              <Circle className="h-4 w-4 text-slate-400" />
              {stats.unanswered}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Bấm lọc câu chưa làm →</div>
          </button>

          <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Đã hoàn thành</div>
            <div className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-400">
              {stats.attempted}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {stats.total ? Math.round((stats.attempted / stats.total) * 100) : 0}% tiến độ • Đúng {stats.accuracy}%
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedStatus("CORRECT")}
            className={`rounded border p-3 text-left transition ${
              selectedStatus === "CORRECT"
                ? "border-emerald-600 bg-emerald-100/80 dark:border-emerald-500 dark:bg-emerald-950/50"
                : "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 dark:border-emerald-900/50 dark:bg-emerald-950/30"
            }`}
          >
            <div className="text-xs text-emerald-800 dark:text-emerald-300">Câu làm đúng</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              {stats.correct}
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400">Bấm lọc câu đúng →</div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus("WRONG")}
            className={`rounded border p-3 text-left transition ${
              selectedStatus === "WRONG"
                ? "border-rose-600 bg-rose-100/80 dark:border-rose-500 dark:bg-rose-950/50"
                : "border-rose-200 bg-rose-50/70 hover:bg-rose-100/70 dark:border-rose-900/50 dark:bg-rose-950/30"
            }`}
          >
            <div className="text-xs text-rose-700 dark:text-rose-300">Câu làm sai</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-rose-700 dark:text-rose-400">
              <XCircle className="h-5 w-5" />
              {stats.wrong}
            </div>
            <div className="text-[11px] text-rose-600 dark:text-rose-400">Bấm lọc / ôn lại →</div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus("BOOKMARKED")}
            className={`rounded border p-3 text-left transition ${
              selectedStatus === "BOOKMARKED"
                ? "border-amber-600 bg-amber-100/80 dark:border-amber-500 dark:bg-amber-950/50"
                : "border-amber-200 bg-amber-50/70 hover:bg-amber-100/70 dark:border-amber-900/50 dark:bg-amber-950/30"
            }`}
          >
            <div className="text-xs text-amber-800 dark:text-amber-300">Đánh dấu sao</div>
            <div className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-amber-700 dark:text-amber-400">
              <Bookmark className="h-5 w-5" />
              {stats.bookmarked}
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400">Bấm lọc câu đã lưu →</div>
          </button>
        </div>
      </div>

      {/* Quick Filter Bar + Visual Question Tracking Matrix */}
      <div className="rounded border border-slate-300 bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
            <Filter className="h-4 w-4 text-[#004a7c] dark:text-sky-400" />
            Bộ lọc &amp; Bản đồ theo dõi trạng thái câu hỏi ({filteredQuestions.length} câu khớp)
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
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
            <button
              type="button"
              onClick={() => setShowMap((v) => !v)}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Grid className="h-3.5 w-3.5" />
              {showMap ? "Thu gọn bảng số" : "Hiện bảng số câu"}
              {showMap ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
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
              <option value="ALL">Tất cả trạng thái ({stats.total})</option>
              <option value="UNANSWERED">Chưa làm ({stats.unanswered})</option>
              <option value="CORRECT">Đã làm đúng ({stats.correct})</option>
              <option value="WRONG">Câu làm sai ({stats.wrong})</option>
              <option value="BOOKMARKED">Đã đánh dấu sao ({stats.bookmarked})</option>
              <option value="CUSTOM">Câu tự chế / bổ sung</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => onStartPractice(filteredQuestions, 0)}
              disabled={filteredQuestions.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded bg-[#004a7c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003a63] disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              Mở bộ lọc ({filteredQuestions.length})
            </button>
          </div>
        </div>

        {/* Interactive Click-to-Jump Question Grid */}
        {showMap && (
          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
                <span className="font-semibold">Chú thích (Bấm vào ô số bất kỳ để nhảy thẳng tới câu đó):</span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded bg-emerald-500" /> Đã làm đúng
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded bg-rose-500" /> Đã làm sai
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800" /> Chưa làm
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded-full bg-amber-400 text-center text-[9px] leading-3 font-bold text-slate-950">★</span> Đã lưu
                </span>
              </div>
            </div>

            {filteredQuestions.length === 0 ? (
              <div className="rounded border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Không có câu hỏi nào khớp điều kiện lọc hiện tại.
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto rounded border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12 md:grid-cols-16 lg:grid-cols-20">
                  {filteredQuestions.map((q, idx) => {
                    const ans = progress.answers[q.id];
                    const hasAns = Boolean(ans && ans.selected);
                    const isMarked = Boolean(progress.bookmarks[q.id]);
                    // Show global # number when viewing full question bank, else index in filtered list
                    const numLabel =
                      filteredQuestions.length === questions.length
                        ? idx + 1
                        : parseInt(q.id.replace(/\D+/g, ""), 10) || idx + 1;

                    let tileCls =
                      "border-slate-300 bg-white text-slate-700 hover:border-[#004a7c] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-sky-400";
                    let statusText = "Chưa làm";
                    if (hasAns && ans.correct) {
                      tileCls = "border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600";
                      statusText = `Đã làm ĐÚNG (Chọn: ${ans.selected})`;
                    } else if (hasAns && !ans.correct) {
                      tileCls = "border-rose-500 bg-rose-500 text-white hover:bg-rose-600";
                      statusText = `Đã làm SAI (Chọn: ${ans.selected} | Đúng: ${q.correct_answer})`;
                    }

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onStartPractice(filteredQuestions, idx)}
                        title={`${q.id} — ${statusText}\n${q.domain} → ${q.topic}\n${(q.question || "").slice(0, 90)}...`}
                        className={`relative flex h-8 items-center justify-center rounded border font-mono text-[11px] font-bold transition ${tileCls}`}
                      >
                        {numLabel}
                        {isMarked && (
                          <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-amber-400 text-[8px] font-bold text-slate-950">
                            ★
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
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
                      {t.attempted ? `Đã làm ${t.attempted}/${t.total} (${acc}%)` : "Chưa làm"}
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
