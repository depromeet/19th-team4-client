import { splitWishLines } from './wish-lines';

it.each([
  ['상반기 안에 원하는 회사 합격하기', ['상반기 안에 원하는', '회사 합격하기']],
  ['3월 전에 서류 합격 3곳 받기', ['3월 전에 서류', '합격 3곳 받기']],
  ['취업하기', ['취업하기']],
  ['띄어쓰기없이길게적은소원입니다', ['띄어쓰기없이길게적은소원입니다']],
])('%s', (wish, lines) => {
  expect(splitWishLines(wish)).toEqual(lines);
});
