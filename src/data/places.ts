export type Place = {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  hours: string;
  description: string;
  image: string;
  lat: number;
  lng: number;
};

export const PLACES: Place[] = [
  {
    id: "jeju-01",
    name: "오후의 돌담",
    category: "카페",
    address: "제주시 애월읍 애월해안로 18",
    phone: "064-742-1024",
    hours: "10:00 - 20:00",
    description: "바다를 바라보며 제주산 말차 라테와 당근 케이크를 즐기는 작은 돌담 카페입니다.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop",
    lat: 33.4621,
    lng: 126.3098,
  },
  {
    id: "jeju-02",
    name: "바람의 식탁",
    category: "맛집",
    address: "제주시 구좌읍 해맞이해안로 1210",
    phone: "064-784-2210",
    hours: "11:30 - 21:00",
    description: "제철 해산물과 제주 흑돼지를 담백하게 요리하는 구좌의 가상 오션뷰 레스토랑입니다.",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop",
    lat: 33.528,
    lng: 126.853,
  },
  {
    id: "jeju-03",
    name: "곶자왈 책방",
    category: "문화",
    address: "서귀포시 안덕면 녹차분재로 42",
    phone: "064-792-4812",
    hours: "09:30 - 18:30",
    description: "숲길 끝에서 제주 여행책과 독립출판물을 만날 수 있는 조용한 책방입니다.",
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&auto=format&fit=crop",
    lat: 33.291,
    lng: 126.356,
  },
  {
    id: "jeju-04",
    name: "성산 바다정원",
    category: "카페",
    address: "서귀포시 성산읍 섭지코지로 68",
    phone: "064-782-3091",
    hours: "09:00 - 19:00",
    description: "성산일출봉이 보이는 정원 카페. 제주 감귤 에이드와 아늑한 야외 좌석이 인기입니다.",
    image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=800&auto=format&fit=crop",
    lat: 33.435,
    lng: 126.925,
  },
  {
    id: "jeju-05",
    name: "파도소리 공방",
    category: "체험",
    address: "제주시 한림읍 금능길 7",
    phone: "064-796-5151",
    hours: "10:00 - 18:00",
    description: "제주 현무암과 유리로 나만의 여행 기념품을 만드는 예약제 공방입니다.",
    image: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&auto=format&fit=crop",
    lat: 33.389,
    lng: 126.236,
  },
  {
    id: "jeju-06",
    name: "귤빛 산책로",
    category: "명소",
    address: "서귀포시 남원읍 태위로 203",
    phone: "064-764-7360",
    hours: "08:00 - 18:00",
    description: "귤나무 사이를 천천히 걸으며 계절의 제주를 만나는 가상의 감귤 정원입니다.",
    image: "https://images.unsplash.com/photo-1547514701-42782101795e?w=800&auto=format&fit=crop",
    lat: 33.279,
    lng: 126.714,
  },
];
