"use client";

export type PuzzleProfile = {
  id: number;
  name: string;
  language: "python";
  level: "beginner" | "basic" | "intermediate";
  goal: string;
};

const KEY = "puzzle-profile";

export function getProfile(): PuzzleProfile {
  if (typeof window === "undefined") {
    return { id: 1, name: "Puzzle 学习者", language: "python", level: "beginner", goal: "掌握 Python 基础" };
  }
  const raw = window.localStorage.getItem(KEY);
  if (!raw) {
    return { id: 1, name: "Puzzle 学习者", language: "python", level: "beginner", goal: "掌握 Python 基础" };
  }
  try {
    return JSON.parse(raw) as PuzzleProfile;
  } catch {
    window.localStorage.removeItem(KEY);
    return { id: 1, name: "Puzzle 学习者", language: "python", level: "beginner", goal: "掌握 Python 基础" };
  }
}

export function saveProfile(profile: PuzzleProfile) {
  window.localStorage.setItem(KEY, JSON.stringify(profile));
}

