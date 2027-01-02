import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// "Ada Lovelace" becomes "AL", "ada" becomes "A".
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // Array.from keeps an emoji whole, where word[0] would cut it in half.
  const initials = picked.map((word) => Array.from(word)[0] ?? "").join("");
  return initials.toUpperCase() || "?";
}
