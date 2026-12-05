const STORAGE_KEY = "ccna_pearson_prep_v1";

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultProgress();
    }
    const parsed = JSON.parse(raw);
    return { ...defaultProgress(), ...parsed };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function defaultProgress() {
  return {
    theme: "light",
    // { [questionId]: { selected: "A" | "BC", correct: boolean, attempts: number, lastAt: number } }
    answers: {},
    // { [questionId]: true }
    bookmarks: {},
    // { [questionId]: "personal note string" }
    notes: {},
    // Array of past exam sessions: { id, date, score1000, total, correct, domainStats }
    examHistory: [],
  };
}

export function exportProgressJson(progress) {
  const blob = new Blob([JSON.stringify(progress, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ccna-200-301-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
