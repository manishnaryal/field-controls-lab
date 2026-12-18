import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Match the custom --shadow-card token in app/globals.css.
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ["card"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
