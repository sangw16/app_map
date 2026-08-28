import { useEffect, useMemo, useState } from "react";
import { Heart, Bookmark, Search, MapPin, Clock, Phone, X } from "./icons";
import { PLACES, type Place } from "../data/places";
import { supabase } from "../lib/supabase";

const markerPosition = (lat: number, lng: number): React.CSSProperties => ({
  left: `${Math.min(92, Math.max(8, ((lng - 126.18) / 0.82) * 100))}%`,
  top: `${Math.min(88, Math.max(10, ((33.56 - lat) / 0.4) * 100))}%`,
});

export default function MapSearch() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Place | null>(null);

  const [likes, setLikes] = useState<Record<string, number>>({});
  const [scraps, setScraps] = useState<Record<string, boolean>>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  // 좋아요 수 로드
  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      const { data } = await supabase
        .from("place_likes")
        .select("place_id");
      if (!active || !data) return;
      const counts: Record<string, number> = {};
      for (const row of data) {
        counts[row.place_id] = (counts[row.place_id] || 0) + 1;
      }
      setLikes(counts);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PLACES;
    return PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
    );
  }, [query]);

  function selectPlace(place: Place) {
    setSelected(place);

  }

  async function toggleLike(place: Place) {
    const isLiked = liked[place.id];
    if (isLiked) {
      setLiked((prev) => ({ ...prev, [place.id]: false }));
      setLikes((prev) => ({
        ...prev,
        [place.id]: Math.max((prev[place.id] || 1) - 1, 0),
      }));
      if (supabase) {
        await supabase
          .from("place_likes")
          .delete()
          .eq("place_id", place.id)
          .eq("user_session", getSessionId());
      }
    } else {
      setLiked((prev) => ({ ...prev, [place.id]: true }));
      setLikes((prev) => ({
        ...prev,
        [place.id]: (prev[place.id] || 0) + 1,
      }));
      if (supabase) {
        await supabase.from("place_likes").insert({
          place_id: place.id,
          user_session: getSessionId(),
        });
      }
    }
  }

  function toggleScrap(place: Place) {
    setScraps((prev) => ({ ...prev, [place.id]: !prev[place.id] }));
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <MapPin size={22} color="#31924b" />
            <span style={styles.logoText}>제주 지도검색</span>
          </div>
          <nav style={styles.nav} aria-label="주요 메뉴">
            <button style={styles.navActive}>지도검색</button>
            <button style={styles.navItem}>추천 지역</button>
            <button style={styles.navItem}>이용 방법</button>
          </nav>
          <div style={styles.searchWrap}>
            <input
              style={styles.searchInput}
              placeholder="가게 또는 장소를 검색하세요"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button style={styles.searchBtn} aria-label="검색">
              <Search size={18} color="#fff" />
            </button>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        <aside style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>
            검색 결과 <span style={styles.count}>{filtered.length}</span>
          </h2>
          {filtered.length === 0 && (
            <p style={styles.empty}>검색 결과가 없습니다.</p>
          )}
          <ul style={styles.list}>
            {filtered.map((place) => (
              <li
                key={place.id}
                style={{
                  ...styles.card,
                  ...(selected?.id === place.id ? styles.cardActive : {}),
                }}
                onClick={() => selectPlace(place)}
              >
                <img
                  src={place.image}
                  alt={place.name}
                  style={styles.cardImg}
                />
                <div style={styles.cardBody}>
                  <div style={styles.cardHead}>
                    <h3 style={styles.cardTitle}>{place.name}</h3>
                    <span style={styles.cardCat}>{place.category}</span>
                  </div>
                  <p style={styles.cardAddr}>{place.address}</p>
                  <div style={styles.cardMeta}>
                    <span style={styles.likeCount}>
                      <Heart
                        size={14}
                        color={liked[place.id] ? "#e86c67" : "#9aa0a6"}
                        filled={liked[place.id]}
                      />
                      {likes[place.id] || 0}
                    </span>
                    {scraps[place.id] && (
                      <span style={styles.scrapBadge}>스크랩됨</span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <div style={styles.mapWrap}>
          <div style={styles.mapCanvas}>
            <img src="/지도.png" alt="제주도 지도" style={styles.mapImage} />
            <div style={styles.mapShade} />
            {filtered.map((place) => (
              <button
                key={place.id}
                style={{ ...styles.marker, ...markerPosition(place.lat, place.lng) }}
                onClick={() => selectPlace(place)}
                aria-label={`${place.name} 위치 보기`}
              >
                <span style={styles.markerDot}>
                  <MapPin size={25} color="#fff" filled />
                </span>
                <span style={styles.markerLabel}>{place.name}</span>
              </button>
            ))}
            <div style={styles.mapCaption}>
              <span style={styles.liveDot} /> 제주 지도에서 찾기
            </div>
          </div>

          {selected && (
            <div style={styles.detail}>
              <button
                style={styles.detailClose}
                onClick={() => setSelected(null)}
                aria-label="닫기"
              >
                <X size={18} color="#555" />
              </button>
              <img
                src={selected.image}
                alt={selected.name}
                style={styles.detailImg}
              />
              <div style={styles.detailBody}>
                <div style={styles.detailHead}>
                  <h3 style={styles.detailTitle}>{selected.name}</h3>
                  <span style={styles.detailCat}>{selected.category}</span>
                </div>
                <p style={styles.detailDesc}>{selected.description}</p>
                <ul style={styles.detailInfo}>
                  <li style={styles.infoItem}>
                    <MapPin size={15} color="#31924b" />
                    <span>{selected.address}</span>
                  </li>
                  <li style={styles.infoItem}>
                    <Clock size={15} color="#10b981" />
                    <span>{selected.hours}</span>
                  </li>
                  <li style={styles.infoItem}>
                    <Phone size={15} color="#f59e0b" />
                    <span>{selected.phone}</span>
                  </li>
                </ul>
                <div style={styles.actions}>
                  <button
                    style={{
                      ...styles.actionBtn,
                      ...(liked[selected.id] ? styles.actionActive : {}),
                    }}
                    onClick={() => toggleLike(selected)}
                    disabled={loading}
                  >
                    <Heart
                      size={16}
                      color={liked[selected.id] ? "#fff" : "#e86c67"}
                      filled={liked[selected.id]}
                    />
                    <span>좋아요 {likes[selected.id] || 0}</span>
                  </button>
                  <button
                    style={{
                      ...styles.actionBtn,
                      ...(scraps[selected.id] ? styles.scrapActive : {}),
                    }}
                    onClick={() => toggleScrap(selected)}
                  >
                    <Bookmark
                      size={16}
                      color={scraps[selected.id] ? "#fff" : "#31924b"}
                      filled={scraps[selected.id]}
                    />
                    <span>
                      {scraps[selected.id] ? "스크랩됨" : "스크랩"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function getSessionId(): string {
  let id = localStorage.getItem("jeju_session");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("jeju_session", id);
  }
  return id;
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#f8faf8",
  },
  header: {
    background: "#fff",
    color: "#1d2b22",
    padding: "16px 28px",
    boxShadow: "0 2px 12px rgba(37, 75, 48, 0.08)",
    borderBottom: "1px solid #edf1ed",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },
  headerInner: {
    maxWidth: 1320,
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    gap: 32,
    flexWrap: "wrap",
    width: "100%",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#31924b",
  },
  logoText: {
    fontSize: 20,
    fontWeight: 800,
    letterSpacing: "-0.03em",
    color: "#111a14",
  },
  searchWrap: {
    display: "flex",
    flex: 1,
    minWidth: 240,
    maxWidth: 560,
    background: "#f7faf7",
    border: "1px solid #dfe8df",
    borderRadius: 10,
    overflow: "hidden",
    marginLeft: "auto",
  },
  searchInput: {
    flex: 1,
    border: "none",
    outline: "none",
    background: "transparent",
    color: "#1d2b22",
    fontSize: 14,
    padding: "11px 16px",
  },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: 22,
    marginLeft: 12,
  },
  navItem: {
    border: "none",
    background: "transparent",
    color: "#68756c",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
    padding: "8px 0",
  },
  navActive: {
    border: "none",
    borderBottom: "2px solid #31924b",
    background: "transparent",
    color: "#31924b",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 700,
    padding: "8px 0",
  },
  searchBtn: {
    border: "none",
    background: "#31924b",
    borderRadius: 8,
    cursor: "pointer",
    padding: "0 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  main: {
    flex: 1,
    display: "flex",
    gap: 20,
    padding: "24px 28px",
    maxWidth: 1320,
    margin: "0 auto",
    width: "100%",
    boxSizing: "border-box",
  },
  sidebar: {
    width: 360,
    flexShrink: 0,
    background: "#fff",
    borderRadius: 14,
    padding: "18px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
    overflowY: "auto",
    maxHeight: "calc(100vh - 120px)",
  },
  sidebarTitle: {
    margin: "4px 0 12px",
    fontSize: 16,
    fontWeight: 700,
    color: "#0f172a",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  count: {
    background: "#e9f6ec",
    color: "#31924b",
    fontSize: 13,
    fontWeight: 600,
    borderRadius: 999,
    padding: "2px 10px",
  },
  empty: {
    color: "#94a3b8",
    textAlign: "center",
    padding: "40px 0",
    fontSize: 14,
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  card: {
    display: "flex",
    gap: 12,
    padding: 10,
    borderRadius: 12,
    cursor: "pointer",
    border: "1.5px solid transparent",
    transition: "all 0.18s ease",
  },
  cardActive: {
    borderColor: "#7fc995",
    background: "#f4fbf5",
  },
  cardImg: {
    width: 72,
    height: 72,
    borderRadius: 10,
    objectFit: "cover",
    flexShrink: 0,
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  cardHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  cardTitle: {
    margin: 0,
    fontSize: 15,
    fontWeight: 600,
    color: "#0f172a",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  cardCat: {
    fontSize: 11,
    color: "#31924b",
    background: "#e9f6ec",
    padding: "2px 8px",
    borderRadius: 999,
    flexShrink: 0,
    fontWeight: 500,
  },
  cardAddr: {
    margin: "4px 0 6px",
    fontSize: 12,
    color: "#64748b",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  cardMeta: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12,
    color: "#94a3b8",
  },
  likeCount: {
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
  scrapBadge: {
    color: "#31924b",
    fontWeight: 600,
  },
  mapWrap: {
    flex: 1,
    position: "relative",
    borderRadius: 14,
    overflow: "hidden",
    boxShadow: "0 4px 20px rgba(34, 77, 43, 0.08)",
    minHeight: 560,
    background: "#e8f2e8",
  },
  mapCanvas: {
    width: "100%",
    height: "100%",
    minHeight: "calc(100vh - 150px)",
    position: "relative",
    overflow: "hidden",
  },
  mapImage: {
    width: "100%",
    height: "100%",
    minHeight: "calc(100vh - 150px)",
    objectFit: "cover",
    objectPosition: "center",
    display: "block",
  },
  mapShade: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(245,252,245,0.14))",
    pointerEvents: "none",
  },
  marker: {
    position: "absolute",
    transform: "translate(-50%, -100%)",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    zIndex: 3,
    padding: 0,
  },
  markerDot: {
    width: 38,
    height: 38,
    borderRadius: "50% 50% 50% 0",
    transform: "rotate(-45deg)",
    background: "#31924b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 10px rgba(35, 106, 49, 0.35)",
  },
  markerLabel: {
    background: "#fff",
    color: "#1d2b22",
    borderRadius: 5,
    padding: "4px 7px",
    fontSize: 11,
    fontWeight: 700,
    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
    whiteSpace: "nowrap",
  },
  mapCaption: {
    position: "absolute",
    left: 18,
    bottom: 18,
    background: "rgba(255,255,255,0.92)",
    color: "#365440",
    borderRadius: 8,
    padding: "9px 12px",
    fontSize: 12,
    fontWeight: 700,
    boxShadow: "0 3px 12px rgba(0,0,0,0.1)",
    zIndex: 4,
    display: "flex",
    alignItems: "center",
    gap: 7,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: "#31924b",
  },
  detail: {
    position: "absolute",
    right: 16,
    top: 16,
    width: 320,
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
    overflow: "hidden",
    zIndex: 500,
    animation: "slideIn 0.25s ease",
  },
  detailClose: {
    position: "absolute",
    top: 8,
    right: 8,
    border: "none",
    background: "rgba(255,255,255,0.85)",
    borderRadius: "50%",
    width: 32,
    height: 32,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  detailImg: {
    width: "100%",
    height: 180,
    objectFit: "cover",
  },
  detailBody: {
    padding: 16,
  },
  detailHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },
  detailTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: "#0f172a",
  },
  detailCat: {
    fontSize: 12,
    color: "#31924b",
    background: "#e9f6ec",
    padding: "3px 10px",
    borderRadius: 999,
    fontWeight: 500,
    flexShrink: 0,
  },
  detailDesc: {
    margin: "0 0 12px",
    fontSize: 13,
    lineHeight: 1.6,
    color: "#475569",
  },
  detailInfo: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 14px",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  infoItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    color: "#334155",
  },
  actions: {
    display: "flex",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: "10px 0",
    borderRadius: 10,
    border: "1.5px solid #e2e8f0",
    background: "#fff",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
    color: "#475569",
    transition: "all 0.18s ease",
  },
  actionActive: {
    background: "#e86c67",
    borderColor: "#e86c67",
    color: "#fff",
  },
  scrapActive: {
    background: "#31924b",
    borderColor: "#31924b",
    color: "#fff",
  },
};
