import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * 커스텀 font-size 토큰(text-page, text-small ...)을 tailwind-merge에 알려준다.
 * 이걸 안 하면 "text-small text-secondary"를 둘 다 색상으로 보고 하나를 지워버린다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["page", "section", "card", "body", "small", "caption"] }],
    },
  },
});

/** 조건부 className 조합 + Tailwind 충돌 클래스 정리 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
