// 이메일을 가장 오래 가지고 있는 기간. 정하는 값은 이 한 줄뿐이다(예: 90 또는 365).
// 바꾼 뒤 node landing/build.mjs 와 테스트를 돌리고 배포하면 세 언어의 문구, 처리방침, 자동 삭제가 함께 바뀐다.
export const KEEP_DAYS = 365;

// 출시 메일을 보낸 뒤 지우기까지. 일본 안내가 수신 동의 기록을 마지막 발송 뒤 한 달 두라고 해서 바로 지우지 않는다.
export const AFTER_MAIL_DAYS = 31;

// D1 은 지운 내용을 최대 30일 되돌릴 수 있다. 하루 한 번 도는 작업의 틈까지 빼고 미리 지운다.
export const BACKUP_DAYS = 30;
export const deleteAfter = (keep) => {
  if (!Number.isInteger(keep) || keep < 60) throw new Error('KEEP_DAYS 는 60 이상의 날 수여야 합니다');
  return keep - BACKUP_DAYS - 2;
};
/** [영어, 한국어, 일본어] */
export const keepText = (keep) => (keep === 365 ? ['12 months', '12개월', '12か月'] : [`${keep} days`, `${keep}일`, `${keep}日`]);
