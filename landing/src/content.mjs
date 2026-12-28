// 여섯 쪽의 모든 문구. [영어, 한국어, 일본어, 일본어를 그대로 옮긴 한국어 뜻].
// 넷째 칸은 문서와 확인용이고 화면에는 나오지 않는다. 제목 속 \n 은 줄을 바꾸는 자리다.
import { KEEP_DAYS, keepText } from './keep.mjs';

const [EN, KO, JA] = keepText(KEEP_DAYS);
const NOW = [
  ['Can I use it now?', '지금 쓸 수 있나요?', '今すぐ使えますか？', '지금 바로 쓸 수 있나요?'],
  [`Not yet. We’re running a short test first to see whether people would want it. If we launch it, we’ll send you one email, and delete your address one month after that. If we don’t, we’ll delete it within ${EN} after the test ends.`,
    `아직은 아닙니다. 만들기 전에, 사람들이 좋아할지 먼저 조사하고 있습니다. 출시하면 이메일을 한 번만 보내 드리고, 주소는 메일을 보낸 지 한 달 뒤에 지웁니다. 출시하지 않으면 조사가 끝나고 ${KO} 안에 지웁니다.`,
    `まだ使えません。作る前に、使ってみたい方がいるかを調査しています。リリースしたらメールを1通だけお送りし、アドレスはその1か月後に削除します。リリースしない場合は、調査の終了から${JA}以内に削除します。`,
    `아직 쓸 수 없습니다. 만들기 전에, 써 보고 싶은 분이 있는지 조사하고 있습니다. 출시하면 이메일을 한 통만 보내 드리고, 주소는 그 한 달 뒤에 지웁니다. 출시하지 않으면 조사가 끝나고 ${KO} 안에 지웁니다.`],
];
const COST = [
  ['How much will it cost?', '가격은 얼마인가요?', '料金はいくらですか？', '요금은 얼마인가요?'],
  ['We haven’t decided yet. If it launches, we’ll include the price in our email.', '아직 정하지 않았습니다. 출시하면 보내 드리는 이메일에 가격도 적겠습니다.', 'まだ決めていません。リリースしたら、お知らせのメールに料金も書いてお送りします。', '아직 정하지 않았습니다. 출시하면 알림 이메일에 요금도 적어 보내 드립니다.'],
];

export const STUDIO = ['Monolabs Studio', '모노랩스 스튜디오', 'Monolabs Studio', '모노랩스 스튜디오'];

export const COMMON = {
  by: ['by Monolabs Studio', '모노랩스 스튜디오', 'Monolabs Studio', '모노랩스 스튜디오'],
  jump: ['Skip to content', '본문으로 건너뛰기', '本文へ移動', '본문으로 이동'],
  cta: ['Email me if it launches', '출시하면 알려 주세요', 'リリース時にメールを受け取る', '출시 때 이메일을 받기'],
  note: ['We haven’t built it yet. If we launch it, we’ll send you one email.', '아직 만들기 전입니다. 출시하면 이메일을 한 번만 보내 드립니다.', 'まだ開発前です。リリースしたら、メールを1通だけお送りします。', '아직 개발 전입니다. 출시하면 이메일을 한 통만 보내 드립니다.'],
  sample: ['Sample screens', '화면은 예시입니다', '画面はイメージです', '화면은 이미지입니다'],
  emailLabel: ['Your email', '이메일', 'メールアドレス', '이메일 주소'],
  trap: ['Leave this empty', '이 칸은 비워 두세요', 'この欄は空のままにしてください', '이 칸은 빈 채로 두세요'],
  agree: ['I agree to get one promotional email from Monolabs Studio about the launch.', '모노랩스 스튜디오의 출시 소식(광고성 정보)을 이메일로 한 번 받는 데 동의합니다.', 'Monolabs Studioから、リリースのお知らせ（広告・宣伝メール）を1通受け取ることに同意します。', 'Monolabs Studio에서 출시 알림(광고·선전 메일)을 한 통 받는 데 동의합니다.'],
  consent: [
    `We use your email, the page and ad you came from, and your answer to the optional question that follows to send you the launch news and to learn which of our two ideas draws more interest. Cloudflare, a US company, stores this for us in the United States. We delete it one month after that email, and no later than ${EN} after the test ends. You don’t have to agree, but then we can’t email you about the launch.`,
    `이메일, 보신 페이지와 광고, 이어지는 질문(선택)의 답은 출시 소식을 보내 드리고 두 아이디어 중 어느 쪽에 관심이 모이는지 알아보는 데 씁니다. 미국 회사 Cloudflare가 미국에서 맡아 보관합니다. 소식을 보낸 지 한 달 뒤에 지우고, 늦어도 조사가 끝나고 ${KO} 안에 지웁니다. 동의하지 않으셔도 되지만, 그러면 출시 소식을 보내 드릴 수 없습니다.`,
    `メールアドレス、ご覧になったページと広告、このあとの質問（任意）へのご回答は、リリースのお知らせをお送りするためと、2つのアイデアのどちらに関心が集まるかを知るために使います。データはアメリカの会社Cloudflareに委託し、アメリカ国内で保管します。お知らせの1か月後、遅くとも調査の終了から${JA}以内に削除します。同意は任意ですが、同意がない場合はリリースのお知らせをお送りできません。`,
    `이메일 주소, 보신 페이지와 광고, 이어지는 질문(선택)의 답은 출시 알림을 보내고 두 아이디어 중 어느 쪽에 관심이 모이는지 알기 위해 씁니다. 데이터는 미국 회사 Cloudflare에 위탁해 미국 안에 보관합니다. 알림 한 달 뒤, 늦어도 조사가 끝나고 ${KO} 안에 지웁니다. 동의는 자유지만, 동의가 없으면 출시 알림을 보내 드릴 수 없습니다.`,
  ],
  privacy: ['Privacy', '개인정보 처리방침', 'プライバシーポリシー', '개인정보 처리방침'],
  joined: ['You’re on the list.', '신청을 받았습니다.', '登録を受け付けました。', '등록을 받았습니다.'],
  question: ['What drew you to this?', '어떤 점이 마음에 드셨나요?', 'どんなところに惹かれましたか？', '어떤 점에 끌리셨나요?'],
  hint: ['Optional, up to 200 characters. Please leave out personal or health details.', '안 적으셔도 됩니다, 200자까지. 개인정보나 건강 이야기는 빼고 적어 주세요.', '任意、200文字まで。個人情報や健康に関することは書かないでください。', '선택, 200자까지. 개인정보나 건강에 관한 것은 적지 말아 주세요.'],
  send: ['Send', '보내기', '送信する', '보내기'],
  skip: ['Skip', '건너뛰기', 'スキップ', '건너뛰기'],
  done: ['Thank you. That’s all we need.', '고맙습니다. 이제 다 되었습니다.', 'ありがとうございます。\nこれで完了です。', '고맙습니다. 이것으로 끝입니다.'],
  pause: ['Pause', '멈추기', '一時停止', '잠시 멈춤'],
  play: ['Play', '이어 보기', '再生する', '재생하기'],
  again: ['Play again', '다시 보기', 'もう一度見る', '한 번 더 보기'],
  faqTitle: ['You might be wondering', '혹시 궁금하실까 봐', '気になること', '궁금한 점'],
  footer: ['Monolabs Studio is run by one person.', '모노랩스 스튜디오는 한 사람이 운영합니다.', 'Monolabs Studioは、個人が運営しています。', 'Monolabs Studio는 개인이 운영합니다.'],
  errEmail: ['Please check your email address.', '이메일 주소를 다시 확인해 주세요.', 'メールアドレスをもう一度ご確認ください。', '이메일 주소를 다시 한번 확인해 주세요.'],
  errAgree: ['If you agree, please check the box.', '동의하시면 칸에 체크해 주세요.', '同意いただける場合は、チェックを入れてください。', '동의하시는 경우에는 체크해 주세요.'],
  errSlow: ['Too many attempts right now. Please try again later.', '지금은 신청이 몰려 있습니다. 잠시 뒤 다시 해 주세요.', 'ただいま混み合っています。しばらくしてからもう一度お試しください。', '지금 붐비고 있습니다. 잠시 뒤 다시 한번 해 주세요.'],
  errEnded: ['This test has ended. Thank you for stopping by.', '이번 조사는 끝났습니다. 들러 주셔서 고맙습니다.', 'この調査は終了しました。お立ち寄りいただき、ありがとうございました。', '이 조사는 끝났습니다. 들러 주셔서 고맙습니다.'],
  errOther: ['That didn’t go through. Please try again.', '전송되지 않았습니다. 다시 한번 해 주세요.', '送信できませんでした。もう一度お試しください。', '보내지 못했습니다. 다시 한번 해 주세요.'],
  noscript: ['Signing up needs JavaScript. Please open this page in Safari.', '신청하려면 자바스크립트가 필요합니다. 이 페이지를 Safari에서 열어 주세요.', '登録にはJavaScriptが必要です。このページをSafariで開いてください。', '등록에는 자바스크립트가 필요합니다. 이 페이지를 Safari에서 열어 주세요.'],
};

// 장면 그림 속 글자
export const SCENE = {
  date: ['June 14', '6월 14일', '6月14日', '6월 14일'],
  day: ['Tuesday', '화요일', '火曜日', '화요일'],
  next: ['Wednesday', '수요일', '水曜日', '수요일'],
  read: ['Read', '책 읽기', '読書', '독서'],
  walk: ['Walk', '산책', '散歩', '산책'],
  water: ['Drink water', '물 마시기', '水を飲む', '물 마시기'],
  open: ['Unlock now', '바로 풀기', 'すぐに解除', '바로 해제'],
};

export const PAGES = {
  monoline: {
    theme: 'night', scene: 'line',
    name: ['Monoline', '모노라인', 'モノライン', '모노라인'],
    title: ['The places in your photos,\njoined in the order you went.', '사진을 찍은 곳들을,\n순서대로 이어 줍니다.', '写真を撮った場所を、\n訪れた順につなぎます。', '사진을 찍은 장소를, 찾은 순서대로 잇습니다.'],
    sub: ['A year of places,\non one glowing line.', '한 해 동안 다닌 곳이\n빛나는 선 하나에 담깁니다.', 'この一年で訪れた場所が、光る一本の線になります。', '이 한 해에 찾은 장소가, 빛나는 선 하나가 됩니다.'],
    sceneAlt: ['A sample screen. At night, one glowing line joins the places of a year in the order they were visited. A small photo appears at each place and stays beside its light. Tapping a light opens the photo taken there.', '예시 화면입니다. 밤을 배경으로 빛나는 선 하나가 한 해 동안 다닌 곳을 다녀온 순서대로 잇습니다. 곳곳에서 작은 사진이 떠올라 빛 곁에 남습니다. 빛을 누르면 그곳에서 찍은 사진이 열립니다.', '画面のイメージです。夜を背景に、光る一本の線が、この一年に訪れた場所を順番につないでいきます。場所ごとに小さな写真が浮かび、光のそばに残ります。光をタップすると、そこで撮った写真が開きます。', '화면 이미지입니다. 밤을 배경으로 빛나는 선 하나가 지난 한 해 동안 찾은 장소를 순서대로 이어 갑니다. 장소마다 작은 사진이 떠올라 빛 곁에 남습니다. 빛을 누르면 그곳에서 찍은 사진이 열립니다.'],
    points: [
      [['A light for every place', '사진 찍은 곳마다, 빛 하나', '撮った場所ごとに、光がひとつ', '찍은 장소마다, 빛이 하나'], ['Each place you took a photo becomes a small light, joined in the order you went.', '사진을 찍은 곳마다 작은 빛이 켜지고, 다녀온 순서대로 이어집니다.', '写真を撮った場所が小さな光になり、訪れた順につながります。', '사진을 찍은 장소가 작은 빛이 되고, 찾은 순서대로 이어집니다.']],
      [['Tap a light, see the photo', '빛을 누르면, 그날의 사진', '光をタップすると、その日の写真', '빛을 누르면, 그날의 사진'], ['The photo you took there opens. Photos you already have will work.', '그곳에서 찍은 사진이 열립니다. 이미 찍어 둔 사진을 그대로 씁니다.', 'そこで撮った写真が開きます。これまでに撮った写真をそのまま使えます。', '거기서 찍은 사진이 열립니다. 지금까지 찍은 사진을 그대로 쓸 수 있습니다.']],
      [['Stays on your iPhone', '내 iPhone 안에만', '写真はiPhoneの中だけに', '사진은 iPhone 안에만'], ['We’re designing it so your photos and places never leave your iPhone.', '사진과 위치가 iPhone 밖으로 나가지 않게 만들려고 합니다.', '写真も場所の情報も、iPhoneの外に出ないつくりにする予定です。', '사진도 장소 정보도 iPhone 밖으로 나가지 않는 구조로 만들 예정입니다.']],
    ],
    faq: [
      NOW,
      [['Does it track my location?', '제 위치를 추적하나요?', '現在地も記録されますか？', '지금 있는 곳도 기록되나요?'], ['No. The idea is to use only the locations already saved in your photos.', '아니요. 사진에 이미 담겨 있는 위치만 쓰려고 합니다.', 'いいえ。写真にすでに記録されている位置情報だけを使う予定です。', '아니요. 사진에 이미 기록된 위치 정보만 쓸 예정입니다.']],
      COST,
    ],
    close: ['Wherever you went,\nit’s all on one line.', '어디를 다녀왔든,\n모두 선 하나에 남습니다.', 'この一年の思い出が、\n一本の線になります。', '이 한 해의 추억이, 선 하나가 됩니다.'],
  },
  'habit-lock': {
    theme: 'morning', scene: 'lock',
    name: ['MonoGrid Habit Lock', '모노그리드 습관 잠금', 'モノグリッド 習慣ロック', '모노그리드 습관 잠금'],
    title: ['Check off three habits.\nYour apps unlock.', '습관 세 개를 체크하면,\n잠가 둔 앱이 풀립니다.', '習慣を3つチェックしたら、\nアプリのロックが解けます。', '습관을 세 개 체크하면, 앱 잠금이 풀립니다.'],
    sub: ['The apps you choose stay locked until today’s three habits are done.', '골라 둔 앱은 오늘의 습관 세 개를 마칠 때까지 잠겨 있습니다.', '選んだアプリは、今日の習慣が3つ済むまでロックされます。', '고른 앱은 오늘의 습관이 세 개 끝날 때까지 잠깁니다.'],
    sceneAlt: ['A sample screen. Three habits are checked one by one in morning light, and four locked apps unlock. The next day, tapping Unlock now unlocks them at once.', '예시 화면입니다. 아침 빛 속에서 습관 세 개를 하나씩 체크하면, 잠겨 있던 앱 네 개의 잠금이 풀립니다. 다음 날에는 ‘바로 풀기’를 눌러 한 번에 풉니다.', '画面のイメージです。朝の光の中で習慣を3つ、ひとつずつチェックすると、ロックされていた4つのアプリのロックが解けます。翌日は「すぐに解除」をタップして、まとめてロックを外します。', '화면 이미지입니다. 아침 빛 속에서 습관 세 개를 하나씩 체크하면, 잠겨 있던 앱 네 개의 잠금이 풀립니다. 다음 날은 ‘바로 해제’를 눌러 한꺼번에 잠금을 풉니다.'],
    points: [
      [['Three habits, one day', '하루에 습관 세 개', '一日に、習慣を3つ', '하루에 습관을 세 개'], ['Choose three small habits to keep every day, like taking a walk or drinking a glass of water.', '산책이나 물 한 잔처럼 매일 지킬 작은 습관을 세 개 정합니다.', '散歩やコップ一杯の水など、毎日続けたい小さな習慣を3つ決めます。', '산책이나 물 한 컵 등, 매일 이어 가고 싶은 작은 습관을 세 개 정합니다.']],
      [['Finish all three to unlock', '세 개를 다 하면 풀립니다', '3つ済んだら、ロックが解ける', '세 개가 끝나면, 잠금이 풀린다'], ['The apps you chose unlock, and each habit fills in its square for today.', '골라 둔 앱의 잠금이 풀리고, 습관마다 오늘의 칸이 채워집니다.', '選んだアプリのロックが解け、習慣ごとに今日のマスが埋まります。', '고른 앱의 잠금이 풀리고, 습관마다 오늘의 칸이 채워집니다.']],
      [['Unlock now when it’s urgent', '급할 땐 바로 풀기', '急ぐときは、すぐに解除', '급할 때는, 바로 해제'], ['For urgent moments, we’re designing a way to unlock right away.', '급한 일이 생기면 바로 풀 수 있게 만들려고 합니다.', '急な用事のときは、すぐにロックを外せるようにする予定です。', '급한 일이 있을 때는 바로 잠금을 풀 수 있게 할 예정입니다.']],
    ],
    faq: [
      NOW,
      [['Is this separate from MonoGrid?', '모노그리드와 다른 앱인가요?', 'モノグリッドとは別のアプリですか？', '모노그리드와는 다른 앱인가요?'], ['No. It’s a feature we plan to add to MonoGrid, our habit app that’s already out.', '아니요. 이미 나와 있는 습관 앱 모노그리드에 더할 예정인 기능입니다.', 'いいえ。公開中の習慣アプリ「モノグリッド（MonoGrid）」に加える予定の機能です。モノグリッドは、今のところ日本語に対応していません。', '아니요. 공개 중인 습관 앱 ‘모노그리드(MonoGrid)’에 더할 예정인 기능입니다. 모노그리드는 지금은 일본어를 지원하지 않습니다.']],
      COST,
    ],
    close: ['Three small habits first.\nYour phone can wait.', '작은 습관 세 개 먼저.\n휴대폰은 그다음에.', 'まずは、小さな習慣を3つ。\nスマホは、そのあとで。', '우선은, 작은 습관을 세 개. 스마트폰은, 그다음에.'],
  },
};

