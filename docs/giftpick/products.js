/* ============================================================
   상품 데이터 — 팀원이 가장 많이 고치는 파일
   - 모두 "예시 상품"입니다. 실제 판매 상품·가격이 아니에요.
   - 상품을 더하려면 PRODUCTS 안에 한 줄(객체)을 복사해서 고치세요.
   - id 는 겹치지 않는 숫자, cat 은 CATS 의 name 과 똑같이.
   - 사진은 img/ 폴더, 출처는 img/SOURCES.md 에 같이 적기.
   ============================================================ */
window.GP_DATA = {
  CATS: [
    { name: "생일",   hint: "축하하는 날",      img: "img/b-cake.jpg",  words: ["생일", "birthday"] },
    { name: "집들이", hint: "새 집에 가는 날",  img: "img/h-plant.jpg", words: ["집들이", "이사", "신혼", "새 집", "입주", "자취"] },
    { name: "감사",   hint: "고마운 사람에게",  img: "img/t-cookie.jpg", words: ["감사", "고마", "선생", "스승", "은사", "부모", "어버이", "선배", "상사", "이웃"] },
    { name: "기념일", hint: "둘만의 날",        img: "img/a-rose.jpg",  words: ["기념", "연인", "커플", "여자친구", "남자친구", "여친", "남친", "100일", "결혼", "프로포즈", "부부", "애인"] },
    { name: "응원",   hint: "힘이 필요한 사람에게", img: "img/c-juice.jpg", words: ["응원", "시험", "수능", "면접", "취업", "위로", "힘내", "합격", "수험", "지친"] }
  ],

  // 항목: id, cat(카테고리), name(이름), price(원), img(사진), when(어떤 상황에 좋은지), who(받는 사람)
  // pos: 사진이 잘릴 때 보이는 위치 (선택, 예: "50% 30%")
  PRODUCTS: [
    // ---- 생일 ----
    { id: 1,  cat: "생일", name: "케이크 & 캔들 세트", price: 18000, img: "img/b-cake.jpg", pos: "50% 40%",
      when: "케이크는 준비했는데 분위기를 한 번 더 살리고 싶을 때", who: "파티를 좋아하는 친구, 가족" },
    { id: 2,  cat: "생일", name: "들꽃 느낌 꽃다발", price: 35000, img: "img/b-bouquet.jpg",
      when: "생일 당일 바로 건네며 축하하고 싶을 때", who: "꽃 선물을 받으면 기뻐하는 가족·연인" },
    { id: 3,  cat: "생일", name: "미니 향 오일 3종", price: 42000, img: "img/b-perfume.jpg",
      when: "취향을 정확히 몰라서 여러 향을 맛보게 해 주고 싶을 때", who: "향에 관심 있는 친구" },
    { id: 4,  cat: "생일", name: "마카롱 6구 상자", price: 24000, img: "img/b-macaron.jpg",
      when: "작은 선물에 곁들일 달콤한 간식이 필요할 때", who: "단 걸 좋아하는 동료·후배" },
    { id: 5,  cat: "생일", name: "무드 조명", price: 27000, img: "img/b-lamp.svg",
      when: "방 분위기를 바꾸는 걸 좋아하는 사람에게", who: "자취하는 친구, 동생" },
    { id: 6,  cat: "생일", name: "보온 텀블러", price: 22000, img: "img/b-tumbler.svg",
      when: "매일 들고 다닐 물건을 선물하고 싶을 때", who: "출근·통학하는 사람" },
    { id: 7,  cat: "생일", name: "니트 비니", price: 29000, img: "img/b-beanie.jpg",
      when: "겨울 생일에 실용적인 걸 주고 싶을 때", who: "추위를 많이 타는 친구·연인" },
    { id: 8,  cat: "생일", name: "무선 헤드폰", price: 69000, img: "img/b-headphone.jpg",
      when: "큰맘 먹고 오래 쓸 선물을 하고 싶을 때", who: "음악을 즐겨 듣는 가족·친구" },

    // ---- 집들이 ----
    { id: 9,  cat: "집들이", name: "소이 향초", price: 19000, img: "img/h-candle.jpg",
      when: "새 집에 가볍게 들고 가기 좋은 선물이 필요할 때", who: "이사한 친구, 신혼부부" },
    { id: 10, cat: "집들이", name: "리드 디퓨저", price: 25000, img: "img/h-diffuser.svg",
      when: "현관이나 거실에 두고 오래 쓸 선물을 찾을 때", who: "향을 좋아하는 집주인" },
    { id: 11, cat: "집들이", name: "페어 머그컵", price: 16000, img: "img/h-mug.jpg",
      when: "둘이 함께 사는 집에 어울리는 선물을 찾을 때", who: "신혼·동거 커플, 룸메이트" },
    { id: 12, cat: "집들이", name: "작은 화분", price: 24000, img: "img/h-plant.jpg",
      when: "오래 두고 볼 수 있는 선물을 원할 때", who: "초록 식물을 좋아하는 사람" },
    { id: 13, cat: "집들이", name: "공기정화 식물 (접란)", price: 15000, img: "img/h-spider.jpg",
      when: "관리가 쉬운 식물을 선물하고 싶을 때", who: "식물을 처음 키워 보는 사람" },
    { id: 14, cat: "집들이", name: "패턴 쿠션 커버", price: 21000, img: "img/h-cushion.jpg",
      when: "소파나 침대에 작은 포인트를 주고 싶을 때", who: "집 꾸미기에 관심 있는 사람" },
    { id: 15, cat: "집들이", name: "원목 서빙 보드", price: 26000, img: "img/h-board.jpg",
      when: "홈파티나 식탁 위에서 두루 쓸 선물을 찾을 때", who: "요리·홈카페를 즐기는 집" },
    { id: 16, cat: "집들이", name: "호텔식 수건 세트", price: 29000, img: "img/h-towel.svg",
      when: "실용적인 선물이 필요할 때", who: "새 살림을 시작하는 집" },

    // ---- 감사 ----
    { id: 17, cat: "감사", name: "핸드크림 세트", price: 15000, img: "img/t-handcream.svg",
      when: "부담 없이 고마운 마음을 전하고 싶을 때", who: "선생님, 직장 선배" },
    { id: 18, cat: "감사", name: "수제 쿠키 틴", price: 17000, img: "img/t-cookie.jpg",
      when: "여럿이 나눠 먹을 수 있는 인사가 필요할 때", who: "함께 일하는 팀, 이웃" },
    { id: 19, cat: "감사", name: "티 세트", price: 32000, img: "img/t-tea.jpg",
      when: "어른께 정성스럽게 드리고 싶을 때", who: "부모님, 은사님" },
    { id: 20, cat: "감사", name: "노트와 펜 세트", price: 12000, img: "img/t-notebook.jpg",
      when: "기록하는 일이 많은 사람에게 도움이 되고 싶을 때", who: "선생님, 멘토" },
    { id: 21, cat: "감사", name: "과일 바구니", price: 48000, img: "img/t-fruit.jpg",
      when: "집에 방문하거나 가족 단위로 드릴 때", who: "부모님, 어르신" },
    { id: 22, cat: "감사", name: "원두 선물 세트", price: 23000, img: "img/t-coffee.jpg",
      when: "커피를 즐기는 사람에게 취향을 담아 전할 때", who: "직장 상사, 멘토" },
    { id: 23, cat: "감사", name: "견과 세트", price: 20000, img: "img/t-nuts.jpg",
      when: "건강을 챙기는 마음을 함께 담고 싶을 때", who: "부모님, 어른" },
    { id: 24, cat: "감사", name: "수제 비누 세트", price: 18000, img: "img/t-soap.jpg",
      when: "무난하지만 정성이 느껴지는 선물을 찾을 때", who: "이웃, 가까운 지인" },

    // ---- 기념일 ----
    { id: 25, cat: "기념일", name: "장미 꽃다발", price: 45000, img: "img/a-rose.jpg",
      when: "100일, 1주년처럼 마음을 크게 표현하고 싶을 때", who: "연인, 부부" },
    { id: 26, cat: "기념일", name: "얇은 체인 목걸이", price: 59000, img: "img/a-necklace.jpg",
      when: "오래 간직할 물건을 선물하고 싶을 때", who: "연인" },
    { id: 27, cat: "기념일", name: "와인 글라스 세트", price: 38000, img: "img/a-wine.jpg",
      when: "기념일 저녁을 집에서 조용히 보낼 때", who: "연인, 부부" },
    { id: 28, cat: "기념일", name: "포토 앨범", price: 28000, img: "img/a-album.jpg",
      when: "함께한 사진을 한곳에 모아 주고 싶을 때", who: "연인, 오래된 친구" },
    { id: 29, cat: "기념일", name: "우드 손목시계", price: 64000, img: "img/a-watch.jpg",
      when: "함께한 시간을 매일 떠올릴 물건을 주고 싶을 때", who: "연인, 가족" },
    { id: 30, cat: "기념일", name: "니트 목도리 세트", price: 33000, img: "img/a-scarf.jpg",
      when: "추운 계절의 기념일에 따뜻한 걸 건네고 싶을 때", who: "연인, 가족" },
    { id: 31, cat: "기념일", name: "디저트 박스", price: 26000, img: "img/a-dessert.jpg",
      when: "케이크 대신 가볍게 나눌 디저트를 찾을 때", who: "연인, 친구" },
    { id: 32, cat: "기념일", name: "손편지 카드 세트", price: 9000, img: "img/a-card.svg",
      when: "선물에 마음 한 줄을 더하고 싶을 때", who: "누구에게나" },

    // ---- 응원 ----
    { id: 33, cat: "응원", name: "주스 선물 세트", price: 21000, img: "img/c-juice.jpg",
      when: "시험이나 면접을 앞두고 가볍게 응원할 때", who: "수험생, 취업 준비생" },
    { id: 34, cat: "응원", name: "핑크 노트", price: 8000, img: "img/c-notebook.jpg",
      when: "공부나 준비를 이어 가는 사람에게 작게 힘을 줄 때", who: "공부·준비 중인 친구" },
    { id: 35, cat: "응원", name: "수면 안대", price: 14000, img: "img/c-mask.jpg",
      when: "잘 쉬고 오라는 마음을 전하고 싶을 때", who: "시험·야근을 앞둔 사람" },
    { id: 36, cat: "응원", name: "포근한 담요", price: 30000, img: "img/c-blanket.jpg",
      when: "지쳐 있는 사람에게 따뜻함을 건네고 싶을 때", who: "힘든 시기를 보내는 가족·친구" },
    { id: 37, cat: "응원", name: "드립백 커피", price: 15000, img: "img/c-drip.jpg",
      when: "늦게까지 깨어 있어야 하는 사람을 응원할 때", who: "밤샘하는 수험생·직장인" },
    { id: 38, cat: "응원", name: "자몽 과일 박스", price: 27000, img: "img/c-grapefruit.jpg",
      when: "상큼하게 기운 내라는 말을 대신하고 싶을 때", who: "입맛 없는 수험생, 가족" },
    { id: 39, cat: "응원", name: "핫팩 세트", price: 9000, img: "img/c-warmer.svg",
      when: "추운 날 시험장이나 야외 일정이 있을 때", who: "수험생, 야외에서 일하는 사람" },
    { id: 40, cat: "응원", name: "보온병", price: 26000, img: "img/c-thermos.svg",
      when: "따뜻한 차를 챙겨 주고 싶을 때", who: "도서관·직장에서 오래 있는 사람" }
  ]
};
