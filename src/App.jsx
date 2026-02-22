import { useState, useEffect } from "react";

const API_KEY = "a9f134cf46af67eab79188f23653863f";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// ─── Тема оформления для каждого типа погоды ───────────────────────────────
const WEATHER_THEMES = {
  Clear: {
    bg: "linear-gradient(135deg, #f7c948 0%, #f9a825 40%, #ff8f00 100%)",
    cardBg: "rgba(255,255,255,0.25)",
    textColor: "#4a2000",
    accentColor: "#fff3cd",
    effect: "sunny",
  },
  Clouds: {
    bg: "linear-gradient(135deg, #78909c 0%, #90a4ae 50%, #b0bec5 100%)",
    cardBg: "rgba(255,255,255,0.20)",
    textColor: "#1a2a35",
    accentColor: "#eceff1",
    effect: "cloudy",
  },
  Rain: {
    bg: "linear-gradient(135deg, #263238 0%, #37474f 50%, #455a64 100%)",
    cardBg: "rgba(255,255,255,0.12)",
    textColor: "#eceff1",
    accentColor: "#80deea",
    effect: "rain",
  },
  Drizzle: {
    bg: "linear-gradient(135deg, #2e3f4f 0%, #445566 50%, #557788 100%)",
    cardBg: "rgba(255,255,255,0.12)",
    textColor: "#eceff1",
    accentColor: "#b2ebf2",
    effect: "rain",
  },
  Snow: {
    bg: "linear-gradient(135deg, #bbdefb 0%, #90caf9 50%, #64b5f6 100%)",
    cardBg: "rgba(255,255,255,0.35)",
    textColor: "#1a237e",
    accentColor: "#ffffff",
    effect: "snow",
  },
  Thunderstorm: {
    bg: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    cardBg: "rgba(255,255,255,0.10)",
    textColor: "#e0e0e0",
    accentColor: "#ffe57f",
    effect: "thunder",
  },
  default: {
    bg: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
    cardBg: "rgba(255,255,255,0.12)",
    textColor: "#e0e0e0",
    accentColor: "#b0bec5",
    effect: "none",
  },
};

// ─── Вспомогательная функция: UNIX → ЧЧ:ММ ─────────────────────────────────
function unixToTime(unix, timezoneOffset) {
  const date = new Date((unix + timezoneOffset) * 1000);
  return date.toUTCString().slice(17, 22); // "HH:MM"
}

// ─── Генерация капель дождя / снежинок / молний ────────────────────────────
function generateParticles(effect, count = 30) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 3,
    duration: 0.6 + Math.random() * 1.2,
    size: effect === "snow" ? 4 + Math.random() * 6 : 1 + Math.random() * 1.5,
  }));
}

// ─── Главный компонент ─────────────────────────────────────────────────────
export default function WeatherApp() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(WEATHER_THEMES.default);
  const [particles, setParticles] = useState([]);
  const [lightning, setLightning] = useState(false);

  // Эффект молнии — мигает с интервалом
  useEffect(() => {
    if (theme.effect !== "thunder") return;
    const interval = setInterval(() => {
      setLightning(true);
      setTimeout(() => setLightning(false), 150);
    }, 3000 + Math.random() * 4000);
    return () => clearInterval(interval);
  }, [theme.effect]);

  // Генерируем частицы при смене эффекта
  useEffect(() => {
    if (theme.effect === "rain") setParticles(generateParticles("rain", 50));
    else if (theme.effect === "snow") setParticles(generateParticles("snow", 40));
    else if (theme.effect === "thunder") setParticles(generateParticles("rain", 60));
    else setParticles([]);
  }, [theme.effect]);

  // ─── Запрос погоды ────────────────────────────────────────────────────────
  async function fetchWeather() {
    const trimmed = city.trim();
    if (!trimmed) {
      setError("Введите название города.");
      return;
    }
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const res = await fetch(
        `${BASE_URL}?q=${encodeURIComponent(trimmed)}&appid=${API_KEY}&units=metric&lang=ru`
      );
      if (res.status === 404) throw new Error("Город не найден. Проверьте написание.");
      if (res.status === 401) throw new Error("Неверный API-ключ. Проверьте API_KEY.");
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);

      const data = await res.json();
      setWeather(data);

      // Выбираем тему по главному условию погоды
      const condition = data.weather[0].main;
      setTheme(WEATHER_THEMES[condition] || WEATHER_THEMES.default);
    } catch (err) {
      if (err.message === "Failed to fetch") {
        setError("Нет соединения с сервером. Проверьте интернет.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") fetchWeather();
  }

  // ─── Стили (inline, чтобы файл был самодостаточным) ──────────────────────
  const styles = {
    app: {
      minHeight: "100vh",
      background: theme.bg,
      transition: "background 1s ease",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
      padding: "40px 16px 60px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      position: "relative",
      overflow: "hidden",
    },
    overlay: {
      position: "fixed",
      inset: 0,
      background: lightning ? "rgba(255,255,200,0.25)" : "transparent",
      transition: "background 0.1s",
      pointerEvents: "none",
      zIndex: 5,
    },
    title: {
      fontSize: "clamp(1.8rem, 5vw, 2.8rem)",
      fontWeight: 800,
      letterSpacing: "-0.03em",
      color: theme.textColor,
      transition: "color 1s ease",
      marginBottom: 8,
      textShadow: theme.effect === "sunny" ? "0 2px 12px rgba(0,0,0,0.15)" : "none",
      zIndex: 10,
    },
    subtitle: {
      fontSize: "0.9rem",
      color: theme.textColor,
      opacity: 0.6,
      marginBottom: 32,
      zIndex: 10,
    },
    searchRow: {
      display: "flex",
      gap: 10,
      width: "100%",
      maxWidth: 480,
      zIndex: 10,
    },
    input: {
      flex: 1,
      padding: "14px 20px",
      borderRadius: 14,
      border: `2px solid ${theme.accentColor}44`,
      background: "rgba(255,255,255,0.18)",
      backdropFilter: "blur(10px)",
      color: theme.textColor,
      fontSize: "1rem",
      outline: "none",
      transition: "all 0.8s ease",
    },
    button: {
      padding: "14px 22px",
      borderRadius: 14,
      border: "none",
      background: theme.accentColor,
      color: theme.textColor,
      fontWeight: 700,
      fontSize: "0.95rem",
      cursor: "pointer",
      transition: "all 0.8s ease, transform 0.15s",
      whiteSpace: "nowrap",
      boxShadow: "0 4px 15px rgba(0,0,0,0.15)",
    },
    errorBox: {
      marginTop: 16,
      padding: "12px 20px",
      borderRadius: 12,
      background: "rgba(211,47,47,0.3)",
      color: "#ffcdd2",
      fontSize: "0.9rem",
      maxWidth: 480,
      textAlign: "center",
      zIndex: 10,
    },
    card: {
      marginTop: 30,
      width: "100%",
      maxWidth: 520,
      borderRadius: 24,
      background: theme.cardBg,
      backdropFilter: "blur(20px)",
      border: `1px solid ${theme.accentColor}33`,
      padding: "30px 28px",
      color: theme.textColor,
      transition: "background 1s ease, border 1s ease, color 1s ease",
      zIndex: 10,
      boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
    },
    cityName: {
      fontSize: "clamp(1.4rem, 4vw, 2rem)",
      fontWeight: 700,
      marginBottom: 4,
    },
    countryBadge: {
      display: "inline-block",
      fontSize: "0.75rem",
      fontWeight: 600,
      letterSpacing: "0.1em",
      background: theme.accentColor + "33",
      border: `1px solid ${theme.accentColor}66`,
      borderRadius: 6,
      padding: "2px 8px",
      marginLeft: 8,
      verticalAlign: "middle",
    },
    mainWeather: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      margin: "16px 0",
    },
    tempBig: {
      fontSize: "clamp(3rem, 10vw, 5rem)",
      fontWeight: 900,
      lineHeight: 1,
      letterSpacing: "-0.04em",
    },
    weatherIcon: {
      width: 80,
      height: 80,
      filter: theme.effect === "sunny" ? "drop-shadow(0 0 10px rgba(255,200,0,0.6))" : "none",
    },
    descBlock: {
      display: "flex",
      flexDirection: "column",
      gap: 2,
    },
    description: {
      fontSize: "1.1rem",
      fontWeight: 600,
      textTransform: "capitalize",
    },
    feelsLike: {
      fontSize: "0.85rem",
      opacity: 0.7,
    },
    divider: {
      height: 1,
      background: theme.accentColor + "33",
      margin: "16px 0",
      transition: "background 1s ease",
    },
    gridStats: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
      gap: 12,
    },
    statCard: {
      background: "rgba(255,255,255,0.1)",
      borderRadius: 14,
      padding: "14px 16px",
      display: "flex",
      flexDirection: "column",
      gap: 4,
      border: `1px solid ${theme.accentColor}22`,
    },
    statLabel: {
      fontSize: "0.7rem",
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.08em",
      opacity: 0.6,
    },
    statValue: {
      fontSize: "1.15rem",
      fontWeight: 700,
    },
    sunRow: {
      display: "flex",
      gap: 12,
      marginTop: 12,
    },
    sunCard: {
      flex: 1,
      background: "rgba(255,255,255,0.1)",
      borderRadius: 14,
      padding: "14px 16px",
      display: "flex",
      alignItems: "center",
      gap: 10,
      border: `1px solid ${theme.accentColor}22`,
    },
    sunEmoji: { fontSize: "1.6rem" },
    sunInfo: { display: "flex", flexDirection: "column" },
    sunLabel: {
      fontSize: "0.7rem",
      fontWeight: 600,
      letterSpacing: "0.08em",
      opacity: 0.6,
      textTransform: "uppercase",
    },
    sunTime: { fontSize: "1.1rem", fontWeight: 700 },
  };

  // ─── Рендер частиц (дождь / снег) ────────────────────────────────────────
  function renderParticles() {
    if (!particles.length) return null;
    const isSnow = theme.effect === "snow";
    return particles.map((p) => (
      <div
        key={p.id}
        style={{
          position: "fixed",
          left: `${p.left}%`,
          top: "-20px",
          width: isSnow ? p.size : p.size,
          height: isSnow ? p.size : 18,
          background: isSnow ? "rgba(255,255,255,0.9)" : "rgba(174,214,241,0.6)",
          borderRadius: isSnow ? "50%" : 4,
          animation: `fall ${p.duration}s linear ${p.delay}s infinite`,
          zIndex: 1,
          pointerEvents: "none",
        }}
      />
    ));
  }

  // ─── Разбираем данные погоды ──────────────────────────────────────────────
  let weatherBlock = null;
  if (weather) {
    const tz = weather.timezone;
    const sunrise = unixToTime(weather.sys.sunrise, tz);
    const sunset = unixToTime(weather.sys.sunset, tz);
    const iconUrl = `https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`;

    weatherBlock = (
      <div style={styles.card}>
        {/* Город */}
        <div style={styles.cityName}>
          {weather.name}
          <span style={styles.countryBadge}>{weather.sys.country}</span>
        </div>

        {/* Главная погода */}
        <div style={styles.mainWeather}>
          <div style={styles.tempBig}>{Math.round(weather.main.temp)}°</div>
          <img
            src={iconUrl}
            alt={weather.weather[0].description}
            style={styles.weatherIcon}
          />
          <div style={styles.descBlock}>
            <span style={styles.description}>{weather.weather[0].description}</span>
            <span style={styles.feelsLike}>
              Ощущается как {Math.round(weather.main.feels_like)}°C
            </span>
          </div>
        </div>

        <div style={styles.divider} />

        {/* Сетка со статистикой */}
        <div style={styles.gridStats}>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>💧 Влажность</span>
            <span style={styles.statValue}>{weather.main.humidity}%</span>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>🌬️ Ветер</span>
            <span style={styles.statValue}>{weather.wind.speed} м/с</span>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>🔵 Давление</span>
            <span style={styles.statValue}>{weather.main.pressure} гПа</span>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>👁️ Видимость</span>
            <span style={styles.statValue}>
              {weather.visibility ? `${(weather.visibility / 1000).toFixed(1)} км` : "—"}
            </span>
          </div>
        </div>

        {/* Восход / Закат */}
        <div style={styles.sunRow}>
          <div style={styles.sunCard}>
            <span style={styles.sunEmoji}>🌅</span>
            <div style={styles.sunInfo}>
              <span style={styles.sunLabel}>Восход</span>
              <span style={styles.sunTime}>{sunrise}</span>
            </div>
          </div>
          <div style={styles.sunCard}>
            <span style={styles.sunEmoji}>🌇</span>
            <div style={styles.sunInfo}>
              <span style={styles.sunLabel}>Закат</span>
              <span style={styles.sunTime}>{sunset}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* CSS-анимации */}
      <style>{`
        @keyframes fall {
          0%   { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(105vh) rotate(360deg); opacity: 0.4; }
        }
        input::placeholder { color: inherit; opacity: 0.5; }
        button:hover { transform: scale(1.04); }
        button:active { transform: scale(0.97); }
      `}</style>

      <div style={styles.app}>
        {/* Эффект молнии */}
        <div style={styles.overlay} />

        {/* Частицы дождя / снега */}
        {renderParticles()}

        <h1 style={styles.title}>⛅ Weather App</h1>
        <p style={styles.subtitle}>Актуальная погода для любого города мира</p>

        {/* Поиск */}
        <div style={styles.searchRow}>
          <input
            type="text"
            placeholder="Введите город…"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            style={styles.input}
          />
          <button
            onClick={fetchWeather}
            disabled={loading}
            style={styles.button}
          >
            {loading ? "⏳ Загрузка…" : "Показать погоду"}
          </button>
        </div>

        {/* Ошибка */}
        {error && <div style={styles.errorBox}>⚠️ {error}</div>}

        {/* Карточка погоды */}
        {weatherBlock}
      </div>
    </>
  );
}
