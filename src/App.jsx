import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  PlayCircle,
  FileCheck2,
  BookOpen,
  Search,
  Sun,
  Moon,
  Calculator,
} from "lucide-react";
import questionsData from "./data/questions.json";
import { loadProgress, saveProgress } from "./utils/storage";
import Dashboard from "./components/Dashboard";
import PracticeView from "./components/PracticeView";
import ExamView from "./components/ExamView";
import KnowledgeHubView from "./components/KnowledgeHubView";
import ReviewSearchView from "./components/ReviewSearchView";
import SubnetCalculator from "./components/SubnetCalculator";
import ImageLightbox from "./components/ImageLightbox";

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [view, setView] = useState("dashboard"); // dashboard | practice | exam | knowledge | review
  const [practiceList, setPracticeList] = useState(questionsData);
  const [practiceStartIndex, setPracticeStartIndex] = useState(0);
  const [reviewInitialTab, setReviewInitialTab] = useState("search");
  const [calcOpen, setCalcOpen] = useState(false);
  const [lightbox, setLightbox] = useState({ src: null, alt: "" });

  useEffect(() => {
    saveProgress(progress);
    const root = document.documentElement;
    if (progress.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [progress]);

  const toggleTheme = () => {
    setProgress((p) => ({ ...p, theme: p.theme === "dark" ? "light" : "dark" }));
  };

  const handleRecordAnswer = (qId, selected, correct) => {
    setProgress((p) => {
      const prev = p.answers[qId] || { attempts: 0 };
      return {
        ...p,
        answers: {
          ...p.answers,
          [qId]: {
            selected,
            correct,
            attempts: prev.attempts + 1,
            lastAt: Date.now(),
          },
        },
      };
    });
  };

  const handleToggleBookmark = (qId) => {
    setProgress((p) => {
      const next = { ...p.bookmarks };
      if (next[qId]) delete next[qId];
      else next[qId] = true;
      return { ...p, bookmarks: next };
    });
  };

  const handleSaveNote = (qId, text) => {
    setProgress((p) => ({
      ...p,
      notes: { ...p.notes, [qId]: text },
    }));
  };

  const handleSaveExamResult = (record) => {
    setProgress((p) => ({
      ...p,
      examHistory: [record, ...p.examHistory].slice(0, 30),
    }));
  };

  const startPractice = (list, targetIndex = null) => {
    const finalList = list && list.length ? list : questionsData;
    setPracticeList(finalList);
    if (typeof targetIndex === "number" && targetIndex >= 0 && targetIndex < finalList.length) {
      setPracticeStartIndex(targetIndex);
    } else {
      const firstUnanswered = finalList.findIndex((q) => !progress.answers[q.id]?.selected);
      setPracticeStartIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
    }
    setView("practice");
  };

  const startPracticeByFilter = ({ domain, topic }) => {
    let list = questionsData.filter((q) => {
      if (domain && q.domain !== domain) return false;
      if (topic && q.topic !== topic) return false;
      return true;
    });
    if (list.length === 0 && domain) {
      list = questionsData.filter((q) => q.domain === domain);
    }
    startPractice(list);
  };

  const navItems = [
    { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
    { id: "practice", label: "Luyện tập", icon: PlayCircle },
    { id: "exam", label: "Thi thử VUE", icon: FileCheck2 },
    { id: "knowledge", label: "Kiến thức", icon: BookOpen },
    { id: "review", label: "Ôn sai & Tìm", icon: Search },
  ];

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Top Pearson VUE Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#003a63] bg-[#004a7c] text-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 md:px-6">
          <div
            onClick={() => setView("dashboard")}
            className="flex cursor-pointer items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded bg-white font-mono text-xs font-extrabold text-[#004a7c]">
              VUE
            </div>
            <div>
              <div className="text-sm font-bold leading-tight">CCNA 200-301 Prep</div>
              <div className="text-[11px] text-sky-200">Pearson VUE Interface Mode</div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-white text-[#004a7c]"
                      : "text-sky-100 hover:bg-white/15"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCalcOpen(true)}
              className="rounded border border-white/25 bg-white/10 p-1.5 text-white hover:bg-white/20"
              title="Subnet Calculator"
            >
              <Calculator className="h-4 w-4" />
            </button>
            <button
              onClick={toggleTheme}
              className="rounded border border-white/25 bg-white/10 p-1.5 text-white hover:bg-white/20"
              title={progress.theme === "dark" ? "Chế độ sáng (Pearson VUE)" : "Chế độ tối"}
            >
              {progress.theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {view === "dashboard" && (
          <Dashboard
            questions={questionsData}
            progress={progress}
            onStartPractice={startPractice}
            onStartExam={() => setView("exam")}
            onGoKnowledge={() => setView("knowledge")}
            onGoReview={(tab) => {
              setReviewInitialTab(tab || "search");
              setView("review");
            }}
          />
        )}
        {view === "practice" && (
          <PracticeView
            questions={practiceList}
            initialIndex={practiceStartIndex}
            progress={progress}
            onRecordAnswer={handleRecordAnswer}
            onToggleBookmark={handleToggleBookmark}
            onSaveNote={handleSaveNote}
            onOpenCalculator={() => setCalcOpen(true)}
            onOpenImage={(src, alt) => setLightbox({ src, alt })}
            onExit={() => setView("dashboard")}
          />
        )}
        {view === "exam" && (
          <ExamView
            questions={questionsData}
            progress={progress}
            onToggleBookmark={handleToggleBookmark}
            onSaveExamResult={handleSaveExamResult}
            onOpenCalculator={() => setCalcOpen(true)}
            onOpenImage={(src, alt) => setLightbox({ src, alt })}
            onExit={() => setView("dashboard")}
          />
        )}
        {view === "knowledge" && (
          <KnowledgeHubView
            questions={questionsData}
            onPracticeByFilter={startPracticeByFilter}
          />
        )}
        {view === "review" && (
          <ReviewSearchView
            questions={questionsData}
            progress={progress}
            initialTab={reviewInitialTab}
            onStartPractice={startPractice}
            onImportProgress={(imported) =>
              setProgress((p) => ({ ...p, ...imported }))
            }
            onOpenImage={(src, alt) => setLightbox({ src, alt })}
          />
        )}
      </main>

      <SubnetCalculator open={calcOpen} onClose={() => setCalcOpen(false)} />
      <ImageLightbox
        src={lightbox.src}
        alt={lightbox.alt}
        onClose={() => setLightbox({ src: null, alt: "" })}
      />
    </div>
  );
}
