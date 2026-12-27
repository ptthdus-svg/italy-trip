// 도시별 추천: 관광지 · 식당 · 카페
// res: must=예약 필수 / rec=예약 권장 / ticket=입장권 예매 / queue=예약 안 받음·줄 서기 / no=예약 없이 가능
// 2026년 12월 기준 일반 정보예요. 영업일·시간은 가기 전에 구글 지도에서 확인하세요.
window.RECS = [
  // ── 로마 ──
  {id:"rm-colosseo",city:"로마",cat:"관광지",name:"Colosseo",ko:"콜로세움",desc:"고대 원형경기장. 포로 로마노·팔라티노와 통합권이고, 시간 지정 표가 빨리 매진돼요.",res:"ticket",ll:[41.8902,12.4922]},
  {id:"rm-foro",city:"로마",cat:"관광지",name:"Foro Romano · Palatino",ko:"포로 로마노·팔라티노 언덕",desc:"콜로세움 표로 같이 들어가요. 팔라티노 언덕 위에서 포로 전체가 내려다보여요.",res:"ticket",ll:[41.8925,12.4853]},
  {id:"rm-vaticano",city:"로마",cat:"관광지",name:"Musei Vaticani",ko:"바티칸 박물관·시스티나 성당",desc:"일요일(마지막 일요일 제외)과 5/1에 휴관해요. 이번 일정에선 4/30(금)이 가장 현실적이에요.",res:"ticket",ll:[41.9065,12.4536]},
  {id:"rm-sanpietro",city:"로마",cat:"관광지",name:"Basilica di San Pietro",ko:"성 베드로 대성당",desc:"입장은 무료지만 보안 검색 줄이 길어요. 쿠폴라(돔) 오르기는 유료예요. 어깨·무릎 가리는 옷.",res:"queue",ll:[41.9022,12.4539]},
  {id:"rm-pantheon",city:"로마",cat:"관광지",name:"Pantheon",ko:"판테온",desc:"2023년부터 유료 입장. 현장 구매도 되지만 주말엔 온라인 예매가 편해요.",res:"rec",ll:[41.8986,12.4769]},
  {id:"rm-trevi",city:"로마",cat:"관광지",name:"Fontana di Trevi",ko:"트레비 분수",desc:"사람이 적은 이른 아침이나 밤이 좋아요. 동전을 뒤로 던지면 로마에 다시 온대요. 분수 바로 앞 구역은 유료예요.",res:"no",ll:[41.9009,12.4833]},
  {id:"rm-navona",city:"로마",cat:"관광지",name:"Piazza Navona",ko:"나보나 광장",desc:"베르니니 4대강 분수가 있는 광장. 판테온과 묶어서 걷기 좋아요.",res:"no",ll:[41.8992,12.4731]},
  {id:"rm-spagna",city:"로마",cat:"관광지",name:"Scalinata di Trinità dei Monti",ko:"스페인 계단",desc:"계단에 앉는 건 금지(벌금)예요. 위쪽 성당 앞에서 보는 전망이 좋아요.",res:"no",ll:[41.906,12.4828]},
  {id:"rm-borghese",city:"로마",cat:"관광지",name:"Galleria Borghese",ko:"보르게세 미술관",desc:"베르니니 조각 컬렉션. 2시간 단위 입장으로 예약 없이는 못 들어가요. 월요일 휴관.",res:"must",ll:[41.9142,12.4921]},
  {id:"rm-trastevere",city:"로마",cat:"관광지",name:"Trastevere",ko:"트라스테베레",desc:"강 건너 골목 동네. 저녁 산책하고 그대로 저녁 먹기 좋아요.",res:"no",ll:[41.8894,12.47]},
  {id:"rm-santangelo",city:"로마",cat:"관광지",name:"Castel Sant'Angelo",ko:"산탄젤로 성",desc:"테베레 강변의 성. 옥상 테라스에서 성 베드로 쪽 노을이 예뻐요.",res:"rec",ll:[41.9031,12.4663]},
  {id:"rm-enzo",city:"로마",cat:"식당",name:"Da Enzo al 29",ko:"다 엔초 알 29",desc:"트라스테베레의 작은 로마 가정식집. 카르보나라·카초에페페·아티초크. 오픈 전부터 줄을 서요.",res:"queue",ll:[41.8885,12.4777]},
  {id:"rm-roscioli",city:"로마",cat:"식당",name:"Roscioli Salumeria con Cucina",ko:"로쇼리 살루메리아",desc:"카르보나라로 유명한 식료품점 겸 식당. 와인 리스트가 좋아요.",res:"must",ll:[41.894,12.474]},
  {id:"rm-armando",city:"로마",cat:"식당",name:"Armando al Pantheon",ko:"아르만도 알 판테온",desc:"판테온 바로 옆 오래된 트라토리아. 자리가 적어서 몇 주 전에 마감되기도 해요.",res:"must",ll:[41.8989,12.476]},
  {id:"rm-felice",city:"로마",cat:"식당",name:"Felice a Testaccio",ko:"펠리체 아 테스타초",desc:"테이블에서 비벼주는 카초에페페로 유명해요.",res:"must",ll:[41.8777,12.4752]},
  {id:"rm-remo",city:"로마",cat:"식당",name:"Pizzeria da Remo",ko:"피체리아 다 레모",desc:"얇고 바삭한 로마식 피자. 저녁에만 열고 예약 없이 줄 서요.",res:"queue",ll:[41.8793,12.4755]},
  {id:"rm-suppli",city:"로마",cat:"식당",name:"I Supplì",ko:"이 수플리",desc:"로마식 주먹밥 튀김 수플리. 서서 먹는 간식집이에요.",res:"no",ll:[41.8868,12.4705]},
  {id:"rm-forno",city:"로마",cat:"식당",name:"Antico Forno Roscioli",ko:"안티코 포르노 로쇼리",desc:"무게로 잘라 파는 피자 알 탈리오. 가볍게 점심.",res:"no",ll:[41.8945,12.4737]},
  {id:"rm-eustachio",city:"로마",cat:"카페",name:"Sant'Eustachio Il Caffè",ko:"산테우스타키오 일 카페",desc:"판테온 근처 에스프레소 명소. 바에 서서 마시는 게 현지식이에요.",res:"no",ll:[41.8981,12.4754]},
  {id:"rm-tazza",city:"로마",cat:"카페",name:"Tazza d'Oro",ko:"타차 도로",desc:"그라니타 디 카페 콘 판나(커피 슬러시+생크림).",res:"no",ll:[41.8995,12.4777]},
  {id:"rm-giolitti",city:"로마",cat:"카페",name:"Giolitti",ko:"졸리티",desc:"1900년부터 이어온 젤라또 가게. 먼저 계산하고 영수증으로 주문해요.",res:"no",ll:[41.901,12.4773]},
  {id:"rm-teatro",city:"로마",cat:"카페",name:"Gelateria del Teatro",ko:"젤라테리아 델 테아트로",desc:"나보나 근처, 제철 재료 젤라또. 세이지·라즈베리 같은 독특한 맛.",res:"no",ll:[41.901,12.4714]},
  {id:"rm-regoli",city:"로마",cat:"카페",name:"Pasticceria Regoli",ko:"파스티체리아 레골리",desc:"생크림 가득한 로마 빵 마리토초. 아침 일찍 가야 있어요.",res:"no",ll:[41.8946,12.5032]},

  // ── 피렌체 ──
  {id:"fi-duomo",city:"피렌체",cat:"관광지",name:"Duomo · Cupola del Brunelleschi",ko:"두오모·브루넬레스키 쿠폴라",desc:"성당 입장은 무료, 쿠폴라 오르기(463계단)는 시간 지정 표로만 들어가요.",res:"ticket",ll:[43.7731,11.256]},
  {id:"fi-uffizi",city:"피렌체",cat:"관광지",name:"Galleria degli Uffizi",ko:"우피치 미술관",desc:"보티첼리 「비너스의 탄생」. 월요일 휴관이라 5/3(월)은 안 돼요. 5/2 오후나 5/4로.",res:"ticket",ll:[43.7678,11.2553]},
  {id:"fi-accademia",city:"피렌체",cat:"관광지",name:"Galleria dell'Accademia",ko:"아카데미아 미술관",desc:"미켈란젤로 「다비드」. 역시 월요일 휴관이에요. 관람은 1시간이면 충분해요.",res:"ticket",ll:[43.7768,11.2588]},
  {id:"fi-vecchio",city:"피렌체",cat:"관광지",name:"Ponte Vecchio",ko:"베키오 다리",desc:"보석상이 늘어선 다리. 해 질 녘 강변 산책.",res:"no",ll:[43.768,11.2531]},
  {id:"fi-michelangelo",city:"피렌체",cat:"관광지",name:"Piazzale Michelangelo",ko:"미켈란젤로 광장",desc:"피렌체 전경 노을 명소. 걸어서 올라가거나 버스로.",res:"no",ll:[43.7629,11.265]},
  {id:"fi-pitti",city:"피렌체",cat:"관광지",name:"Palazzo Pitti · Giardino di Boboli",ko:"피티 궁전·보볼리 정원",desc:"메디치 가문 궁전과 정원. 강 건너 산책 코스로 좋아요.",res:"rec",ll:[43.7651,11.25]},
  {id:"fi-mercato",city:"피렌체",cat:"관광지",name:"Mercato Centrale",ko:"중앙시장",desc:"1층은 식료품, 2층은 푸드코트. 곱창 버거 람프레도토도 여기서.",res:"no",ll:[43.7764,11.2534]},
  {id:"fi-vecchisapori",city:"피렌체",cat:"식당",name:"Osteria Vini e Vecchi Sapori",ko:"오스테리아 비니 에 베키 사포리",desc:"시뇨리아 광장 근처 골목의 작은 토스카나 식당. 자리가 적어요.",res:"must",ll:[43.77,11.256]},
  {id:"fi-sostanza",city:"피렌체",cat:"식당",name:"Trattoria Sostanza",ko:"트라토리아 소스탄자",desc:"버터 치킨과 비스테카(티본 스테이크). 오래된 노포라 예약이 빨리 차요.",res:"must",ll:[43.7728,11.2465]},
  {id:"fi-bucamario",city:"피렌체",cat:"식당",name:"Buca Mario",ko:"부카 마리오",desc:"지하 동굴 같은 식당의 비스테카 알라 피오렌티나.",res:"rec",ll:[43.7725,11.2491]},
  {id:"fi-mario",city:"피렌체",cat:"식당",name:"Trattoria Mario",ko:"트라토리아 마리오",desc:"중앙시장 옆 점심 위주의 합석 식당. 예약 없이 줄 서요.",res:"queue",ll:[43.7763,11.254]},
  {id:"fi-zaza",city:"피렌체",cat:"식당",name:"Trattoria Zà Zà",ko:"트라토리아 자자",desc:"중앙시장 광장의 인기 트라토리아. 저녁은 예약하는 게 편해요.",res:"rec",ll:[43.7762,11.2539]},
  {id:"fi-vinaio",city:"피렌체",cat:"식당",name:"All'Antico Vinaio",ko:"알란티코 비나이오",desc:"두툼한 스키아차타 샌드위치. 줄이 길지만 빨리 줄어요.",res:"queue",ll:[43.7684,11.2571]},
  {id:"fi-neri",city:"피렌체",cat:"카페",name:"Gelateria dei Neri",ko:"젤라테리아 데이 네리",desc:"산타크로체 근처, 현지인도 많이 가는 젤라또.",res:"no",ll:[43.7681,11.259]},
  {id:"fi-vivoli",city:"피렌체",cat:"카페",name:"Vivoli",ko:"비볼리",desc:"피렌체에서 오래된 젤라또 가게 중 하나. 컵으로만 팔아요.",res:"no",ll:[43.7697,11.2597]},
  {id:"fi-ditta",city:"피렌체",cat:"카페",name:"Ditta Artigianale",ko:"디타 아르티자날레",desc:"스페셜티 커피 로스터리. 라테·필터 커피가 그리울 때.",res:"no",ll:[43.7683,11.2581]},
  {id:"fi-gilli",city:"피렌체",cat:"카페",name:"Caffè Gilli",ko:"카페 질리",desc:"레푸블리카 광장의 1733년 역사 카페. 바에 서서 마시면 저렴해요.",res:"no",ll:[43.7713,11.2541]},

  // ── 소도시 (5/4, 피렌체에서 당일치기) ──
  {id:"to-siena",city:"소도시",cat:"관광지",name:"Siena · Piazza del Campo",ko:"시에나",desc:"조개 모양 캄포 광장과 두오모. 피렌체에서 버스·기차로 1시간 반 안팎.",res:"no",ll:[43.3184,11.3316]},
  {id:"to-sangimignano",city:"소도시",cat:"관광지",name:"San Gimignano",ko:"산지미냐노",desc:"중세 탑이 늘어선 언덕 마을. 기차+버스(포지본시 환승).",res:"no",ll:[43.4677,11.0434]},
  {id:"to-pisa",city:"소도시",cat:"관광지",name:"Pisa · Torre pendente",ko:"피사의 사탑",desc:"피렌체에서 기차로 1시간 안팎. 사탑 오르기는 시간 지정 예매예요.",res:"ticket",ll:[43.723,10.3966]},
  {id:"to-lucca",city:"소도시",cat:"관광지",name:"Lucca",ko:"루카",desc:"성벽 위를 자전거로 한 바퀴 도는 조용한 도시. 피사와 묶기 좋아요.",res:"no",ll:[43.843,10.505]},
  {id:"to-dondoli",city:"소도시",cat:"카페",name:"Gelateria Dondoli",ko:"젤라테리아 돈돌리",desc:"산지미냐노 광장의 수상 경력 젤라또.",res:"no",ll:[43.4676,11.0431]},

  // ── 나폴리 (5/5 점심, 5/7 기차 전) ──
  {id:"na-pompei",city:"나폴리",cat:"관광지",name:"Pompei · Scavi",ko:"폼페이 유적",desc:"나폴리→소렌토 렌터카 길 중간. 입장 인원 제한이 있어 온라인 예매가 안전해요. 최소 2~3시간.",res:"ticket",ll:[40.749,14.4848]},
  {id:"na-spaccanapoli",city:"나폴리",cat:"관광지",name:"Spaccanapoli",ko:"스파카나폴리",desc:"구시가지를 가로지르는 골목. 피자 거리 트리부날리와 이어져요.",res:"no",ll:[40.8484,14.256]},
  {id:"na-michele",city:"나폴리",cat:"식당",name:"L'Antica Pizzeria da Michele",ko:"다 미켈레",desc:"마르게리타와 마리나라로 유명한 피자 노포. 번호표 받고 기다려요.",res:"queue",ll:[40.8497,14.2633]},
  {id:"na-sorbillo",city:"나폴리",cat:"식당",name:"Gino e Toto Sorbillo",ko:"지노 에 토토 소르빌로",desc:"트리부날리 거리의 대표 피체리아. 줄이 길어요.",res:"queue",ll:[40.8507,14.2557]},
  {id:"na-starita",city:"나폴리",cat:"식당",name:"Pizzeria Starita",ko:"스타리타",desc:"튀긴 피자 몬타나라가 유명해요. 관광객이 조금 덜해요.",res:"queue",ll:[40.8563,14.2473]},
  {id:"na-attanasio",city:"나폴리",cat:"카페",name:"Sfogliatelle Attanasio",ko:"스폴리아텔레 아타나시오",desc:"나폴리 중앙역 바로 옆 조개 모양 페이스트리. 5/7 기차 타기 전에 딱이에요.",res:"no",ll:[40.853,14.2705]},
  {id:"na-gambrinus",city:"나폴리",cat:"카페",name:"Gran Caffè Gambrinus",ko:"그란 카페 감브리누스",desc:"플레비시토 광장의 1860년 카페. 에스프레소와 바바.",res:"no",ll:[40.8366,14.2488]},

  // ── 소렌토 ──
  {id:"so-marina",city:"소렌토",cat:"관광지",name:"Marina Grande",ko:"마리나 그란데",desc:"소렌토 절벽 아래 작은 어촌 항구. 해 질 녘 산책과 해산물 저녁.",res:"no",ll:[40.6296,14.3688]},
  {id:"so-tasso",city:"소렌토",cat:"관광지",name:"Piazza Tasso · Via San Cesareo",ko:"타소 광장·산 체사레오 거리",desc:"소렌토 중심 광장과 레몬 기념품 골목.",res:"no",ll:[40.6263,14.3758]},
  {id:"so-villa",city:"소렌토",cat:"관광지",name:"Villa Comunale",ko:"비야 코무날레",desc:"절벽 위 공원. 나폴리만과 베수비오 화산 전망.",res:"no",ll:[40.6283,14.3766]},
  {id:"so-giovanna",city:"소렌토",cat:"관광지",name:"Bagni della Regina Giovanna",ko:"레지나 조반나 해수욕장",desc:"바위 사이 천연 수영장. 오솔길로 걸어 내려가요. 편한 신발.",res:"no",ll:[40.6338,14.3517]},
  {id:"so-emilia",city:"소렌토",cat:"식당",name:"Ristorante Da Emilia",ko:"다 에밀리아",desc:"마리나 그란데 바닷가 가족 식당. 저녁은 예약하는 게 좋아요.",res:"rec",ll:[40.6295,14.369]},
  {id:"so-azzurra",city:"소렌토",cat:"식당",name:"Taverna Azzurra",ko:"타베르나 아추라",desc:"마리나 그란데 해산물 식당. 생선 요리와 링귀네.",res:"rec",ll:[40.6293,14.3685]},
  {id:"so-antica",city:"소렌토",cat:"식당",name:"L'Antica Trattoria",ko:"란티카 트라토리아",desc:"정원 테라스가 있는 소렌토 전통 식당.",res:"rec",ll:[40.6261,14.3768]},
  {id:"so-david",city:"소렌토",cat:"카페",name:"Gelateria David",ko:"젤라테리아 다비드",desc:"레몬·피스타치오 젤라또가 유명해요.",res:"no",ll:[40.6268,14.3787]},
  {id:"so-primavera",city:"소렌토",cat:"카페",name:"Pasticceria Primavera",ko:"파스티체리아 프리마베라",desc:"레몬 디저트 델리치아 알 리모네.",res:"no",ll:[40.626,14.379]},

  // ── 포지타노 · 아말피 (5/6, 렌터카) ──
  {id:"po-spiaggia",city:"포지타노",cat:"관광지",name:"Spiaggia Grande",ko:"스피아자 그란데",desc:"알록달록 집들이 내려다보는 메인 해변. 포지타노는 주차가 어렵고 비싸요. 아침 일찍 가세요.",res:"no",ll:[40.6278,14.4862]},
  {id:"po-dei",city:"포지타노",cat:"관광지",name:"Sentiero degli Dei",ko:"신들의 길",desc:"아말피 해안 절벽 트레킹(보메라노→노첼레, 약 3시간). 운동화 필수.",res:"no",ll:[40.6293,14.537]},
  {id:"po-amalfi",city:"포지타노",cat:"관광지",name:"Duomo di Amalfi",ko:"아말피 두오모",desc:"아말피 마을 중심의 화려한 성당. 해안도로로 포지타노에서 40분 안팎.",res:"no",ll:[40.6343,14.6027]},
  {id:"po-ravello",city:"포지타노",cat:"관광지",name:"Ravello · Villa Rufolo",ko:"라벨로·빌라 루폴로",desc:"아말피 위쪽 언덕 마을의 정원. 바다 전망이 압도적이에요. 표는 현장에서 사요.",res:"no",ll:[40.649,14.6118]},
  {id:"po-vincenzo",city:"포지타노",cat:"식당",name:"Da Vincenzo",ko:"다 빈첸초",desc:"포지타노 가족 식당. 예약 없이는 자리가 거의 없어요.",res:"must",ll:[40.6305,14.484]},
  {id:"po-chezblack",city:"포지타노",cat:"식당",name:"Chez Black",ko:"셰 블랙",desc:"해변 바로 앞 해산물 식당. 점심에 바다 보며.",res:"rec",ll:[40.6277,14.4857]},
  {id:"po-sponda",city:"포지타노",cat:"식당",name:"La Sponda (Le Sirenuse)",ko:"라 스폰다",desc:"촛불 수백 개로 밝히는 호텔 파인다이닝. 특별한 저녁 한 번.",res:"must",ll:[40.629,14.487]},
  {id:"po-zagara",city:"포지타노",cat:"카페",name:"La Zagara",ko:"라 차가라",desc:"레몬 나무 아래 테라스 페이스트리 카페.",res:"no",ll:[40.629,14.4855]},
  {id:"po-pansa",city:"포지타노",cat:"카페",name:"Pasticceria Pansa",ko:"파스티체리아 판사 (아말피)",desc:"아말피 두오모 광장의 1830년 페이스트리 가게. 레몬 디저트.",res:"no",ll:[40.6341,14.6025]}
];
