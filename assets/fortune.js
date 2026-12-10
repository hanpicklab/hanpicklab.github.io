/* =========================================================
   2027 소비운 & 숨은 부자 DNA 테스트 (2026-12-10)
   모든 계산은 브라우저 안에서만 처리된다.
   ========================================================= */
(function () {
  "use strict";

  var SITE = "https://hanpicklab.github.io/fortune-card.html";
  var MONTHS_KO = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];
  var DAY_KO = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  var COLORS = [
    { name: "코랄", hex: "#ef7a63" },
    { name: "민트", hex: "#7fc9ae" },
    { name: "하늘색", hex: "#7fb6de" },
    { name: "라벤더", hex: "#a99ad8" },
    { name: "버터 옐로", hex: "#efc463" },
    { name: "세이지", hex: "#9db58a" },
    { name: "로즈", hex: "#d98398" },
    { name: "살구", hex: "#f0a878" },
    { name: "크림", hex: "#eadfc4" },
    { name: "네이비", hex: "#42557a" }
  ];

  /* ---------- 8유형 ----------
     key = [계산(1)/즉흥(0)] [지킴(1)/굴림(0)] [감(1)/자료(0)] */
  var TYPES = {
    "111": {
      emoji: "🐿️",
      name: "감으로 아끼는 알뜰왕",
      dna: "아껴 쓰는 촉",
      tagline: "안 쓸 돈은 1원도 안 쓰는데, 쓸 곳은 확실히 쓰는 촉 좋은 절약가",
      keywords: ["#확실소비", "#안쓰는건안써", "#아낀돈이무기"],
      c1: "#17324d",
      c2: "#3b6b92",
      base: 86,
      spending:
        "2027년은 아낀 돈이 그대로 힘이 되는 해예요. 재고 정리, 안 쓰는 구독 해지, 중고 판매처럼 이미 갖고 있는 것에서 돈을 찾는 일이 잘 풀립니다. 큰 지출을 미루기만 하지 말고, 오래 쓸 물건은 제대로 고르는 판단이 올해의 승부처예요.",
      caution: "아끼는 재미에 빠져 필요한 것까지 참으면, 나중에 두 배로 지출하게 됩니다.",
      habit: "3만 원이 넘는 지출은 사고 싶은 이유를 한 줄 적어 두고 하루만 기다려 보세요. 알뜰왕은 하루면 대부분 결론이 납니다.",
      items: [
        { emoji: "🧾", name: "손가계부 수첩", why: "앱보다 손이 느린 게 장점이에요. 적는 동안 '이걸 왜 샀지'가 한 번 걸립니다.", where: "다이소·문구점 1,000~2,000원대" },
        { emoji: "🗂️", name: "현관 지퍼 파우치", why: "영수증을 그냥 버리지 않고 모아두면, 주 1회 꺼내 보는 것만으로 반복 결제가 드러나요.", where: "다이소 1,000~2,000원대" }
      ],
      rx: {
        title: "아낀 돈이 어디로 갔는지 보이게 하는 기록 처방",
        line: "알뜰왕에게 필요한 건 더 아끼는 법이 아니라, 아낀 돈이 어디로 갔는지 확인하는 장치예요. 3만 원이 넘는 지출만 적어도 한 달에 새는 돈이 눈에 보입니다.",
        check: [
          "수첩은 한 달에 한 권이면 충분해요. 두꺼운 것보다 큰 지출만 적는 칸이 넓은 걸 고르세요.",
          "파우치는 현관이나 책상 위처럼 손이 닿는 곳에 두세요. 서랍에 넣으면 봉투째 잊힙니다.",
          "달 말에 수첩과 파우치를 같이 펼쳐 보면, 아낀 돈과 샌 돈이 한자리에 놓입니다."
        ],
        calc: { href: "/yearend.html", label: "올해 돌려받을 세금 확인하기" }
      },
      match: "110",
      clash: "000"
    },
    "110": {
      emoji: "📒",
      name: "장부 위의 지휘자",
      dna: "숫자로 정리하는 힘",
      tagline: "영수증과 가계부가 취미, 숫자가 맞아떨어질 때 제일 짜릿한 사람",
      keywords: ["#가계부장인", "#숫자로증명", "#고정지출정리"],
      c1: "#14212f",
      c2: "#3f6382",
      base: 88,
      spending:
        "2027년은 계획표대로 움직일 때 가장 크게 남는 해예요. 고정 지출을 한 번 정리해 두면 그 뒤 열두 달이 저절로 편해집니다. 예상 못 한 지출이 생겨도 기록만 놓지 않으면 만회할 수 있는 한 해예요.",
      caution: "계획에 없던 지출이 생겼다고 자책하면, 오히려 기록을 놓치게 됩니다.",
      habit: "가계부에 '이번 달 즐김 예산' 항목을 하나 만들어 두세요. 지휘자는 예외까지 계획에 넣을 때 강해집니다.",
      items: [
        { emoji: "🗓️", name: "탁상 미니 달력", why: "구독 갱신일과 카드 결제일을 색으로 표시해 두면 돈이 빠져나가기 전에 보여요.", where: "다이소 1,000~2,000원대" },
        { emoji: "🏷️", name: "라벨 스티커", why: "고정지출 통장과 카드를 라벨로 나누면 어떤 카드에서 무엇이 나가는지 헷갈리지 않아요.", where: "다이소 1,000원대" }
      ],
      rx: {
        title: "계획 밖 지출을 계획 안으로 넣는 자동화 처방",
        line: "지휘자는 계획을 세우는 데 강하고, 계획에 없던 지출에서 흔들립니다. 결제일과 갱신일이 눈에 보이기만 해도 예외가 줄어요.",
        check: [
          "달력은 벽이 아니라 책상 위에 두세요. 앉은 자리에서 보여야 결제일 전에 손을 씁니다.",
          "구독은 색 하나로 통일하고, 해지할 것은 점 하나를 찍어 두세요. 색이 늘어나면 관리가 다시 무너집니다.",
          "라벨을 붙일 때 '왜 이 카드로 결제하는지' 한 단어를 같이 적으면, 다음 달에 바꿀 카드가 바로 보입니다."
        ],
        calc: { href: "/salary.html", label: "내 월 실수령액으로 예산 다시 잡기" }
      },
      match: "001",
      clash: "011"
    },
    "101": {
      emoji: "⏱️",
      name: "타이밍을 아는 승부사",
      dna: "때를 보는 눈",
      tagline: "세일 시점과 중고 시세, 물건이 나올 때를 귀신같이 아는 사람",
      keywords: ["#타이밍장인", "#기다릴줄앎", "#세일날결제"],
      c1: "#2a1630",
      c2: "#6b2f5e",
      base: 83,
      spending:
        "2027년은 언제 사고 언제 멈추느냐로 결과가 갈리는 해예요. 기다릴 줄 알기 때문에 같은 물건을 더 싸게 삽니다. 그 눈이 이번엔 물건을 넘어 사람과 기회를 고르는 데까지 쓰입니다.",
      caution: "'더 싸질까' 하며 미루다 정작 필요할 때 못 사는 경우가 생깁니다.",
      habit: "사고 싶은 것마다 '이 가격이면 산다'는 기준을 먼저 정해 두세요. 기준이 있으면 기다림이 아까워지지 않아요.",
      items: [
        { emoji: "📝", name: "포스트잇 메모 홀더", why: "사고 싶은 것마다 '이 가격이면 산다'를 적어 붙이세요. 기준이 보이면 기다림이 아까워지지 않아요.", where: "다이소 1,000원대" },
        { emoji: "🛍️", name: "접이식 장바구니", why: "세일 알림만 모으는 습관을 실제 구매로 닫아 주는 도구예요. 살 것이 정해졌을 때만 꺼내 쓰세요.", where: "다이소 1,000~2,000원대" }
      ],
      rx: {
        title: "기다리다 놓치는 걸 막는 기준표 처방",
        line: "승부사의 문제는 판단이 아니라 마감이에요. '더 싸질까'로 시작한 기다림이 필요할 때 못 사는 쪽으로 끝나지 않으려면, 사기 전에 기준을 적어 두면 됩니다.",
        check: [
          "포스트잇 한 장에 물건 하나만 적으세요. 두 개를 같이 적으면 둘 다 안 사게 됩니다.",
          "기준 가격에 닿으면 그날 결제한다는 규칙을 함께 적어 두세요. 기준만 있고 약속이 없으면 또 미룹니다.",
          "장바구니는 차에 두지 말고 가방에 넣으세요. 살 날이 정해졌을 때 바로 나갈 수 있어야 세일을 놓치지 않습니다."
        ],
        calc: { href: "/loan.html", label: "상환 방식별 총이자 비교하기" }
      },
      match: "010",
      clash: "110"
    },
    "100": {
      emoji: "🧠",
      name: "숫자로 노는 전략가",
      dna: "비교하는 두뇌",
      tagline: "리뷰 스무 개는 기본, 스펙표를 직접 만드는 사람",
      keywords: ["#비교표장인", "#리뷰스무개", "#결론은빠르게"],
      c1: "#10223d",
      c2: "#2a5aa8",
      base: 85,
      spending:
        "2027년은 정보가 곧 돈이 되는 해예요. 비교표 한 장으로 더 좋은 조건을 찾아내는 능력이 그대로 이득이 됩니다. 이 능력이 올해는 큰 지출 하나에서 유난히 크게 쓰입니다.",
      caution: "완벽한 선택을 찾다가 아무것도 사지 못하는 '분석 마비'가 옵니다.",
      habit: "비교는 30분까지만 하고, 그 뒤에는 1등을 사세요. 전략가는 결론을 내릴 때 이깁니다.",
      items: [
        { emoji: "⏳", name: "30분 모래시계", why: "비교 시간을 눈으로 제한하면 '1등을 사는' 결정이 빨라져요.", where: "온라인 3,000~8,000원대" },
        { emoji: "📐", name: "접이식 노트북 거치대", why: "비교표를 오래 들여다보는 사람은 목부터 상해요. 화면을 눈높이로 올리면 30분이 편해집니다.", where: "온라인 1만~2만 원대" }
      ],
      rx: {
        title: "비교는 많은데 결론이 늦는 사람의 마감 처방",
        line: "전략가의 비교는 정확한데 끝이 없습니다. 30분을 재는 타이머 하나와 결론을 적는 칸 하나면 충분해요. 비교는 결론을 내릴 때 값을 합니다.",
        check: [
          "모래시계는 비교를 시작할 때 뒤집으세요. 끝나면 표를 덮고 1등을 장바구니에 넣는 게 규칙입니다.",
          "비교표는 세 줄까지만 쓰세요. 스펙이 다섯 개를 넘으면 대부분 쓰지 않는 항목입니다.",
          "거치대는 높이 조절이 되는 걸 고르세요. 고정형은 책상 높이에 따라 다시 사게 됩니다."
        ],
        calc: { href: "/rent-check.html", label: "계약 전 조건 점검해 보기" }
      },
      match: "011",
      clash: "001"
    },
    "011": {
      emoji: "🎀",
      name: "취향에 진심인 소비 요정",
      dna: "끌리는 것을 아는 감각",
      tagline: "비싸도 예쁘면 사고, 세일해도 안 예쁘면 안 사는 사람",
      keywords: ["#취향소비", "#예쁘면사요", "#안예쁘면패스"],
      c1: "#3a1b2e",
      c2: "#a34b6d",
      base: 80,
      spending:
        "2027년은 취향이 무기가 되는 해예요. 내가 좋아하는 것의 기준이 분명해서, 남들이 못 고르는 물건을 잘 고릅니다. 그 안목이 추천이나 중고 판매로 돈이 되기도 하는 한 해예요.",
      caution: "감으로 산 물건이 쌓이면 '안 쓴 것' 목록이 취향 목록보다 길어집니다.",
      habit: "사기 전에 '일주일 뒤에도 이 자리에 있을까' 한 번만 물어보세요. 요정의 감은 일주일을 견디면 진짜입니다.",
      items: [
        { emoji: "🕯️", name: "향초 한 자루", why: "공간 기분을 바꾸는 데 가장 싼 방법이에요. 취향 소비를 작게 유지하는 기준이 됩니다.", where: "다이소 2,000~3,000원대" },
        { emoji: "📦", name: "투명 수납 박스", why: "'안 쓴 것'이 보이면 다음 결제가 멈춰요. 취향이 바뀐 물건을 모아두는 자리이기도 합니다.", where: "다이소 3,000~6,000원대" }
      ],
      rx: {
        title: "취향은 좋은데 안 쓴 것만 쌓이는 사람의 순환 처방",
        line: "요정은 고르는 눈이 좋아서 문제가 없습니다. 다만 좋아하는 것이 바뀌는 속도만큼 물건이 나가지 않아서 쌓여요. 들어온 것만큼 나가게 만드는 도구가 필요합니다.",
        check: [
          "수납 박스는 뚜껑이 투명한 걸 고르세요. 뭐가 들었는지 보이지 않으면 그대로 다시 사게 됩니다.",
          "박스가 넘치면 그때가 내보낼 시점이에요. 새로 사기 전에 박스 한 칸을 비우는 규칙을 붙여 두세요.",
          "향초는 '이 자리에 두면 어울린다'를 먼저 정하고 사세요. 자리가 정해지면 두 번째 향초를 사지 않게 됩니다."
        ],
        calc: { href: "/margin.html", label: "안 쓰는 물건 팔면 남는 돈 계산" }
      },
      match: "100",
      clash: "010"
    },
    "010": {
      emoji: "🔍",
      name: "쿠폰 파고드는 탐정",
      dna: "숨은 조건 찾기",
      tagline: "쿠폰·적립·리뷰 이벤트를 하나도 놓치지 않는 정보 수집가",
      keywords: ["#쿠폰탐정", "#적립사냥", "#숨은조건찾기"],
      c1: "#1d2a1f",
      c2: "#3f6b4a",
      base: 82,
      spending:
        "2027년은 작은 이득을 꾸준히 쌓는 사람이 웃는 해예요. 쿠폰과 적립을 챙기는 습관이 1년이면 꽤 큰 금액이 됩니다. 탐정의 눈이 올해는 '안 사도 되는 것'을 찾아내는 데 더 잘 맞아요.",
      caution: "'쿠폰이 아까워서' 산 물건이 그달 가장 비싼 지출이 됩니다.",
      habit: "쿠폰은 살 것이 정해진 뒤에 찾으세요. 순서를 바꾸면 탐정이 소비를 부릅니다.",
      items: [
        { emoji: "🏷️", name: "만료일 메모 스티커", why: "쿠폰과 기프티콘에 붙여 두면 눈에 보이게 됩니다. 안 쓰고 사라지는 쿠폰이 줄어요.", where: "다이소 1,000원대" },
        { emoji: "🧴", name: "여행용 소분 용기", why: "남은 것까지 끝까지 쓰는 습관을 만들어요. 반쯤 남은 통을 버리는 일이 줄어듭니다.", where: "다이소 1,000~2,000원대" }
      ],
      rx: {
        title: "쿠폰에 끌려 결제하는 습관을 끊는 만료 관리 처방",
        line: "탐정은 조건을 잘 찾는데, 찾은 쿠폰이 결제를 부르는 경우가 있어요. 쿠폰을 먼저 찾지 말고, 살 것이 정해진 뒤에 찾는 순서만 바꿔도 결과가 달라집니다.",
        check: [
          "스티커에는 날짜만 적지 말고 '무엇에 쓰는 쿠폰'인지 한 단어를 같이 적으세요.",
          "기프티콘은 지갑이 아니라 냉장고나 현관처럼 매일 보는 곳에 붙이세요.",
          "소분 용기는 라벨을 붙여 내용물을 적어 두세요. 뭐가 들었는지 모르면 결국 버립니다."
        ],
        calc: { href: "/yearend.html", label: "놓친 공제 항목 찾아보기" }
      },
      match: "101",
      clash: "011"
    },
    "001": {
      emoji: "🎉",
      name: "오늘을 사는 플렉스 아티스트",
      dna: "지금을 즐기는 힘",
      tagline: "아끼는 날과 쓰는 날의 낙차가 큰, 인생을 즐길 줄 아는 사람",
      keywords: ["#플렉스아티스트", "#경험투자", "#기억남기기"],
      c1: "#2c1030",
      c2: "#b3325f",
      base: 78,
      spending:
        "2027년은 경험이 자산이 되는 해예요. 여행, 공연, 맛집에 쓴 돈이 기억과 사람으로 남아 다음 기회를 데려옵니다. 이번 한 해는 그 경험이 기록으로 남을 때 두 배가 됩니다.",
      caution: "기분 좋은 날의 결제는 다음 달에 조용히 청구서로 돌아옵니다.",
      habit: "플렉스 예산을 미리 정해 두고 그 안에서만 쓰세요. 아티스트는 무대가 정해질 때 더 멋집니다.",
      items: [
        { emoji: "🎫", name: "전시·공연 메모 달력", why: "가고 싶은 날을 미리 적어 두면 예매일을 놓치지 않아요. 경험 지출이 계획 안으로 들어옵니다.", where: "무료 (집에 있는 달력에 적기)" },
        { emoji: "📸", name: "포토 카드 앨범", why: "찍어 둔 사진을 손에 남기면 그날 쓴 돈이 기억으로 바뀌어요. 다음 지출의 기준이 됩니다.", where: "다이소 3,000~6,000원대" }
      ],
      rx: {
        title: "즐거운 지출을 예산과 기억 안에 묶어두는 처방",
        line: "아티스트에게 필요한 건 참는 법이 아니라 무대를 정하는 일이에요. 이번 달 즐길 돈이 얼마인지 먼저 정해 두면, 기분 좋은 날의 결제가 다음 달 청구서로 돌아오지 않습니다.",
        check: [
          "달력에는 예매일과 그날 쓸 돈을 같이 적으세요. 날짜만 적으면 결제 금액은 그때 다시 정하게 됩니다.",
          "앨범은 한 달에 한 장만 채우세요. 다 채우지 못한 달이 있으면 그달의 지출을 한 번 돌아보는 신호입니다.",
          "공연과 전시는 같은 달에 두 개를 넘기지 마세요. 겹치면 하나는 취소하고 수수료를 냅니다."
        ],
        calc: { href: "/loan.html", label: "카드 할부로 돌릴 때 이자 확인" }
      },
      match: "111",
      clash: "010"
    },
    "000": {
      emoji: "🚀",
      name: "새것에 먼저 올라타는 탐험가",
      dna: "먼저 움직이는 발",
      tagline: "새로 나온 것부터 써보고 사람들에게 알려주는 초기 사용자",
      keywords: ["#초기사용자", "#먼저써보기", "#새것탐험"],
      c1: "#0d1b2a",
      c2: "#1c6f8a",
      base: 81,
      spending:
        "2027년은 새로 나온 것이 곧 기회가 되는 해예요. 남보다 먼저 써본 경험이 기록이 되고, 그 기록이 부수입으로 이어지기 좋습니다. 다만 초기 제품의 시행착오 비용은 내 몫이라는 걸 기억해 두세요.",
      caution: "출시 첫날 산 물건의 절반은 한 달 뒤 서랍으로 들어갑니다.",
      habit: "새것은 '써보고 알려줄 수 있는 것'만 사세요. 탐험가의 지출은 기록이 남을 때 이득이 됩니다.",
      items: [
        { emoji: "🔌", name: "멀티 충전기", why: "기기가 늘어도 콘센트 하나로 정리돼요. 새것을 사도 책상이 무너지지 않습니다.", where: "온라인 1만~2만 원대" },
        { emoji: "🎒", name: "라벨 수납 파우치", why: "산 것과 안 쓴 것을 같은 자리에 두면 석 달 뒤에 반품할지 남길지 판단이 쉬워요.", where: "다이소 2,000~5,000원대" }
      ],
      rx: {
        title: "먼저 질러 나중에 후회하는 걸 막는 검증 처방",
        line: "탐험가의 지출은 기록이 남을 때 이득이 됩니다. 사고 나서 후기를 쓰는 습관을 먼저 만들면, 같은 돈이 콘텐츠가 되고 다음 선택의 자료가 됩니다.",
        check: [
          "파우치마다 산 날짜를 적은 라벨을 붙이세요. 석 달이 지나도 안 꺼낸 것이 반품과 중고 후보입니다.",
          "충전기는 PD 지원과 와트를 확인하세요. 싼 것을 두 번 사면 결국 비쌉니다.",
          "새것을 사면 그날 후기 한 줄을 적어 두세요. 쓰지 않은 사람의 후기가 가장 쓸모 있습니다."
        ],
        calc: { href: "/margin.html", label: "사서 팔면 남는지 계산" }
      },
      match: "111",
      clash: "101"
    }
  };

  /* ---------- 6문항 ----------
     a: 계산(+) / 즉흥(-)
     b: 지킴(+) / 굴림(-)
     c: 감(+) / 자료(-) */
  var QUESTIONS = [
    {
      q: "갖고 싶은 게 생겼을 때, 나는?",
      options: [
        { t: "3일 기다려도 마음이 그대로면 산다", a: 2, b: 2, c: 2 },
        { t: "리뷰 스무 개 읽고 스펙표를 만든 뒤, 제일 좋은 걸로 산다", a: 2, b: -2, c: -2 },
        { t: "안 끌리면 세일해도 안 산다. 끌리면 그날 산다", a: -2, b: 2, c: 2 }
      ]
    },
    {
      q: "새 물건을 고를 때 결정적인 건?",
      options: [
        { t: "스펙은 확인하되, 결국 디자인이 마음에 들어야 산다", a: 2, b: -2, c: 2 },
        { t: "최저가와 쿠폰을 먼저 보고, 세일이면 바로 산다", a: -2, b: 2, c: -2 },
        { t: "새로 나온 건 일단 써봐야 안다", a: -2, b: -2, c: 2 }
      ]
    },
    {
      q: "통장에 생각보다 돈이 남았다. 나는?",
      options: [
        { t: "일단 그대로 둔다. 안전한 게 제일", a: 2, b: 2, c: -2 },
        { t: "뭐라도 굴려본다. 굴려야 늘지", a: -2, b: -2, c: -2 },
        { t: "갖고 싶던 것 하나 사고, 나머지는 남긴다", a: 2, b: 2, c: 2 }
      ]
    },
    {
      q: "여행 계획을 세울 때, 나는?",
      options: [
        { t: "가고 싶은 곳을 표로 정리하고, 예산은 그때그때 맞춘다", a: 2, b: -2, c: -2 },
        { t: "숙소만 잡고 가서 발길 닿는 대로", a: -2, b: -2, c: 2 },
        { t: "최저가 항공권만 찾아두고, 싸면 그 주에 떠난다", a: -2, b: 2, c: -2 }
      ]
    },
    {
      q: "친구가 '이거 좋다'며 링크를 보냈다",
      options: [
        { t: "일단 저장하고, 필요할 때 가격 비교해서 산다", a: 2, b: 2, c: -2 },
        { t: "바로 결제한다. 친구가 좋다는데", a: -2, b: -2, c: 2 },
        { t: "후기와 가격은 확인하지만, 끌리면 그날 산다", a: 2, b: -2, c: 2 }
      ]
    },
    {
      q: "2027년, 나는 어떤 해가 될 것 같나?",
      options: [
        { t: "차곡차곡 쌓는 해. 무엇에 쓸지는 마음이 정한다", a: 2, b: 2, c: 2 },
        { t: "새것을 빨리 훑고 먼저 시도하는 해", a: -2, b: -2, c: -2 },
        { t: "아껴둔 걸 마음 가는 곳에 쓰는 해", a: -2, b: 2, c: 2 }
      ]
    }
  ];

  /* ---------- 상태 ---------- */
  var state = { m: 0, d: 0, idx: 0, answers: [], result: null, canvas: null };

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 유입 측정: UTM 보존 + GA4 이벤트 ----------
     들어온 주소의 utm 값을 세션에 남겨 두고, 이 페이지에서 일어나는
     모든 이벤트에 같은 값을 붙인다. 내부 계산기로 넘어갈 때도
     utm_campaign을 이어 붙여 어느 유입에서 온 클릭인지 남긴다. */
  var ATTR_KEY = "hp_fortune_attr_v1";
  var ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

  var attr = (function () {
    var out = { utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", landing: "", referrer: "" };
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(ATTR_KEY) || "null"); } catch (e) { saved = null; }

    var incoming = {};
    try {
      var q = new URLSearchParams(window.location.search);
      ATTR_KEYS.forEach(function (k) {
        var v = q.get(k);
        if (v) incoming[k] = String(v).slice(0, 80);
      });
    } catch (e) {}

    var refHost = "";
    try {
      if (document.referrer) refHost = new URL(document.referrer).hostname;
    } catch (e) {}

    if (Object.keys(incoming).length) {
      out = {
        utm_source: incoming.utm_source || (saved && saved.utm_source) || "",
        utm_medium: incoming.utm_medium || (saved && saved.utm_medium) || "",
        utm_campaign: incoming.utm_campaign || (saved && saved.utm_campaign) || "",
        utm_content: incoming.utm_content || (saved && saved.utm_content) || "",
        landing: (saved && saved.landing) || window.location.pathname,
        referrer: refHost || (saved && saved.referrer) || ""
      };
      try { sessionStorage.setItem(ATTR_KEY, JSON.stringify(out)); } catch (e) {}
    } else if (saved) {
      out = saved;
    } else {
      out.landing = window.location.pathname;
      out.referrer = refHost;
      try { sessionStorage.setItem(ATTR_KEY, JSON.stringify(out)); } catch (e) {}
    }
    return out;
  })();

  function attrParams() {
    var p = {};
    if (attr.utm_source) p.utm_source = attr.utm_source;
    if (attr.utm_medium) p.utm_medium = attr.utm_medium;
    if (attr.utm_campaign) p.utm_campaign = attr.utm_campaign;
    if (attr.utm_content) p.utm_content = attr.utm_content;
    if (attr.landing) p.landing_page = attr.landing;
    if (attr.referrer) p.referrer_host = attr.referrer;
    return p;
  }

  function track(name, params) {
    var p = attrParams();
    if (params) {
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k)) p[k] = params[k];
      }
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", name, p);
    }
  }

  function withCampaign(url) {
    if (!url || !attr.utm_campaign) return url;
    if (/utm_campaign=/.test(url)) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "utm_campaign=" + encodeURIComponent(attr.utm_campaign);
  }

  /* ---------- 처방템 링크 슬롯 ----------
     2026-12-11 제휴 글 발행과 함께 쿠팡 파트너스 단축링크를 넣는다.
     1) enabled 를 true 로 바꾸고
     2) links 에 유형키별 단축링크를 넣으면
     결과 화면 버튼이 상품 링크로 바뀌고 아래 대가성 고지가 함께 노출된다.
     지금은 링크가 없으므로 버튼을 누르면 처방템 고르는 법이 펼쳐진다. */
  var RX_CONFIG = {
    enabled: false,
    links: {},
    disclosure: "이 페이지의 상품 링크는 쿠팡 파트너스 활동의 일환으로, 구매가 이뤄질 경우 일정액의 수수료를 받습니다. 상품 가격과 배송 조건은 판매처에서 확인해 주세요."
  };

  /* ---------- 생일 선택 ---------- */
  function initBirth() {
    var mSel = $("birthMonth");
    var dSel = $("birthDay");
    var i;
    for (i = 1; i <= 12; i++) {
      var o = document.createElement("option");
      o.value = String(i);
      o.textContent = i + "월";
      mSel.appendChild(o);
    }
    for (i = 1; i <= 31; i++) {
      var o2 = document.createElement("option");
      o2.value = String(i);
      o2.textContent = i + "일";
      dSel.appendChild(o2);
    }
    mSel.addEventListener("change", function () {
      var m = Number(mSel.value);
      var max = m ? new Date(2000, m, 0).getDate() : 31;
      Array.prototype.forEach.call(dSel.options, function (opt, index) {
        if (index === 0) return;
        opt.disabled = Number(opt.value) > max;
      });
      if (Number(dSel.value) > max) dSel.value = "";
    });
  }

  /* ---------- 인트로 ---------- */
  function initIntro() {
    var from = new URLSearchParams(window.location.search).get("from");
    if (from && TYPES[from]) {
      var note = $("fromNote");
      note.textContent = "친구는 '" + TYPES[from].name + "' " + TYPES[from].emoji + " 유형이래요. 10초면 내 결과도 나와요.";
      note.hidden = false;
      track("share_landing", { from_type: from });
    }

    $("startBtn").addEventListener("click", function () {
      var m = Number($("birthMonth").value);
      var d = Number($("birthDay").value);
      if (!m || !d) {
        var hint = $("introHint");
        hint.textContent = "태어난 달과 날을 먼저 골라 주세요.";
        hint.style.color = "#c2431b";
        if (!m) $("birthMonth").focus();
        else $("birthDay").focus();
        return;
      }
      state.m = m;
      state.d = d;
      state.idx = 0;
      state.answers = [];
      /* 태어난 달·날은 결과를 만드는 데만 쓰고, GA4로도 보내지 않는다. */
      track("test_start", { page: "fortune-card" });
      show("quiz");
      renderQuestion();
    });
  }

  function show(name) {
    ["intro", "quiz", "loading", "result"].forEach(function (k) {
      $("screen-" + k).hidden = (k !== name);
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------- 퀴즈 ---------- */
  function renderQuestion() {
    var q = QUESTIONS[state.idx];
    $("qCount").textContent = (state.idx + 1) + " / " + QUESTIONS.length;
    $("qKicker").textContent = "Q" + (state.idx + 1);
    $("qText").textContent = q.q;
    $("qBar").style.width = ((state.idx) / QUESTIONS.length * 100) + "%";

    var box = $("qOptions");
    box.innerHTML = "";
    var letters = ["A", "B", "C", "D"];
    q.options.forEach(function (opt, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "q-opt";
      if (state.answers[state.idx] === i) b.classList.add("is-sel");
      b.innerHTML = '<span class="badge">' + letters[i] + "</span><span>" + opt.t + "</span>";
      b.addEventListener("click", function () { pick(i, b); });
      box.appendChild(b);
    });

    $("qBack").style.visibility = state.idx === 0 ? "hidden" : "visible";
  }

  function pick(index, btn) {
    if (state.locked) return;
    state.locked = true;
    state.answers[state.idx] = index;
    Array.prototype.forEach.call($("qOptions").children, function (el) {
      el.classList.remove("is-sel");
    });
    btn.classList.add("is-sel");
    $("qBar").style.width = ((state.idx + 1) / QUESTIONS.length * 100) + "%";
    track("test_answer", { step: state.idx + 1 });

    window.setTimeout(function () {
      state.locked = false;
      if (state.idx < QUESTIONS.length - 1) {
        state.idx += 1;
        renderQuestion();
      } else {
        finish();
      }
    }, 190);
  }

  function initQuizControls() {
    $("qBack").addEventListener("click", function () {
      if (state.idx > 0) {
        state.idx -= 1;
        renderQuestion();
      }
    });
  }

  /* ---------- 결과 계산 ---------- */
  function birthSeed() {
    return state.m * 7 + state.d * 3;
  }

  function finish() {
    show("loading");
    var q = state.answers.map(function (i, k) { return QUESTIONS[k].options[i]; });
    var a = 0, b = 0, c = 0;
    q.forEach(function (o) { a += o.a; b += o.b; c += o.c; });

    /* 태어난 달·날을 살짝 더한다. 같은 답이어도 사람마다 결과가 갈리고,
       축이 정확히 0으로 겹치는 경우도 이 값이 결정한다. */
    var jitter = function (seed) { return ((seed % 9) - 4) * 0.2; };
    a += jitter(state.m * 13 + state.d * 7);
    b += jitter(state.m * 5 + state.d * 11);
    c += jitter(state.m * 3 + state.d * 17);

    var key = (a > 0 ? "1" : "0") + (b > 0 ? "1" : "0") + (c > 0 ? "1" : "0");
    var type = TYPES[key];
    var typeIndex = Number(key, 2);
    var score = type.base + (birthSeed() + typeIndex * 3) % 9;

    var months = [(state.m + 1) % 12 + 1, (state.m + 4) % 12 + 1, (state.m + 8) % 12 + 1];
    var luckyNum = (state.m * 3 + state.d * 7 + typeIndex * 5) % 9 + 1;
    var color = COLORS[(state.m + state.d + typeIndex) % COLORS.length];
    var day = DAY_KO[(state.m * 2 + state.d + typeIndex) % 7];

    state.result = {
      key: key,
      type: type,
      score: score,
      months: months,
      luckyNum: luckyNum,
      color: color,
      day: day,
      birthLabel: state.m + "월 " + state.d + "일생"
    };

    window.setTimeout(function () {
      show("result");
      renderResult();
    }, 1150);
  }

  function renderResult() {
    var r = state.result;
    var t = r.type;
    var hero = $("resultHero");
    hero.style.background = "linear-gradient(140deg, " + t.c1 + " 0%, " + t.c2 + " 100%)";

    $("rhEmoji").textContent = t.emoji;
    $("rhMeta").textContent = r.birthLabel + " · 2027년 소비운";
    $("rhName").textContent = t.name;
    $("rhDna").textContent = "숨은 부자 DNA · " + t.dna;
    $("rhTag").textContent = t.tagline;
    $("rhScore").textContent = String(r.score);
    $("rhBar").style.width = "0%";
    window.setTimeout(function () { $("rhBar").style.width = r.score + "%"; }, 60);

    $("rSpending").textContent = t.spending;
    $("rCaution").textContent = "조심할 것 · " + t.caution;
    $("rHabit").textContent = t.habit;

    var chips = $("rMonths");
    chips.innerHTML = "";
    r.months.forEach(function (m) {
      var s = document.createElement("span");
      s.textContent = MONTHS_KO[m - 1];
      chips.appendChild(s);
    });

    var items = $("rItems");
    items.innerHTML = "";
    t.items.forEach(function (it) {
      var d = document.createElement("div");
      d.className = "item-card";
      d.innerHTML = '<span class="i-emoji" aria-hidden="true">' + it.emoji + "</span>" +
        '<span class="i-name">' + it.name + "</span>" +
        '<p class="i-why">' + it.why + "</p>" +
        (it.where ? '<p class="i-where">' + it.where + "</p>" : "");
      items.appendChild(d);
    });

    /* 유형별 처방전 */
    $("rxMeta").textContent = "2027 소비운 처방전 | " + t.name;
    $("rxTitle").textContent = t.rx.title;
    $("rxLine").textContent = t.rx.line;

    var checkList = $("rxCheckList");
    checkList.innerHTML = "";
    t.rx.check.forEach(function (c) {
      var li = document.createElement("li");
      li.textContent = c;
      checkList.appendChild(li);
    });

    var rxCalc = $("rxCalc");
    rxCalc.setAttribute("href", withCampaign(t.rx.calc.href + "?utm_source=fortune&utm_medium=rx&utm_content=" + r.key));
    rxCalc.innerHTML = t.rx.calc.label + ' <span aria-hidden="true">→</span>';

    var cta = $("rxCta");
    var rxLink = RX_CONFIG.enabled && RX_CONFIG.links[r.key] ? RX_CONFIG.links[r.key] : "";
    if (rxLink) {
      cta.setAttribute("data-href", rxLink);
    } else {
      cta.removeAttribute("data-href");
    }
    cta.textContent = "내 유형 맞춤 처방템 확인 →";
    cta.setAttribute("aria-expanded", "false");
    $("rxCheck").hidden = true;

    var disc = $("rxDisclosure");
    if (RX_CONFIG.enabled) {
      disc.textContent = RX_CONFIG.disclosure;
      disc.hidden = false;
    } else {
      disc.textContent = "";
      disc.hidden = true;
    }

    var lucky = $("rLucky");
    lucky.innerHTML = "";
    var lk = [
      { k: "행운 숫자", v: String(r.luckyNum) },
      { k: "행운 색", v: r.color.name, dot: r.color.hex },
      { k: "행운 요일", v: r.day }
    ];
    lk.forEach(function (o) {
      var s = document.createElement("span");
      s.className = "lk";
      s.innerHTML = "<i>" + o.k + "</i>" + (o.dot ? '<span class="dot" style="background:' + o.dot + '"></span>' : "") + o.v;
      lucky.appendChild(s);
    });

    $("rMatch").textContent = TYPES[t.match].emoji + " " + TYPES[t.match].name;
    $("rClash").textContent = TYPES[t.clash].emoji + " " + TYPES[t.clash].name;

    document.title = "나는 '" + t.name + "' " + t.emoji + " | 2027 소비운 테스트";
    track("test_complete", {
      result_type: r.key,
      result_name: t.name,
      score: r.score
    });
    state.canvas = null;
  }

  /* ---------- 공유 텍스트·링크 ---------- */
  function shareUrl() {
    return SITE + "?from=" + state.result.key;
  }
  function shareText() {
    var t = state.result.type;
    return "2027 내 소비운은 '" + t.name + "' " + t.emoji + "\n숨은 부자 DNA는 '" + t.dna + "'래요.\n너는 어떤 유형일까? 10초면 나와 👇";
  }

  function copyText(text, btn, original) {
    var done = function () {
      if (!btn) return;
      btn.textContent = "복사했어요 ✓";
      window.setTimeout(function () { btn.textContent = original; }, 1700);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }

  /* ---------- 결과 카드 캔버스 ---------- */
  var FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  var EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", ' + FONT;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxW) {
    var words = String(text).split(" ");
    var lines = [];
    var line = "";
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function buildCard() {
    var r = state.result;
    var t = r.type;
    var W = 1080, H = 1350;
    var cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    var ctx = cv.getContext("2d");

    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, t.c1);
    g.addColorStop(1, t.c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = 0.1;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(W - 40, 90, 260, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(50, H - 40, 220, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    var pad = 80;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    /* 상단 */
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.font = "600 30px " + FONT;
    ctx.fillText("2027 소비운 테스트", pad, 118);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.fillText("10초 진단", W - pad, 118);
    ctx.textAlign = "left";

    /* 이모지 */
    ctx.font = "104px " + EMOJI_FONT;
    ctx.fillText(t.emoji, pad - 6, 268);

    /* 생일 */
    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.font = "600 34px " + FONT;
    ctx.fillText(r.birthLabel + " · 2027", pad, 330);

    /* 유형명 */
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 74px " + FONT;
    var nameLines = wrapLines(ctx, t.name, W - pad * 2);
    var y = 430;
    nameLines.forEach(function (line) {
      ctx.fillText(line, pad, y);
      y += 88;
    });

    /* DNA 배지 */
    var dnaText = "숨은 부자 DNA · " + t.dna;
    ctx.font = "700 32px " + FONT;
    var dw = ctx.measureText(dnaText).width + 52;
    ctx.fillStyle = "rgba(255,255,255,.18)";
    roundRect(ctx, pad, y - 8, dw, 62, 31);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(dnaText, pad + 26, y + 36);
    y += 96;

    /* 태그라인 */
    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.font = "500 34px " + FONT;
    var tagLines = wrapLines(ctx, t.tagline, W - pad * 2).slice(0, 2);
    tagLines.forEach(function (line) {
      ctx.fillText(line, pad, y);
      y += 50;
    });

    /* 키워드 칩 */
    if (y > H - 620) y = H - 620;
    y += 30;
    ctx.font = "700 30px " + FONT;
    var cx = pad;
    t.keywords.forEach(function (tag) {
      var tw = ctx.measureText(tag).width + 40;
      ctx.fillStyle = "rgba(255,255,255,.16)";
      roundRect(ctx, cx, y - 38, tw, 58, 29);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.94)";
      ctx.fillText(tag, cx + 20, y);
      cx += tw + 12;
    });

    /* 돈이 모이는 달 */
    y += 82;
    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.font = "600 30px " + FONT;
    var monthText = r.months.map(function (m) { return m + "월"; }).join(" · ");
    ctx.fillText("2027년 돈이 모이는 달 · " + monthText, pad, y);

    /* 지수 패널 */
    var panelY = H - 470;
    ctx.fillStyle = "rgba(255,255,255,.14)";
    roundRect(ctx, pad, panelY, W - pad * 2, 190, 34);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.font = "700 30px " + FONT;
    ctx.fillText("2027 소비운 지수", pad + 36, panelY + 62);

    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 74px " + FONT;
    ctx.fillText(String(r.score), W - pad - 96, panelY + 78);
    ctx.font = "700 32px " + FONT;
    ctx.fillText("점", W - pad - 36, panelY + 78);
    ctx.textAlign = "left";

    var barX = pad + 36;
    var barW = W - pad * 2 - 72;
    ctx.fillStyle = "rgba(255,255,255,.24)";
    roundRect(ctx, barX, panelY + 108, barW, 16, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, barX, panelY + 108, barW * (r.score / 100), 16, 8);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.font = "600 30px " + FONT;
    ctx.fillText("행운 " + r.luckyNum + " · " + r.color.name + " · " + r.day, barX, panelY + 168);

    /* 행운 꿀템 */
    var itemY = H - 240;
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.font = "700 28px " + FONT;
    ctx.fillText("내 유형 처방템", pad, itemY);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 34px " + FONT;
    var itemsText = t.items[0].emoji + " " + t.items[0].name + "   " + t.items[1].emoji + " " + t.items[1].name;
    ctx.fillText(itemsText, pad, itemY + 52);

    /* 푸터 */
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "600 28px " + FONT;
    ctx.fillText("hanpicklab.github.io/fortune-card.html", pad, H - 66);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,.6)";
    ctx.fillText("무료 · 회원가입 없이", W - pad, H - 66);
    ctx.textAlign = "left";

    return cv;
  }

  function fileName() {
    var t = state.result.type;
    return "2027-소비운-" + t.name.replace(/\s+/g, "-") + ".png";
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function saveCard() {
    if (!state.result) return;
    if (!state.canvas) state.canvas = buildCard();
    track("result_share", {
      method: "save_png",
      result_type: state.result.key,
      platform: isIOS() ? "ios" : "other"
    });

    if (isIOS()) {
      var url = state.canvas.toDataURL("image/png");
      $("cardPreview").src = url;
      $("cardModalHint").innerHTML = "이미지를 1~2초 길게 눌러 <strong>'사진에 추가'</strong>를 선택하면 저장됩니다.";
      $("cardModal").hidden = false;
      return;
    }

    if (!state.canvas.toBlob) {
      downloadUrl(state.canvas.toDataURL("image/png"), fileName());
      return;
    }
    state.canvas.toBlob(function (blob) {
      var url = URL.createObjectURL(blob);
      downloadUrl(url, fileName());
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
    }, "image/png");
  }

  function downloadUrl(url, name) {
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function shareCard() {
    if (!state.result) return;
    var text = shareText();
    var url = shareUrl();

    if (!state.canvas) state.canvas = buildCard();

    var doShare = function (files) {
      if (navigator.share && (!files || (navigator.canShare && navigator.canShare({ files: files })))) {
        var data = { title: "2027 소비운 테스트", text: text, url: url };
        if (files) data.files = files;
        navigator.share(data).then(function () {
          track("result_share", { method: files ? "native_file" : "native_link", result_type: state.result.key });
        }).catch(function () {});
        return true;
      }
      return false;
    };

    if (state.canvas.toBlob) {
      state.canvas.toBlob(function (blob) {
        var file = null;
        try {
          file = new File([blob], fileName(), { type: "image/png" });
        } catch (e) { file = null; }
        if (file && doShare([file])) return;
        if (doShare(null)) return;
        copyText(text + "\n" + url, $("shareBtn"), "📤 카톡·스토리로 공유");
        track("result_share", { method: "copy_link", result_type: state.result.key });
      }, "image/png");
    } else if (!doShare(null)) {
      copyText(text + "\n" + url, $("shareBtn"), "📤 카톡·스토리로 공유");
    }
  }

  function initResultButtons() {
    $("saveBtn").addEventListener("click", saveCard);
    $("shareBtn").addEventListener("click", shareCard);
    $("copyBtn").addEventListener("click", function () {
      copyText(shareText() + "\n" + shareUrl(), $("copyBtn"), "🔗 링크 복사");
      track("result_share", { method: "copy_link", result_type: state.result ? state.result.key : "" });
    });
    $("cardCloseBtn").addEventListener("click", function () { $("cardModal").hidden = true; });
    $("cardModal").addEventListener("click", function (e) {
      if (e.target === $("cardModal")) $("cardModal").hidden = true;
    });
    $("cardShareBtn").addEventListener("click", function () {
      $("cardModal").hidden = true;
      shareCard();
    });
    $("retakeBtn").addEventListener("click", function () {
      state.idx = 0;
      state.answers = [];
      state.canvas = null;
      show("intro");
      document.title = "2027 소비운 테스트 | 숨은 부자 DNA 10초 진단, 결과 카드 저장";
      track("test_retake", {});
    });

    /* 처방템 버튼: 제휴 링크가 있으면 상품으로, 없으면 고르는 법을 펼친다 */
    $("rxCta").addEventListener("click", function () {
      var key = state.result ? state.result.key : "";
      var href = this.getAttribute("data-href");
      if (href) {
        track("item_click", { slot: "rx_buy", result_type: key });
        window.open(href, "_blank", "noopener");
        return;
      }
      var box = $("rxCheck");
      var open = box.hidden;
      box.hidden = !open;
      this.setAttribute("aria-expanded", open ? "true" : "false");
      this.textContent = open ? "처방템 고르는 법 접기" : "내 유형 맞춤 처방템 확인 →";
      if (open) {
        track("item_click", { slot: "rx_check", result_type: key, item: state.result ? state.result.type.items[0].name : "" });
      }
    });

    $("rxCalc").addEventListener("click", function () {
      track("item_click", { slot: "rx_calc", result_type: state.result ? state.result.key : "" });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".tools-mini a"), function (a) {
      a.setAttribute("href", withCampaign(a.getAttribute("href")));
      a.addEventListener("click", function () {
        track("tool_click", { tool: a.getAttribute("data-tool") });
      });
    });
  }

  /* ---------- 시작 ---------- */
  function init() {
    initBirth();
    initIntro();
    initQuizControls();
    initResultButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
