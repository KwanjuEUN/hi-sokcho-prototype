/**
 * 금액·한글 조사 표기 도우미.
 */
export const won = (n) => n.toLocaleString('ko-KR') + '원';
export const jong = (w) => {
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  return c >= 0 && c <= 11171 && c % 28 !== 0;
};
