import React, { useState } from "react";
import { BookOpen, Play, ExternalLink, Terminal, Table2, CheckCircle2 } from "lucide-react";
import { DOMAINS, CHEAT_SHEETS } from "../data/knowledgeHub";

export default function KnowledgeHubView({ questions, onPracticeByFilter }) {
  const [activeDomainId, setActiveDomainId] = useState(DOMAINS[0].id);
  const [activeSheetId, setActiveSheetId] = useState(CHEAT_SHEETS[0].id);

  const activeDomain = DOMAINS.find((d) => d.id === activeDomainId) || DOMAINS[0];

  const countByTopic = (topicId, domainId) => {
    const exact = questions.filter((q) => q.topic === topicId);
    if (exact.length > 0) return exact;
    return questions.filter((q) => q.domain === domainId);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <div className="rounded border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <BookOpen className="h-5 w-5 text-[#004a7c] dark:text-sky-400" />
              Ôn Tập Kiến Thức &amp; Cheat Sheet CCNA 200-301
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Hệ thống hóa lý thuyết theo 6 Domain chuẩn Cisco — bấm vào từng Topic để luyện ngay bộ câu hỏi tương ứng.
            </p>
          </div>
          <button
            onClick={() => onPracticeByFilter({ domain: activeDomain.id })}
            className="inline-flex items-center gap-2 rounded bg-[#004a7c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003a63]"
          >
            <Play className="h-4 w-4" />
            Luyện toàn bộ {activeDomain.id} (
            {questions.filter((q) => q.domain === activeDomain.id).length} câu)
          </button>
        </div>

        {/* Domain Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          {DOMAINS.map((d) => {
            const active = d.id === activeDomainId;
            return (
              <button
                key={d.id}
                onClick={() => setActiveDomainId(d.id)}
                className={`rounded border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#004a7c] bg-[#004a7c] text-white"
                    : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {d.id} ({d.weight}%)
              </button>
            );
          })}
        </div>
      </div>

      {/* Topic Cards for Selected Domain */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {activeDomain.topics.map((topic) => {
          const matched = countByTopic(topic.id, activeDomain.id);
          return (
            <div
              key={topic.id}
              className="flex flex-col justify-between rounded border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${activeDomain.badgeBg}`}>
                      {activeDomain.id}
                    </span>
                    <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                      {topic.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => onPracticeByFilter({ domain: activeDomain.id, topic: topic.id })}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#0066a1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#004a7c]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Làm câu hỏi ({matched.length})
                  </button>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {topic.summary}
                </p>

                <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {topic.keyPoints.map((kp, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>

                {topic.cli && topic.cli.length > 0 && (
                  <div className="mt-3 rounded border border-slate-800 bg-slate-950 p-3 text-xs text-emerald-300">
                    <div className="mb-1 flex items-center gap-1.5 font-semibold text-slate-400">
                      <Terminal className="h-3.5 w-3.5" />
                      Cisco CLI / Lệnh cần nhớ
                    </div>
                    <pre className="overflow-x-auto font-mono leading-relaxed">
                      {topic.cli.join("\n")}
                    </pre>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                {topic.references.map((ref, idx) => (
                  <a
                    key={idx}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0066a1] hover:underline dark:text-sky-400"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {ref.title}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Cheat Sheets */}
      <div className="rounded border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Table2 className="h-5 w-5 text-[#004a7c] dark:text-sky-400" />
            Bảng tra nhanh phòng thi (Cheat Sheets)
          </h2>
          <div className="flex flex-wrap gap-2">
            {CHEAT_SHEETS.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSheetId(s.id)}
                className={`rounded border px-3 py-1 text-xs font-semibold ${
                  s.id === activeSheetId
                    ? "border-[#004a7c] bg-[#004a7c] text-white"
                    : "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        {(() => {
          const sheet = CHEAT_SHEETS.find((s) => s.id === activeSheetId) || CHEAT_SHEETS[0];
          return (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    {sheet.columns.map((c) => (
                      <th key={c} className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-200">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sheet.rows.map((row, ri) => (
                    <tr
                      key={ri}
                      className="border-b border-slate-200 even:bg-slate-50/70 dark:border-slate-800 dark:even:bg-slate-800/40"
                    >
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className={`px-3 py-2 ${
                            ci === 0 ? "font-mono font-semibold text-[#004a7c] dark:text-sky-400" : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
