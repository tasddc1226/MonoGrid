// 여섯 쪽의 모든 문구. [영어, 한국어, 일본어, 일본어를 그대로 옮긴 한국어 뜻].
// 넷째 칸은 문서와 확인용이고 화면에는 나오지 않는다. 제목 속 \n 은 줄을 바꾸는 자리다.
import { KEEP_DAYS, keepText } from './keep.mjs';

const [EN, KO, JA] = keepText(KEEP_DAYS);
const NOW = [
  ['Can I use it now?', '지금 쓸 수 있나요?', '今すぐ使えますか？', '지금 바로 쓸 수 있나요?'],
  [`Not yet. We haven’t built it, and we want to see if people would like it first. If it launches, we’ll email you once. We keep your email for up to ${EN} after this test ends.`,
    `아직은 아닙니다. 만들기 전에, 좋아해 주실 분이 계신지 먼저 알아보고 있습니다. 출시하면 이메일로 한 번 알려 드립니다. 이메일은 이번 조사가 끝나고 길어도 ${KO}까지만 보관합니다.`,
    `まだ使えません。作る前に、使ってみたいと思ってくださる方がいるかを確かめています。リリースしたら、メールで一度だけお知らせします。メールアドレスの保管は、この調査が終わってから最長${JA}です。`,
    `아직 쓸 수 없습니다. 만들기 전에, 써 보고 싶다고 생각하시는 분이 있는지 확인하고 있습니다. 출시하면 이메일로 한 번만 알려 드립니다. 이메일 보관은 이 조사가 끝나고 최장 ${KO}입니다.`],
];
const COST = [
  ['How much will it cost?', '가격은 얼마인가요?', '料金はいくらですか？', '요금은 얼마인가요?'],
  ['We haven’t decided yet. If it launches, we’ll include the price in our email.', '아직 정하지 않았습니다. 출시하면 보내 드리는 이메일에 가격도 적겠습니다.', 'まだ決めていません。リリースしたら、お知らせのメールに料金も書いてお送りします。', '아직 정하지 않았습니다. 출시하면 알림 이메일에 요금도 적어 보내 드립니다.'],
];

export const STUDIO = ['Monolabs Studio', '모노랩스 스튜디오', 'Monolabs Studio', '모노랩스 스튜디오'];

export const COMMON = {
  by: ['by Monolabs Studio', '모노랩스 스튜디오', 'Monolabs Studio', '모노랩스 스튜디오'],
  jump: ['Skip to content', '본문으로 건너뛰기', '本文へ移動', '본문으로 이동'],
  cta: ['Notify me at launch', '출시 알림 받기', 'リリースのお知らせを受け取る', '출시 알림을 받기'],
  note: ['Not out yet. We’ll send one email if it launches.', '아직 나오지 않았습니다. 출시하면 이메일을 한 번 보내 드립니다.', 'まだ公開していません。リリースしたら、メールを1通お送りします。', '아직 공개하지 않았습니다. 출시하면 이메일을 한 통 보내 드립니다.'],
  emailLabel: ['Your email', '이메일', 'メールアドレス', '이메일 주소'],
  trap: ['Leave this empty', '이 칸은 비워 두세요', 'この欄は空のままにしてください', '이 칸은 빈 채로 두세요'],
  agree: ['I agree to get one promotional email from Monolabs Studio about the launch.', '모노랩스 스튜디오의 출시 소식(광고성 정보)을 이메일로 한 번 받는 데 동의합니다.', 'Monolabs Studioから、リリースのお知らせ（広告・宣伝メール）を1通受け取ることに同意します。', 'Monolabs Studio에서 출시 알림(광고·선전 메일)을 한 통 받는 데 동의합니다.'],
  consent: [
    `We use your email, the page and ad you came from, and any answer you give to send that one email and to learn which idea people like. Cloudflare, a US company, stores them for us in the United States. We delete them one month after that email, and no later than ${EN} after the test ends. You don’t have to agree, but then we can’t email you about the launch.`,
    `이메일, 보신 페이지와 광고, 남겨 주신 답은 출시 소식을 한 번 보내고 어떤 아이디어를 좋아하시는지 알아보는 데 씁니다. 미국 회사 Cloudflare가 미국에서 맡아 보관합니다. 소식을 보낸 지 한 달 뒤에 지우고, 늦어도 조사가 끝나고 ${KO} 안에 지웁니다. 동의하지 않으셔도 되지만, 그러면 출시 소식을 보내 드릴 수 없습니다.`,
    `メールアドレス、ご覧になったページと広告、いただいたご回答は、このお知らせを1通お送りすることと、どちらのアイデアが好まれるかを知るために使います。保管は、アメリカの会社Cloudflareにアメリカ国内で任せています。お知らせの1か月後に削除し、遅くとも調査が終わってから${JA}以内に削除します。同意は任意ですが、同意がない場合はリリースのお知らせをお送りできません。`,
    `이메일, 보신 페이지와 광고, 주신 답은 이 알림을 한 통 보내고 어느 아이디어가 사랑받는지 알기 위해 씁니다. 보관은 미국 회사 Cloudflare에 미국 안에서 맡깁니다. 알림 한 달 뒤에 지우고, 늦어도 조사가 끝나고 ${KO} 안에 지웁니다. 동의는 자유지만, 동의가 없으면 출시 알림을 보내 드릴 수 없습니다.`,
  ],
  privacy: ['Privacy', '개인정보 처리방침', 'プライバシーポリシー', '개인정보 처리방침'],
  joined: ['You’re on the list.', '신청을 받았습니다.', 'お申し込みを受け付けました。', '신청을 받았습니다.'],
  question: ['What drew you to this?', '어떤 점이 마음에 드셨나요?', 'どんなところに惹かれましたか？', '어떤 점에 끌리셨나요?'],
  hint: ['Optional, up to 200 characters. Please leave out personal or health details.', '안 적으셔도 됩니다, 200자까지. 개인정보나 건강 이야기는 빼고 적어 주세요.', '任意、200文字まで。個人情報や健康に関することは書かないでください。', '선택, 200자까지. 개인정보나 건강에 관한 것은 적지 말아 주세요.'],
  send: ['Send', '보내기', '送信する', '보내기'],
  skip: ['Skip', '건너뛰기', 'スキップ', '건너뛰기'],
  done: ['Thank you. That’s all we need.', '고맙습니다. 이제 다 되었습니다.', 'ありがとうございます。\nこれで完了です。', '고맙습니다. 이것으로 끝입니다.'],
  pause: ['Pause', '멈추기', '一時停止', '잠시 멈춤'],
  play: ['Play', '이어 보기', '続きを見る', '이어서 보기'],
  again: ['Play again', '다시 보기', 'もう一度見る', '한 번 더 보기'],
  faqTitle: ['You might be wondering', '혹시 궁금하실까 봐', '気になりそうなこと', '궁금해하실 것 같은 것'],
  footer: ['Made by Monolabs Studio, a one-person studio.', '한 사람이 꾸리는 모노랩스 스튜디오에서 만듭니다.', 'Monolabs Studioが一人で作っています。', 'Monolabs Studio가 혼자서 만들고 있습니다.'],
  errEmail: ['Please check your email address.', '이메일 주소를 다시 확인해 주세요.', 'メールアドレスをもう一度ご確認ください。', '이메일 주소를 다시 한번 확인해 주세요.'],
  errAgree: ['If you agree, please check the box.', '동의하시면 칸에 체크해 주세요.', '同意いただける場合は、チェックを入れてください。', '동의하시는 경우에는 체크해 주세요.'],
  errSlow: ['Too many attempts right now. Please try again later.', '지금은 신청이 몰려 있습니다. 잠시 뒤 다시 해 주세요.', 'ただいま混み合っています。しばらくしてからもう一度お試しください。', '지금 붐비고 있습니다. 잠시 뒤 다시 한번 해 주세요.'],
  errEnded: ['This test has ended. Thank you for stopping by.', '이번 조사는 끝났습니다. 들러 주셔서 고맙습니다.', 'この調査は終了しました。お立ち寄りいただき、ありがとうございました。', '이 조사는 끝났습니다. 들러 주셔서 고맙습니다.'],
  errOther: ['That didn’t go through. Please try again.', '전송되지 않았습니다. 다시 한번 해 주세요.', '送信できませんでした。もう一度お試しください。', '보내지 못했습니다. 다시 한번 해 주세요.'],
  noscript: ['Signing up needs JavaScript. Please open this page in Safari.', '신청하려면 자바스크립트가 필요합니다. 이 페이지를 Safari에서 열어 주세요.', 'お申し込みにはJavaScriptが必要です。このページをSafariで開いてください。', '신청에는 자바스크립트가 필요합니다. 이 페이지를 Safari에서 열어 주세요.'],
};

// 장면 그림 속 글자
export const SCENE = {
  month: ['June', '6월', '6月', '6월'],
  day: ['Tuesday', '화요일', '火曜日', '화요일'],
  next: ['Wednesday', '수요일', '水曜日', '수요일'],
  read: ['Read', '책 읽기', '読書', '독서'],
  walk: ['Walk', '산책', '散歩', '산책'],
  water: ['Water', '물 마시기', '水を飲む', '물 마시기'],
  open: ['Open anyway', '바로 열기', 'すぐに開く', '바로 열기'],
};

export const PAGES = {
  monoline: {
    theme: 'night', scene: 'line',
    name: ['Monoline', '모노라인', 'モノライン', '모노라인'],
    title: ['A year of your photos, drawn as one line.', '한 해의 사진을,\n선 하나로.', '一年の写真を、\n一本の線に。', '한 해의 사진을, 선 하나로.'],
    sub: ['Every place you took a photo this year, connected by one glowing line.', '올해 사진을 찍은 곳들이 빛나는 선 하나로 이어집니다.', '今年写真を撮った場所が、光る一本の線でつながります。', '올해 사진을 찍은 장소가 빛나는 선 하나로 이어집니다.'],
    sceneAlt: ['A sample drawing. At night, one glowing line connects the places of a year. A small photo appears at each stop and stays beside its light. Tapping a light opens its photo again.', '예시 그림입니다. 밤을 배경으로 빛나는 선 하나가 한 해 동안 다닌 곳을 잇습니다. 선이 머무는 곳마다 작은 사진이 떠올라 빛 곁에 남습니다. 빛을 누르면 그 사진이 다시 열립니다.', 'イメージ図です。夜を背景に、光る一本の線が一年のあいだに訪れた場所をつないでいきます。線が立ち寄るたびに小さな写真が浮かび、光のそばに残ります。光をタップすると、その写真がもう一度開きます。', '이미지 그림입니다. 밤을 배경으로 빛나는 선 하나가 한 해 동안 찾은 장소를 이어 갑니다. 선이 들를 때마다 작은 사진이 떠올라 빛 곁에 남습니다. 빛을 누르면 그 사진이 다시 열립니다.'],
    points: [
      [['One line, one year', '한 해가 선 하나로', '一年が、一本の線に', '한 해가 선 하나로'], ['Each place you took a photo becomes a small light, joined in the order you went.', '사진을 찍은 곳마다 작은 빛이 켜지고, 다녀온 순서대로 이어집니다.', '写真を撮った場所が小さな光になり、訪れた順につながります。', '사진을 찍은 장소가 작은 빛이 되고, 찾은 순서대로 이어집니다.']],
      [['Tap a light, see the photo', '빛을 누르면, 그날의 사진', '光をタップすると、その日の写真', '빛을 누르면, 그날의 사진'], ['The photo you took there opens again while the rest of the line dims.', '그곳에서 찍은 사진이 다시 열리고, 나머지 선은 잠시 어두워집니다.', 'そこで撮った写真がもう一度開き、まわりの線は少し暗くなります。', '거기서 찍은 사진이 다시 열리고, 주변의 선은 조금 어두워집니다.']],
      [['Kept on your phone', '내 휴대폰 안에만', '写真はスマホの中だけに', '사진은 스마트폰 안에만'], ['We’re designing it so your photos and places never leave your iPhone.', '사진과 위치가 iPhone 밖으로 나가지 않게 만들려고 합니다.', '写真も場所の情報も、iPhoneの外に出ないつくりにする予定です。', '사진도 장소 정보도 iPhone 밖으로 나가지 않는 구조로 만들 예정입니다.']],
    ],
    faq: [
      NOW,
      [['Does it track my location?', '제 위치를 추적하나요?', '位置情報を追跡しますか？', '위치 정보를 추적하나요?'], ['No. The idea is to use only the locations already saved in your photos.', '아니요. 사진에 이미 담겨 있는 위치만 쓰려고 합니다.', 'いいえ。写真にすでに記録されている位置情報だけを使う予定です。', '아니요. 사진에 이미 기록된 위치 정보만 쓸 예정입니다.']],
      COST,
    ],
    close: ['Even on faraway days, there was a light to come home to.', '멀리 간 날에도,\n돌아올 불빛이 있었습니다.', '遠くへ行った日にも、\n帰る場所の\n灯りがありました。', '멀리 간 날에도, 돌아갈 곳의 불빛이 있었습니다.'],
  },
  'habit-lock': {
    theme: 'morning', scene: 'lock',
    name: ['MonoGrid Habit Lock', '모노그리드 습관 잠금', 'モノグリッド 習慣ロック', '모노그리드 습관 잠금'],
    title: ['Check off three habits. Your apps open.', '오늘의 습관 세 개를\n체크하면, 앱이 열립니다.', '習慣を3つチェックしたら、\nアプリが開きます。', '습관을 세 개 체크하면, 앱이 열립니다.'],
    sub: ['The apps you choose stay closed until today’s small things are done.', '골라 둔 앱은 오늘의 작은 일을 마칠 때까지 닫혀 있습니다.', '選んだアプリは、今日の小さなことを終えるまで閉じています。', '고른 앱은 오늘의 작은 일을 마칠 때까지 닫혀 있습니다.'],
    sceneAlt: ['A sample screen. Three habits are checked one by one in morning light, and four closed apps open. The next day, tapping Open anyway opens them at once.', '예시 화면입니다. 아침 빛 속에서 습관 세 개를 하나씩 체크하면, 닫혀 있던 앱 네 개가 열립니다. 다음 날에는 ‘바로 열기’를 눌러 한 번에 엽니다.', '画面のイメージです。朝の光の中で習慣を3つ、ひとつずつチェックすると、閉じていた4つのアプリが開きます。翌日は「すぐに開く」をタップして、まとめて開きます。', '화면 이미지입니다. 아침 빛 속에서 습관 세 개를 하나씩 체크하면, 닫혀 있던 앱 네 개가 열립니다. 다음 날은 ‘바로 열기’를 눌러 한꺼번에 엽니다.'],
    points: [
      [['Three habits, one day', '하루에 습관 세 개', '一日に、習慣を3つ', '하루에 습관을 세 개'], ['Pick up to three small things for the day, like a walk or a glass of water.', '산책이나 물 한 잔처럼 작은 일을 하루에 세 개까지 고릅니다.', '散歩やコップ一杯の水など、その日の小さなことを3つまで選びます。', '산책이나 물 한 컵 등, 그날의 작은 일을 세 개까지 고릅니다.']],
      [['Check off, and you’re in', '체크하면, 앱이 열립니다', 'チェックすると、アプリが開く', '체크하면, 앱이 열린다'], ['The apps you chose open again, and each habit fills in one more square of your year.', '골라 둔 앱이 다시 열리고, 습관마다 한 해의 칸이 하나씩 채워집니다.', '選んだアプリがまた開き、習慣ごとに一年のマスがひとつずつ埋まります。', '고른 앱이 다시 열리고, 습관마다 한 해의 칸이 하나씩 채워집니다.']],
      [['Open anyway when you need to', '급할 땐 바로 열기', '急ぐときは、すぐに開く', '급할 때는, 바로 열기'], ['We’re designing it so you can always open everything right away.', '필요할 때는 언제든 모두 바로 열 수 있게 만들려고 합니다.', '必要なときは、いつでも全部すぐに開けるようにする予定です。', '필요할 때는 언제든 모두 바로 열 수 있게 할 예정입니다.']],
    ],
    faq: [
      NOW,
      [['Is it a separate app?', '따로 받는 앱인가요?', '別のアプリですか？', '다른 앱인가요?'], ['No. MonoGrid, our habit app, is out now, but it doesn’t have this feature.', '아니요. 습관 앱 모노그리드는 지금 나와 있지만, 이 기능은 아직 없습니다.', 'いいえ。習慣アプリのモノグリッド（MonoGrid）は公開中ですが、この機能はまだありません。アプリは、まだ日本語に対応していません。', '아니요. 습관 앱 모노그리드(MonoGrid)는 공개 중이지만, 이 기능은 아직 없습니다. 앱은 아직 일본어를 지원하지 않습니다.']],
      COST,
    ],
    close: ['Fill in a few small squares, and the day opens up to you.', '작은 칸 몇 개를 채우면,\n하루가 열립니다.', '小さなマスをいくつか\n埋めたら、\n一日が動き出します。', '작은 칸을 몇 개 채우면, 하루가 움직이기 시작합니다.'],
  },
};

