/** 사주 정보를 바꾸고 마이페이지로 돌아갈 때 한 번만 알리기 위한 표시 */
let pending = false;

export const markSajuSaved = () => {
  pending = true;
};
export const hasSajuSaved = () => pending;
export const clearSajuSaved = () => {
  pending = false;
};
