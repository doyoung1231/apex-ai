/** 숫자 포맷 유틸리티 */

export const fmtPrice = (n: number, decimals = 2) =>
  n.toLocaleString("ko-KR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const fmtChange = (n: number) =>
  `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

export const fmtVolume = (n: number) => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000)     return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)         return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
};

export const fmtMarketCap = fmtVolume;

/** 날짜 포맷 */
export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric", month: "2-digit", day: "2-digit",
  });

export const fmtRelativeTime = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60_000);
  if (mins < 1)   return "방금 전";
  if (mins < 60)  return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
};

/** 0~1 → 백분율 문자열 */
export const fmtConfidence = (n: number) => `${(n * 100).toFixed(0)}%`;

/** 색상 헬퍼 */
export const changeColor = (n: number) =>
  n > 0 ? "var(--grn)" : n < 0 ? "var(--red)" : "var(--txt2)";
