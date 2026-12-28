// 처리방침 세 언어. 항목의 수와 약속이 같아야 한다(test/pages.test.mjs 가 견준다).
import { LANGS, under } from './cells.mjs';
import { COMMON, PAGES, SCENE, STUDIO } from './content.mjs';
import { AFTER_MAIL_DAYS, BACKUP_DAYS, KEEP_DAYS, keepText } from './keep.mjs';
import { long, say, shell, soft } from './page.mjs';

// 시행일. 내용을 고치면 함께 바꾼다.
export const POLICY_DATE = ['December 28, 2026', '2026년 12월 28일', '2026年12月28日'];
const MAIL = 'hello@monolabs.kr';
const mail = `<!--email_off--><a href="mailto:${MAIL}">${MAIL}</a><!--/email_off-->`;
const CF = 'Cloudflare, Inc.';
const cf = (path, text) => `<a href="https://www.cloudflare.com/${path}privacypolicy/" rel="noopener">${text}</a>`, CF_MAIL = 'privacyquestions@cloudflare.com';
const ul = (...a) => `<ul>${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const p = (...a) => a.map((x) => `<p>${x}</p>`).join('');
const [EN, KO, JA] = keepText(KEEP_DAYS);
if (AFTER_MAIL_DAYS !== 31) throw new Error('출시 메일 뒤 "한 달"이라고 적은 문구도 함께 고쳐야 합니다');

export const TEXT = {
  en: ['Privacy for this test', 'What we keep when you ask to hear about a launch, and when we delete it.',
    p(`Effective ${POLICY_DATE[0]}.`, 'Monolabs Studio is run by one person in South Korea. These pages show two ideas we have not built yet, Monoline and MonoGrid Habit Lock. We want to learn whether people would like them. This policy covers these test pages only, not our apps or our main website.'), [
      ['What we keep', ul('Your email address', 'Which page you signed up on, including its language', 'Which of our ads led you here, as a short label such as “ad1”', 'The time you signed up', 'Your answer to our one question, if you give one') + p('We don’t save your IP address, device details, or location with it. We don’t use cookies, tracking pixels, or outside analytics tools.')],
      ['Why', p('To send you one promotional email if the app or feature you signed up for launches, and to compare interest in the two ideas. We email you only if you checked the box to agree. We don’t use your email for anything else, and we don’t sell it or share it with advertisers.')],
      ['How we count visits', p('We count how many times each page was requested and how many times it was shown, per day and per ad label. We record only daily totals, which are not linked to you. To count automated visits separately, our server looks at the browser name and network of a request at that moment and does not save them.')],
      ['When we delete it', p(`If the app or feature you signed up for launches, we delete what you gave us one month after we email you. We wait that month so we can show that you agreed to the email. If it doesn’t launch, we delete it no later than ${EN} after this test ends. After that, you won’t hear from us even if it launches.`, `Backup copies are deleted within ${BACKUP_DAYS} days after that. If the idea doesn’t launch, we delete early enough that the backups are also deleted within the ${EN}. Deleted records can’t be recovered after that. The daily totals stay, because they say nothing about any one person.`)],
      ['Canceling and asking us to delete', p(`Signing up is optional. If you don’t, you won’t get the launch email, but nothing else changes. If you change your mind, write to ${mail} from the address you signed up with. If you write from another address, include the one you signed up with. We’ll delete it within 10 days. You can also ask what we have or ask us to correct it.`)],
      ['Where it is stored', p('Another company stores the sign-ups for us, outside your country if you live outside the United States.') + ul(`Who: ${CF} (${cf('', 'privacy policy')}, contact: ${CF_MAIL})`, 'Country: the United States', 'What: everything listed under “What we keep”', 'When and how: sent over an encrypted connection when you sign up', 'Purpose: storing the sign-ups and delivering these pages for us', 'Period: until we delete it as described under “When we delete it”', 'If you don’t want this: please don’t sign up, or ask us to delete your sign-up') + p('While delivering and protecting the pages, Cloudflare processes connection details such as IP addresses around the world. We also use the IP address for up to a minute to limit repeated automated visits and sign-ups, and don’t save it. If you came from an ad, the service that showed it handles your data under its own policy. We don’t send your email or answer to it.')],
      ['How we protect it', p('Only the person who runs Monolabs Studio can see the sign-ups. They are encrypted while being sent and while stored, and we keep email addresses out of our logs.')],
      ['Age', p('This test is for people 18 and over. If you are under 18, please don’t sign up. If we learn that someone under 18 did, we’ll delete it.')],
      ['Changes and contact', p(`The person who runs Monolabs Studio is responsible for this data. Write to ${mail} with any question. If you ask, we’ll tell you the operator’s name and address without delay. If this policy changes, we’ll update this page and its date.`)],
    ]],
  ko: ['이번 조사의 개인정보 처리방침', '출시 알림을 신청하면 무엇을 받고 언제 지우는지 적었습니다.',
    p(`시행일: ${POLICY_DATE[1]}`, '모노랩스 스튜디오는 한국에서 한 사람이 운영합니다. 이 페이지들은 아직 만들지 않은 두 아이디어, 모노라인과 모노그리드 습관 잠금을 보여 드립니다. 좋아해 주실 분이 계신지 알아보려는 것입니다. 이 처리방침은 이번 조사 페이지에만 적용되며, 앱과 홈페이지에는 적용되지 않습니다.'), [
      ['받는 것', ul('이메일 주소', '어느 페이지에서 신청하셨는지(페이지의 언어 포함)', '어떤 광고로 오셨는지(“ad1” 같은 짧은 구분값)', '신청한 시각', '질문에 답하셨다면 그 답') + p('IP 주소, 기기 정보, 위치는 함께 저장하지 않습니다. 쿠키, 추적 픽셀, 외부 분석 도구를 쓰지 않습니다.')],
      ['받는 이유', p('신청하신 앱이나 기능이 출시되면 광고성 정보 이메일을 한 번 보내 드리고, 두 아이디어의 관심을 비교하기 위해서입니다. 이메일은 동의 칸에 직접 체크하신 때에만 보내 드립니다. 이메일 주소를 다른 일에 쓰지 않고, 팔거나 광고주에게 주지 않습니다.')],
      ['방문을 세는 방법', p('페이지가 하루에 몇 번 요청되고 몇 번 화면에 떴는지 광고 구분값별로 셉니다. 기록하는 것은 하루 합계뿐이며 개인과 이어지지 않습니다. 자동 방문을 따로 세기 위해 요청이 온 순간에 브라우저 이름과 네트워크를 확인하고 저장하지 않습니다.')],
      ['지우는 때와 방법', p(`신청하신 앱이나 기능이 출시되면, 이메일을 보내 드린 지 한 달 뒤에 받은 것을 모두 지웁니다. 그 한 달은 수신에 동의하셨다는 기록을 남겨 두기 위한 것입니다. 출시하지 않으면 이번 조사가 끝나고 늦어도 ${KO} 안에 지웁니다. 그 뒤에는 출시하더라도 알려 드리지 못합니다.`, `백업에서도 그 뒤 ${BACKUP_DAYS}일 안에 지워집니다. 출시하지 않을 때는 백업까지 ${KO} 안에 지워지도록 미리 지웁니다. 그 뒤에는 되살릴 수 없습니다. 하루 합계는 개인에 대한 내용이 없어 남겨 둡니다.`)],
      ['신청 취소와 삭제 요청', p(`신청은 선택입니다. 신청하지 않으시면 출시 소식을 받지 못하지만, 그 밖의 불이익은 없습니다. 마음이 바뀌면 신청하신 이메일 주소로 ${mail} 에 메일을 보내 주세요. 다른 주소로 보내실 때는 신청하신 주소를 본문에 적어 주세요. 10일 안에 지웁니다. 무엇을 가지고 있는지 묻거나 고쳐 달라고 하실 수도 있습니다.`)],
      ['보관하는 곳(국외 이전)', p('신청 내용은 다른 회사에 맡겨 한국 밖에 보관합니다.') + ul(`맡는 곳: ${CF} (${cf('ko-kr/', '개인정보 처리방침')}, 연락처: ${CF_MAIL})`, '나라: 미국', '항목: 위 “받는 것”에 적은 모든 것', '때와 방법: 신청하실 때 암호화된 통신으로 보냅니다', '목적: 신청 내용 보관과 페이지 전송', '기간: 위 “지우는 때와 방법”에 적은 때까지', '원하지 않으시면: 신청하지 않으시거나, 신청을 지워 달라고 알려 주세요') + p('Cloudflare는 페이지를 전송하고 보호하면서 세계 여러 곳에서 IP 주소 같은 접속 정보를 처리합니다. 자동 방문과 신청이 반복되는 것을 막기 위해 IP 주소를 최대 1분 동안 쓰고 저장하지 않습니다. 광고를 보고 오셨다면 광고를 보여 준 서비스는 자신의 방침에 따라 정보를 처리합니다. 이메일과 답은 그곳에 보내지 않습니다.')],
      ['정보를 지키는 방법', p('신청 내용은 모노랩스 스튜디오를 운영하는 한 사람만 볼 수 있습니다. 보낼 때와 보관할 때 암호화되며, 이메일 주소가 접속 기록에 남지 않게 합니다.')],
      ['나이', p('이번 조사는 18세 이상을 위한 것입니다. 18세 미만이라면 신청하지 말아 주세요. 18세 미만의 신청을 알게 되면 지웁니다.')],
      ['책임자와 문의, 변경', p(`모노랩스 스튜디오를 운영하는 사람이 개인정보 보호를 책임집니다. 궁금한 점은 ${mail} 로 보내 주세요. 요청하시면 운영자의 이름과 주소를 늦지 않게 알려 드립니다. 처리방침이 바뀌면 이 페이지와 날짜를 고칩니다.`)],
    ]],
  ja: ['この調査のプライバシーポリシー', 'リリースのお知らせに登録すると何をお預かりし、いつ削除するかをまとめました。',
    p(`施行日：${POLICY_DATE[2]}`, 'Monolabs Studioは、韓国で個人が運営しています。これらのページでは、まだ作っていない2つのアイデア、「モノライン」とモノグリッドの「習慣ロック」をご紹介しています。使ってみたいと思ってくださる方がいるかを知るためです。このポリシーはこの調査のページだけに適用され、アプリやホームページには適用されません。'), [
      ['お預かりする情報', ul('メールアドレス', 'どのページから登録されたか（ページの言語を含む）', 'どの広告からいらしたか（「ad1」のような短い記号）', '登録の日時', '質問にお答えいただいた場合は、その内容') + p('IPアドレス、端末の情報、位置情報を一緒に保存することはありません。Cookie、トラッキングピクセル、外部の分析ツールは使いません。')],
      ['利用目的', p('ご登録いただいたアプリや機能をリリースしたときに広告・宣伝メールを1通お送りすることと、2つのアイデアへの関心を比べることです。メールをお送りするのは、同意の欄にご自身でチェックを入れていただいた場合だけです。メールアドレスをほかの目的に使ったり、販売したり、広告主に渡したりすることはありません。')],
      ['訪問の数え方', p('ページの1日のリクエスト数と表示回数を、広告の記号ごとに数えます。記録するのは1日の合計だけで、個人とは結び付きません。自動アクセスを分けて数えるため、アクセスの瞬間にブラウザ名とネットワークを確認しますが、保存はしません。')],
      ['削除の時期', p(`ご登録いただいたアプリや機能をリリースした場合は、メールをお送りしてから1か月後に、お預かりした情報をすべて削除します。この1か月は、受信に同意いただいた記録を残しておくためのものです。リリースしない場合は、遅くともこの調査が終わってから${JA}以内に削除します。その後は、リリースしてもお知らせできません。`, `バックアップからも、${BACKUP_DAYS}日以内に削除されます。リリースしない場合は、バックアップも含めて${JA}以内に削除されるよう、早めに削除します。その後は復元できません。1日の合計は、個人に関する内容を含まないため残します。`)],
      ['登録の取り消しと削除のご依頼', p(`登録は任意です。登録しない場合、リリースのお知らせは届きませんが、それ以外の不利益はありません。お気持ちが変わったら、登録したメールアドレスから${mail}へ<wbr>ご連絡ください。別のアドレスから送る場合は、登録したアドレスを本文にお書きください。10日以内に削除します。お預かりしている内容の確認や訂正もご依頼いただけます。`)],
      ['保管場所（外国での取り扱い）', p('登録内容は、外部の会社に委託し、日本国外で保管します。') + ul(`会社：${CF}（${cf('ja-jp/', 'プライバシーポリシー')}／<wbr>連絡先：<wbr>${CF_MAIL}）`, '国：アメリカ合衆国', '項目：上の「お預かりする情報」に書いたすべて', '時期と方法：登録のときに、暗号化された通信で送ります', '目的：登録内容の保管とページの配信', '期間：上の「削除の時期」に書いたときまで', '希望されない場合：登録をお控えいただくか、削除をご依頼ください') + p('Cloudflareは、ページを配信し保護するために、世界各地でIPアドレスなどの接続情報を処理します。自動のアクセスや登録が繰り返されるのを防ぐため、IPアドレスを最長1分間使いますが、保存はしません。広告からいらした場合、広告を表示したサービスは自社のポリシーに沿って情報を取り扱います。メールアドレスとご回答をそこへ送ることはありません。')],
      ['情報の守り方', p('登録内容を見られるのは、Monolabs Studioの運営者一人だけです。送信時も保管時も暗号化され、メールアドレスがアクセス記録に残らないようにしています。')],
      ['年齢', p('この調査は18歳以上の方が対象です。18歳未満の方は、登録をお控えください。18歳未満の方の登録とわかった場合は削除します。')],
      ['責任者、お問い合わせ、変更', p(`Monolabs Studioを運営している者が、個人情報の取り扱いに責任を持ちます。ご質問は${mail}まで<wbr>お送りください。ご請求いただければ、運営者の氏名と住所を遅滞なくお知らせします。このポリシーを変更したときは、このページと日付を更新します。`)],
    ]],
};

const page = (lang, title, desc, body) => shell({ lang, theme: 'morning', title: `${title} | ${say(STUDIO, lang)}`, desc, body: `<main class="wrap doc">${body}</main>` });
const inTags = (html, lang) => html.replace(/<h[12]>[^<]+<|>[^<]+</g, (m) => { const i = m.indexOf('>') + 1; return `${m.slice(0, i)}${(i > 1 ? soft : long)(m.slice(i, -1), lang)}<`; });
export const privacyPages = Object.fromEntries(LANGS.map((lang) => {
  const [title, desc, intro, parts] = TEXT[lang];
  return [`${under(lang)}privacy.html`, page(lang, title, desc, inTags(`<h1>${title}</h1>${intro}${parts.map(([h, b]) => `<h2>${h}</h2>${b}`).join('\n')}`, lang))];
}));

const LOST = { en: ['There’s nothing here.', 'The address may have changed.'], ko: ['여기에는 아무것도 없습니다.', '주소가 바뀌었을 수 있습니다.'], ja: ['ここには何もありません。', 'アドレスが変わった可能性があります。'] };
export const lostPages = Object.fromEntries(LANGS.map((lang) => [`${under(lang)}404.html`, page(lang, LOST[lang][0], LOST[lang][1], inTags(`<h1>${LOST[lang][0]}</h1><p>${LOST[lang][1]}</p>`, lang))]));

/** 제목 글꼴로 나오는 글자. art/fonts.sh 가 이만큼만 담는다. */
export function headChars(lang) {
  const i = LANGS.indexOf(lang), of = (w) => w[i];
  const all = [...Object.values(PAGES).flatMap((x) => [x.title, x.close]), ...['faqTitle', 'joined', 'done'].map((k) => COMMON[k]), ...Object.values(SCENE)].map(of);
  const ascii = Array.from({ length: 95 }, (_, n) => String.fromCharCode(32 + n));
  return [...new Set([...all.join(''), TEXT[lang][0], ...TEXT[lang][3].map(([h]) => h), LOST[lang][0], ascii.join('')].join(''))].filter((c) => c !== '\n').sort().join('');
}
