import { useState, useEffect, useCallback } from "react";
import axios from "axios";

// ── Motivational quotes ──────────────────────────────────────────────────────
const QUOTES = [
  { text: "You don't have to be perfect to be amazing.", author: "Unknown" },
  { text: "Nourishing yourself is an act of self-love.", author: "Unknown" },
  { text: "Small steps every day lead to big changes.", author: "Unknown" },
  { text: "Taking care of yourself helps you take care of everything else.", author: "Unknown" },
  { text: "Progress, not perfection, is the goal.", author: "Unknown" },
  { text: "You are capable of amazing things.", author: "Unknown" },
  { text: "Rest is productive. Calm is powerful.", author: "Unknown" },
  { text: "Every meal is a chance to nourish your body and soul.", author: "Unknown" },
];

// ── Meal database (local, no backend needed) ──────────────────────────────────
const MEALS_DB = [
  { id: 1, name: "Avocado Toast with Eggs", ingredients: ["avocado","eggs","bread","lemon","salt"], time: "10 min", calories: 320, tags: ["breakfast","quick","healthy"], emoji: "🥑", instructions: "Toast bread. Mash avocado with lemon and salt. Top with fried eggs." },
  { id: 2, name: "Pasta Primavera", ingredients: ["pasta","tomatoes","garlic","olive oil","basil","parmesan"], time: "20 min", calories: 450, tags: ["lunch","dinner","vegetarian"], emoji: "🍝", instructions: "Cook pasta. Sauté garlic in olive oil, add tomatoes and basil. Toss with pasta and parmesan." },
  { id: 3, name: "Chicken Stir Fry", ingredients: ["chicken","broccoli","soy sauce","garlic","ginger","rice"], time: "25 min", calories: 520, tags: ["dinner","protein","quick"], emoji: "🍗", instructions: "Cook rice. Stir fry chicken until golden. Add vegetables, soy sauce, garlic and ginger." },
  { id: 4, name: "Greek Salad", ingredients: ["cucumber","tomatoes","feta","olives","red onion","olive oil"], time: "10 min", calories: 280, tags: ["lunch","vegetarian","healthy"], emoji: "🥗", instructions: "Chop vegetables. Combine with feta and olives. Drizzle with olive oil." },
  { id: 5, name: "Banana Smoothie Bowl", ingredients: ["banana","milk","honey","granola","berries"], time: "5 min", calories: 380, tags: ["breakfast","quick","healthy"], emoji: "🍌", instructions: "Blend banana with milk. Pour into bowl. Top with granola, berries and honey." },
  { id: 6, name: "Lentil Soup", ingredients: ["lentils","carrots","celery","onion","tomatoes","cumin"], time: "35 min", calories: 310, tags: ["lunch","dinner","vegan","healthy"], emoji: "🍲", instructions: "Sauté onion, carrots, celery. Add lentils, tomatoes, cumin and water. Simmer 30 min." },
  { id: 7, name: "Quesadillas", ingredients: ["tortilla","cheese","chicken","peppers","onion"], time: "15 min", calories: 490, tags: ["lunch","quick"], emoji: "🫓", instructions: "Fill tortillas with chicken, cheese and vegetables. Cook in pan until golden and crispy." },
  { id: 8, name: "Overnight Oats", ingredients: ["oats","milk","honey","berries","chia seeds"], time: "5 min", calories: 350, tags: ["breakfast","meal-prep","healthy"], emoji: "🥣", instructions: "Mix oats with milk, honey and chia seeds. Refrigerate overnight. Top with berries." },
  { id: 9, name: "Veggie Fried Rice", ingredients: ["rice","eggs","peas","carrots","soy sauce","garlic"], time: "20 min", calories: 420, tags: ["dinner","vegetarian","quick"], emoji: "🍳", instructions: "Cook rice (day-old works best). Stir fry veggies and garlic, add rice, soy sauce and scrambled eggs." },
  { id: 10, name: "Caprese Salad", ingredients: ["tomatoes","mozzarella","basil","olive oil","balsamic"], time: "5 min", calories: 260, tags: ["lunch","vegetarian","quick"], emoji: "🍅", instructions: "Slice tomatoes and mozzarella. Layer with basil. Drizzle olive oil and balsamic." },
  { id: 11, name: "Salmon with Asparagus", ingredients: ["salmon","asparagus","lemon","garlic","butter"], time: "20 min", calories: 480, tags: ["dinner","healthy","protein"], emoji: "🐟", instructions: "Season salmon. Roast with asparagus at 400°F for 15-18 min. Finish with lemon butter." },
  { id: 12, name: "Hummus & Veggie Wrap", ingredients: ["hummus","tortilla","cucumber","tomatoes","spinach"], time: "5 min", calories: 310, tags: ["lunch","vegan","quick"], emoji: "🌯", instructions: "Spread hummus on tortilla. Layer with fresh vegetables. Roll tightly and slice." },
];

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const CATEGORIES = ["Produce","Dairy","Meat","Pantry","Frozen","Bakery","Other"];
const NAV_ITEMS = ["Meal Finder","Weekly Plan","Grocery List","Wellness"];

// ── Helpers ──────────────────────────────────────────────────────────────────
const loadLS = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const saveLS = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };

// ── Styles ───────────────────────────────────────────────────────────────────
const S = {
  // layout
  app: { fontFamily: "'DM Sans', 'Nunito', system-ui, sans-serif", background: "#faf8ff", minHeight: "100vh", color: "#2d2640" },
  // nav
  nav: { position: "sticky", top: 0, zIndex: 100, background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid #ede8f5", padding: "0 5%", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 },
  navLogo: { display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 20, color: "#6b48c8", letterSpacing: "-0.5px" },
  navLinks: { display: "flex", gap: 4 },
  navLink: (active) => ({ background: active ? "#ede8f5" : "transparent", color: active ? "#6b48c8" : "#6b7280", border: "none", borderRadius: 10, padding: "8px 16px", cursor: "pointer", fontWeight: active ? 600 : 500, fontSize: 14, transition: "all 0.2s", fontFamily: "inherit" }),
  // hero
  hero: { background: "linear-gradient(135deg, #f3edff 0%, #fce7f3 50%, #e0f2fe 100%)", padding: "80px 5% 60px", textAlign: "center", position: "relative", overflow: "hidden" },
  heroTag: { display: "inline-flex", alignItems: "center", gap: 6, background: "white", border: "1.5px solid #d8b4fe", borderRadius: 20, padding: "6px 16px", fontSize: 13, color: "#7c3aed", fontWeight: 600, marginBottom: 20 },
  heroTitle: { fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, letterSpacing: "-1.5px", color: "#1e1035", lineHeight: 1.1, marginBottom: 20, fontFamily: "'DM Sans', sans-serif" },
  heroHighlight: { background: "linear-gradient(135deg, #7c3aed, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" },
  heroSub: { fontSize: 18, color: "#6b7280", maxWidth: 560, margin: "0 auto 36px", lineHeight: 1.6 },
  heroStats: { display: "flex", justifyContent: "center", gap: "clamp(20px, 5vw, 48px)", flexWrap: "wrap" },
  heroStat: { textAlign: "center" },
  heroStatNum: { fontSize: 28, fontWeight: 800, color: "#6b48c8" },
  heroStatLabel: { fontSize: 12, color: "#9ca3af", fontWeight: 500 },
  // main
  main: { maxWidth: 1100, margin: "0 auto", padding: "0 5% 80px" },
  section: { paddingTop: 56 },
  sectionHeader: { marginBottom: 28 },
  sectionTag: { display: "inline-block", background: "#ede8f5", color: "#6b48c8", borderRadius: 8, padding: "4px 12px", fontSize: 12, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 },
  sectionTitle: { fontSize: "clamp(1.4rem, 3vw, 2rem)", fontWeight: 800, color: "#1e1035", letterSpacing: "-0.5px", margin: "0 0 6px" },
  sectionSub: { color: "#6b7280", fontSize: 15, margin: 0 },
  // cards
  card: { background: "white", borderRadius: 20, padding: 24, boxShadow: "0 4px 24px rgba(107,72,200,0.08)", border: "1px solid #f0ebff" },
  cardHover: { transition: "all 0.25s", cursor: "pointer" },
  // inputs
  inputWrap: { display: "flex", gap: 10, marginBottom: 12 },
  input: { flex: 1, border: "1.5px solid #e5e0f5", borderRadius: 12, padding: "12px 16px", fontSize: 15, fontFamily: "inherit", color: "#2d2640", outline: "none", background: "white", transition: "border 0.2s" },
  // buttons
  btnPrimary: { background: "linear-gradient(135deg, #7c3aed, #6b48c8)", color: "white", border: "none", borderRadius: 12, padding: "12px 24px", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", whiteSpace: "nowrap" },
  btnSecondary: { background: "#f3edff", color: "#6b48c8", border: "1.5px solid #d8b4fe", borderRadius: 12, padding: "10px 18px", fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" },
  btnDanger: { background: "#fff1f2", color: "#e11d48", border: "1.5px solid #fecdd3", borderRadius: 10, padding: "6px 12px", fontWeight: 600, fontSize: 12, cursor: "pointer", fontFamily: "inherit" },
  btnGhost: { background: "transparent", border: "none", cursor: "pointer", padding: "4px 8px", borderRadius: 8, fontSize: 16, transition: "background 0.2s" },
  // tags
  tag: (color) => ({ display: "inline-block", background: color || "#f3edff", color: color ? "#fff" : "#7c3aed", borderRadius: 8, padding: "3px 10px", fontSize: 11, fontWeight: 600, marginRight: 4, marginTop: 4, textTransform: "capitalize" }),
  // meal card
  mealCard: { background: "white", borderRadius: 20, padding: 22, border: "1.5px solid #ede8f5", boxShadow: "0 2px 16px rgba(107,72,200,0.07)", display: "flex", flexDirection: "column", gap: 12 },
  mealEmoji: { fontSize: 40 },
  mealName: { fontSize: 17, fontWeight: 700, color: "#1e1035", margin: 0 },
  mealMeta: { display: "flex", gap: 12, fontSize: 13, color: "#9ca3af" },
  // planner grid
  plannerGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 },
  dayCard: { background: "white", borderRadius: 16, border: "1.5px solid #ede8f5", padding: "14px 12px", minHeight: 120 },
  dayName: { fontSize: 12, fontWeight: 700, color: "#6b48c8", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  dayMeal: { fontSize: 13, fontWeight: 600, color: "#1e1035", marginBottom: 4, display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  // grocery
  groceryRow: { display: "flex", alignItems: "center", gap: 10, padding: "12px 0", borderBottom: "1px solid #f5f3ff" },
  groceryCheck: { width: 20, height: 20, borderRadius: 6, border: "2px solid #d8b4fe", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s" },
  // quote card
  quoteCard: { background: "linear-gradient(135deg, #f3edff, #fce7f3)", borderRadius: 24, padding: 36, textAlign: "center", border: "1px solid #ede8f5", position: "relative", overflow: "hidden" },
  quoteText: { fontSize: "clamp(1.1rem, 3vw, 1.5rem)", fontWeight: 700, color: "#1e1035", lineHeight: 1.5, fontStyle: "italic", marginBottom: 12 },
  quoteAuthor: { fontSize: 13, color: "#9ca3af", fontWeight: 500 },
  // loading
  loader: { display: "inline-block", width: 20, height: 20, border: "2.5px solid #d8b4fe", borderTopColor: "#7c3aed", borderRadius: "50%", animation: "spin 0.8s linear infinite" },
  // chips
  chip: { display: "inline-flex", alignItems: "center", gap: 4, background: "#ede8f5", color: "#6b48c8", borderRadius: 20, padding: "4px 12px", fontSize: 13, fontWeight: 600, marginRight: 6, marginBottom: 6 },
  chipDel: { background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 14, padding: 0, lineHeight: 1, marginLeft: 2 },
  // footer
  footer: { background: "#1e1035", color: "#9ca3af", textAlign: "center", padding: "40px 5%", marginTop: 0 },
  // empty state
  emptyState: { textAlign: "center", padding: "40px 20px", color: "#9ca3af" },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, fontWeight: 500 },
  // badge
  badge: { background: "#7c3aed", color: "white", borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 700, marginLeft: 6 },
  // select
  select: { border: "1.5px solid #e5e0f5", borderRadius: 12, padding: "12px 14px", fontSize: 14, fontFamily: "inherit", color: "#2d2640", outline: "none", background: "white", cursor: "pointer" },
};

// ── Component: Tag colors ────────────────────────────────────────────────────
const TAG_COLORS = { breakfast: "#f59e0b", lunch: "#10b981", dinner: "#6b48c8", quick: "#ec4899", healthy: "#06b6d4", vegan: "#16a34a", vegetarian: "#84cc16", protein: "#f97316", "meal-prep": "#8b5cf6" };

// ── NavBar ───────────────────────────────────────────────────────────────────
function NavBar({ active, setActive }) {
  return (
    <nav style={S.nav}>
      <div style={S.navLogo}>
        <span style={{ fontSize: 24 }}>🌸</span>
        <span>CalmPrep</span>
      </div>
      <div style={S.navLinks}>
        {NAV_ITEMS.map(item => (
          <button key={item} style={S.navLink(active === item)} onClick={() => setActive(item)}>
            {item}
          </button>
        ))}
      </div>
    </nav>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ setActive }) {
  return (
    <section style={S.hero}>
      {/* decorative circles */}
      <div style={{ position:"absolute", top:-60, right:-60, width:280, height:280, borderRadius:"50%", background:"rgba(216,180,254,0.2)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", bottom:-40, left:-40, width:200, height:200, borderRadius:"50%", background:"rgba(251,207,232,0.25)", pointerEvents:"none" }} />
      <div style={S.heroTag}>✨ Your stress-free planning companion</div>
      <h1 style={S.heroTitle}>
        Plan meals.<br />
        <span style={S.heroHighlight}>Reduce stress.</span><br />
        Thrive daily.
      </h1>
      <p style={S.heroSub}>CalmPrep helps busy women organize meals, groceries, and weekly plans so your mental energy goes where it matters most.</p>
      <div style={{ display:"flex", justifyContent:"center", gap:12, marginBottom:40, flexWrap:"wrap" }}>
        <button style={{ ...S.btnPrimary, padding:"14px 28px", fontSize:15 }} onClick={() => setActive("Meal Finder")}>
          Find Meals by Ingredient →
        </button>
        <button style={{ ...S.btnSecondary, padding:"14px 28px", fontSize:15 }} onClick={() => setActive("Weekly Plan")}>
          Plan My Week
        </button>
      </div>
      <div style={S.heroStats}>
        {[["12+","Smart Recipes"],["7","Day Planner"],["∞","Grocery Lists"],["100%","Stress-Free"]].map(([n,l]) => (
          <div key={l} style={S.heroStat}>
            <div style={S.heroStatNum}>{n}</div>
            <div style={S.heroStatLabel}>{l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Meal Finder ──────────────────────────────────────────────────────────────
function MealFinder() {
  const [ingredInput, setIngredInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  const addIngredient = () => {
    const val = ingredInput.trim().toLowerCase();
    if (val && !ingredients.includes(val)) {
      setIngredients(prev => [...prev, val]);
    }
    setIngredInput("");
  };

  const removeIngredient = (ing) => setIngredients(prev => prev.filter(i => i !== ing));

  const suggestMeals = () => {
    if (!ingredients.length) { setError("Add at least one ingredient first!"); return; }
    setError(""); setLoading(true); setSuggestions(null);
    setTimeout(() => {
      const scored = MEALS_DB.map(meal => {
        const matches = meal.ingredients.filter(ing => ingredients.some(input => ing.includes(input) || input.includes(ing)));
        return { ...meal, matchCount: matches.length, matchedIngredients: matches };
      }).filter(m => m.matchCount > 0).sort((a, b) => b.matchCount - a.matchCount).slice(0, 4);
      setSuggestions(scored);
      setLoading(false);
    }, 900);
  };

  const addToPlanner = (meal) => {
    const saved = loadLS("calmprep_planner", {});
    const nextDay = DAYS.find(d => !saved[d] || !saved[d].meals || saved[d].meals.length < 3) || DAYS[0];
    if (!saved[nextDay]) saved[nextDay] = { meals: [] };
    if (!saved[nextDay].meals.includes(meal.name)) saved[nextDay].meals = [...(saved[nextDay].meals || []), meal.name];
    saveLS("calmprep_planner", saved);
    alert(`✅ "${meal.name}" added to ${nextDay}!`);
  };

  return (
    <div style={S.section}>
      <div style={S.sectionHeader}>
        <div style={S.sectionTag}>🔍 Meal Finder</div>
        <h2 style={S.sectionTitle}>What's in your fridge?</h2>
        <p style={S.sectionSub}>Enter what you have and we'll find the perfect meals for you.</p>
      </div>
      <div style={{ ...S.card, marginBottom: 24 }}>
        <div style={S.inputWrap}>
          <input
            style={S.input}
            value={ingredInput}
            onChange={e => setIngredInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addIngredient()}
            placeholder="Type an ingredient (e.g., chicken, tomatoes, garlic)..."
          />
          <button style={S.btnPrimary} onClick={addIngredient}>Add</button>
        </div>
        {ingredients.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            {ingredients.map(ing => (
              <span key={ing} style={S.chip}>
                {ing}
                <button style={S.chipDel} onClick={() => removeIngredient(ing)}>×</button>
              </span>
            ))}
          </div>
        )}
        {error && <p style={{ color: "#e11d48", fontSize: 13, marginBottom: 10 }}>{error}</p>}
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <button style={{ ...S.btnPrimary, padding:"13px 28px" }} onClick={suggestMeals} disabled={loading}>
            {loading ? "Finding meals…" : "✨ Suggest Meals"}
          </button>
          {ingredients.length > 0 && <button style={S.btnSecondary} onClick={() => { setIngredients([]); setSuggestions(null); setError(""); }}>Clear All</button>}
        </div>
        {/* Quick ingredient suggestions */}
        <div style={{ marginTop: 14 }}>
          <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600 }}>Quick add: </span>
          {["eggs","pasta","chicken","tomatoes","cheese","rice","avocado"].map(s => (
            <button key={s} onClick={() => { if (!ingredients.includes(s)) setIngredients(p => [...p, s]); }}
              style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:20, padding:"4px 10px", fontSize:12, cursor:"pointer", marginRight:4, marginTop:4, color:"#6b7280", fontFamily:"inherit" }}>
              + {s}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div style={{ textAlign:"center", padding:40 }}>
          <div style={S.loader} />
          <p style={{ color:"#9ca3af", marginTop:12, fontSize:14 }}>Finding the perfect meals for you…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {suggestions !== null && !loading && (
        <>
          {suggestions.length === 0 ? (
            <div style={{ ...S.card, ...S.emptyState }}>
              <div style={S.emptyIcon}>🥺</div>
              <div style={S.emptyText}>No meals found with those ingredients. Try adding more!</div>
            </div>
          ) : (
            <>
              <p style={{ color:"#6b7280", fontSize:14, marginBottom:16 }}>
                Found <strong style={{ color:"#6b48c8" }}>{suggestions.length} meal{suggestions.length !== 1 ? "s" : ""}</strong> matching your ingredients
              </p>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(260px, 1fr))", gap:16 }}>
                {suggestions.map(meal => (
                  <div key={meal.id} style={S.mealCard}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                      <span style={S.mealEmoji}>{meal.emoji}</span>
                      <span style={{ background:"#ecfdf5", color:"#059669", borderRadius:20, padding:"4px 10px", fontSize:12, fontWeight:700 }}>
                        {meal.matchCount} match{meal.matchCount !== 1 ? "es" : ""}
                      </span>
                    </div>
                    <h3 style={S.mealName}>{meal.name}</h3>
                    <div style={S.mealMeta}>
                      <span>⏱ {meal.time}</span>
                      <span>🔥 {meal.calories} cal</span>
                    </div>
                    <div>
                      {meal.tags.map(t => <span key={t} style={S.tag(TAG_COLORS[t])}>{t}</span>)}
                    </div>
                    <div>
                      <p style={{ fontSize:12, color:"#9ca3af", fontWeight:600, marginBottom:6 }}>INGREDIENTS</p>
                      <p style={{ fontSize:13, color:"#6b7280", margin:0 }}>
                        {meal.ingredients.map((ing, i) => (
                          <span key={ing} style={{ color: meal.matchedIngredients.includes(ing) ? "#7c3aed" : "#9ca3af", fontWeight: meal.matchedIngredients.includes(ing) ? 700 : 400 }}>
                            {ing}{i < meal.ingredients.length - 1 ? ", " : ""}
                          </span>
                        ))}
                      </p>
                    </div>
                    {expanded === meal.id && (
                      <div style={{ background:"#f9f7ff", borderRadius:12, padding:12 }}>
                        <p style={{ fontSize:12, color:"#9ca3af", fontWeight:600, marginBottom:4 }}>HOW TO MAKE IT</p>
                        <p style={{ fontSize:13, color:"#4b5563", margin:0, lineHeight:1.6 }}>{meal.instructions}</p>
                      </div>
                    )}
                    <div style={{ display:"flex", gap:8 }}>
                      <button style={S.btnSecondary} onClick={() => setExpanded(expanded === meal.id ? null : meal.id)}>
                        {expanded === meal.id ? "Less" : "Instructions"}
                      </button>
                      <button style={S.btnPrimary} onClick={() => addToPlanner(meal)}>+ Plan It</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// ── Weekly Planner ───────────────────────────────────────────────────────────
function WeeklyPlanner() {
  const [planner, setPlanner] = useState(() => loadLS("calmprep_planner", {}));
  const [addingTo, setAddingTo] = useState(null);
  const [mealInput, setMealInput] = useState("");
  const [filterTag, setFilterTag] = useState("all");

  useEffect(() => { saveLS("calmprep_planner", planner); }, [planner]);

  const addMeal = (day) => {
    const val = mealInput.trim();
    if (!val) return;
    setPlanner(prev => ({ ...prev, [day]: { ...prev[day], meals: [...(prev[day]?.meals || []), val] } }));
    setMealInput(""); setAddingTo(null);
  };

  const removeMeal = (day, idx) => {
    setPlanner(prev => ({ ...prev, [day]: { ...prev[day], meals: prev[day].meals.filter((_, i) => i !== idx) } }));
  };

  const addSuggested = (day, meal) => {
    setPlanner(prev => ({ ...prev, [day]: { ...prev[day], meals: [...(prev[day]?.meals || []), meal.name] } }));
  };

  const clearDay = (day) => setPlanner(prev => ({ ...prev, [day]: { meals: [] } }));

  const totalMeals = Object.values(planner).reduce((acc, d) => acc + (d?.meals?.length || 0), 0);

  const filteredMeals = filterTag === "all" ? MEALS_DB : MEALS_DB.filter(m => m.tags.includes(filterTag));

  return (
    <div style={S.section}>
      <div style={S.sectionHeader}>
        <div style={S.sectionTag}>📅 Weekly Planner</div>
        <h2 style={S.sectionTitle}>Your Week at a Glance</h2>
        <p style={S.sectionSub}>Plan all 7 days of meals to reduce daily decision fatigue.</p>
      </div>
      {totalMeals > 0 && (
        <div style={{ ...S.card, background:"linear-gradient(135deg,#f3edff,#fce7f3)", marginBottom:20, display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
          <div>
            <span style={{ fontSize:22, fontWeight:800, color:"#6b48c8" }}>{totalMeals}</span>
            <span style={{ color:"#6b7280", fontSize:14, marginLeft:8 }}>meals planned this week 🎉</span>
          </div>
          <button style={S.btnSecondary} onClick={() => { setPlanner({}); saveLS("calmprep_planner", {}); }}>Clear Week</button>
        </div>
      )}

      {/* Suggest from library */}
      <div style={{ ...S.card, marginBottom:20 }}>
        <p style={{ fontWeight:700, color:"#1e1035", marginBottom:10, fontSize:14 }}>📚 Add from Recipe Library</p>
        <div style={{ display:"flex", gap:8, marginBottom:10, flexWrap:"wrap" }}>
          {["all","breakfast","lunch","dinner","quick","healthy","vegan"].map(t => (
            <button key={t} onClick={() => setFilterTag(t)} style={{ ...S.btnSecondary, padding:"5px 12px", fontSize:12, background: filterTag===t?"#6b48c8":"#f3edff", color: filterTag===t?"white":"#6b48c8" }}>{t}</button>
          ))}
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {filteredMeals.slice(0,6).map(m => (
            <div key={m.id} style={{ background:"#f9f7ff", borderRadius:10, padding:"8px 12px", fontSize:13 }}>
              <span style={{ marginRight:6 }}>{m.emoji}</span>
              <span style={{ fontWeight:600, color:"#1e1035" }}>{m.name}</span>
              <span style={{ color:"#9ca3af", marginLeft:6, fontSize:12 }}>{m.time}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={S.plannerGrid}>
        {DAYS.map(day => {
          const meals = planner[day]?.meals || [];
          return (
            <div key={day} style={{ ...S.dayCard, border: meals.length ? "1.5px solid #c4b5fd" : "1.5px solid #ede8f5" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                <div style={S.dayName}>{day.slice(0,3)}</div>
                {meals.length > 0 && <button style={{ ...S.btnGhost, fontSize:12, color:"#9ca3af" }} onClick={() => clearDay(day)}>✕</button>}
              </div>
              {meals.map((m, i) => (
                <div key={i} style={{ ...S.dayMeal }}>
                  <span style={{ fontSize:12, color:"#4b5563", flex:1 }}>{m}</span>
                  <button style={{ background:"none", border:"none", cursor:"pointer", color:"#d1d5db", fontSize:12, padding:0, marginLeft:4 }} onClick={() => removeMeal(day, i)}>×</button>
                </div>
              ))}
              {addingTo === day ? (
                <div style={{ marginTop:8 }}>
                  <input
                    style={{ ...S.input, fontSize:12, padding:"7px 10px", marginBottom:6 }}
                    value={mealInput}
                    onChange={e => setMealInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addMeal(day)}
                    placeholder="Meal name…"
                    autoFocus
                  />
                  <div style={{ display:"flex", gap:6 }}>
                    <button style={{ ...S.btnPrimary, padding:"6px 12px", fontSize:11 }} onClick={() => addMeal(day)}>Add</button>
                    <button style={{ ...S.btnSecondary, padding:"6px 10px", fontSize:11 }} onClick={() => { setAddingTo(null); setMealInput(""); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button style={{ width:"100%", background:"#f9f7ff", border:"1.5px dashed #d8b4fe", borderRadius:10, padding:"7px", cursor:"pointer", color:"#a78bfa", fontSize:12, fontWeight:600, marginTop:8, fontFamily:"inherit" }}
                  onClick={() => setAddingTo(day)}>+ Add meal</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Grocery List ─────────────────────────────────────────────────────────────
function GroceryList() {
  const [items, setItems] = useState(() => loadLS("calmprep_grocery", []));
  const [form, setForm] = useState({ name:"", quantity:"1", category:"Produce" });
  const [error, setError] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  useEffect(() => { saveLS("calmprep_grocery", items); }, [items]);

  const addItem = () => {
    if (!form.name.trim()) { setError("Item name is required"); return; }
    const newItem = { id: Date.now(), name: form.name.trim(), quantity: form.quantity || "1", category: form.category, completed: false, createdAt: new Date().toISOString() };
    setItems(prev => [...prev, newItem]);
    setForm({ name:"", quantity:"1", category:"Produce" });
    setError("");
  };

  const toggleItem = (id) => setItems(prev => prev.map(i => i.id === id ? { ...i, completed: !i.completed } : i));
  const deleteItem = (id) => setItems(prev => prev.filter(i => i.id !== id));
  const clearCompleted = () => setItems(prev => prev.filter(i => !i.completed));

  const filtered = filterCat === "All" ? items : items.filter(i => i.category === filterCat);
  const completed = items.filter(i => i.completed).length;
  const progress = items.length ? Math.round((completed / items.length) * 100) : 0;

  const CAT_EMOJIS = { Produce:"🥦", Dairy:"🥛", Meat:"🥩", Pantry:"🥫", Frozen:"🧊", Bakery:"🍞", Other:"📦", All:"🛒" };

  return (
    <div style={S.section}>
      <div style={S.sectionHeader}>
        <div style={S.sectionTag}>🛒 Grocery List</div>
        <h2 style={S.sectionTitle}>Smart Shopping List</h2>
        <p style={S.sectionSub}>Add, track and organize your groceries with ease.</p>
      </div>

      {/* Add form */}
      <div style={{ ...S.card, marginBottom:20 }}>
        <p style={{ fontWeight:700, color:"#1e1035", marginBottom:12, fontSize:14 }}>Add New Item</p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr auto auto auto", gap:10, alignItems:"end" }}>
          <div>
            <input style={S.input} value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} onKeyDown={e => e.key==="Enter" && addItem()} placeholder="Item name…" />
          </div>
          <input style={{ ...S.input, width:70 }} value={form.quantity} onChange={e => setForm(p=>({...p,quantity:e.target.value}))} placeholder="Qty" />
          <select style={S.select} value={form.category} onChange={e => setForm(p=>({...p,category:e.target.value}))}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <button style={S.btnPrimary} onClick={addItem}>+ Add</button>
        </div>
        {error && <p style={{ color:"#e11d48", fontSize:13, marginTop:8 }}>{error}</p>}
        {/* Quick add suggestions */}
        <div style={{ marginTop:12 }}>
          <span style={{ fontSize:12, color:"#9ca3af", fontWeight:600 }}>Quick: </span>
          {["Milk","Eggs","Bread","Apples","Chicken","Pasta","Olive Oil"].map(s => (
            <button key={s} onClick={() => { setItems(p => [...p, { id:Date.now(), name:s, quantity:"1", category:"Other", completed:false, createdAt: new Date().toISOString() }]); }}
              style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:20, padding:"3px 10px", fontSize:11, cursor:"pointer", marginRight:4, color:"#6b7280", fontFamily:"inherit" }}>
              + {s}
            </button>
          ))}
        </div>
      </div>

      {/* Progress */}
      {items.length > 0 && (
        <div style={{ ...S.card, marginBottom:20 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <span style={{ fontWeight:700, color:"#1e1035", fontSize:14 }}>Shopping Progress</span>
            <span style={{ fontSize:13, color:"#6b7280" }}>{completed}/{items.length} done ({progress}%)</span>
          </div>
          <div style={{ height:8, background:"#ede8f5", borderRadius:10, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${progress}%`, background:"linear-gradient(90deg,#7c3aed,#ec4899)", borderRadius:10, transition:"width 0.4s" }} />
          </div>
          {completed > 0 && <button style={{ ...S.btnSecondary, marginTop:10, fontSize:12 }} onClick={clearCompleted}>Clear {completed} completed</button>}
        </div>
      )}

      {/* Category filter */}
      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
        {["All",...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilterCat(c)} style={{ ...S.btnSecondary, padding:"6px 12px", fontSize:12, background:filterCat===c?"#6b48c8":"#f3edff", color:filterCat===c?"white":"#6b48c8" }}>
            {CAT_EMOJIS[c]} {c}
          </button>
        ))}
      </div>

      {/* Items */}
      <div style={S.card}>
        {filtered.length === 0 ? (
          <div style={S.emptyState}>
            <div style={S.emptyIcon}>🛒</div>
            <div style={S.emptyText}>{filterCat === "All" ? "Your grocery list is empty. Add some items above!" : `No items in ${filterCat}.`}</div>
          </div>
        ) : (
          filtered.map(item => (
            <div key={item.id} style={S.groceryRow}>
              <div style={{ ...S.groceryCheck, background: item.completed ? "#7c3aed" : "white", borderColor: item.completed ? "#7c3aed" : "#d8b4fe" }}
                onClick={() => toggleItem(item.id)}>
                {item.completed && <span style={{ color:"white", fontSize:13 }}>✓</span>}
              </div>
              <span style={{ fontSize:12, background:"#f0ebff", color:"#7c3aed", borderRadius:6, padding:"2px 8px", fontWeight:600 }}>{CAT_EMOJIS[item.category]}</span>
              <span style={{ flex:1, fontSize:14, fontWeight:500, color: item.completed ? "#9ca3af" : "#1e1035", textDecoration: item.completed ? "line-through" : "none" }}>{item.name}</span>
              <span style={{ fontSize:13, color:"#9ca3af" }}>×{item.quantity}</span>
              <button style={S.btnDanger} onClick={() => deleteItem(item.id)}>Delete</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ── Wellness ─────────────────────────────────────────────────────────────────
function Wellness() {
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [breatheActive, setBreatheActive] = useState(false);
  const [breathePhase, setBreathePhase] = useState("ready");
  const [checklist, setChecklist] = useState(() => loadLS("calmprep_wellness", {
    "Drank 8 glasses of water": false,
    "Ate a nutritious breakfast": false,
    "Planned tomorrow's meals": false,
    "Took a 10-min mindful break": false,
    "Got enough sleep (7-8h)": false,
    "Moved my body today": false,
  }));
  const [timerSec, setTimerSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => { saveLS("calmprep_wellness", checklist); }, [checklist]);

  useEffect(() => {
    let interval;
    if (breatheActive) {
      const sequence = [
        {p:"Breathe In…",d:4000}, {p:"Hold…",d:4000}, {p:"Breathe Out…",d:6000}, {p:"Hold…",d:2000}
      ];
      let step = 0;
      const cycle = () => {
        setBreathePhase(sequence[step].p);
        step = (step + 1) % sequence.length;
      };
      cycle();
      interval = setInterval(cycle, 4000);
    } else {
      setBreathePhase("ready");
    }
    return () => clearInterval(interval);
  }, [breatheActive]);

  useEffect(() => {
    let interval;
    if (timerActive) {
      interval = setInterval(() => setTimerSec(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const checkedCount = Object.values(checklist).filter(Boolean).length;
  const totalChecks = Object.keys(checklist).length;

  return (
    <div style={S.section}>
      <div style={S.sectionHeader}>
        <div style={S.sectionTag}>🌿 Wellness Corner</div>
        <h2 style={S.sectionTitle}>Recharge Your Energy</h2>
        <p style={S.sectionSub}>Small wellness habits that make a big difference every day.</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(320px, 1fr))", gap:20 }}>
        {/* Daily Quote */}
        <div style={S.quoteCard}>
          <div style={{ fontSize:48, marginBottom:16 }}>✨</div>
          <p style={S.quoteText}>"{QUOTES[quoteIdx].text}"</p>
          <p style={S.quoteAuthor}>— {QUOTES[quoteIdx].author}</p>
          <button style={{ ...S.btnSecondary, marginTop:20 }} onClick={() => setQuoteIdx((quoteIdx + 1) % QUOTES.length)}>
            New Quote →
          </button>
        </div>

        {/* Daily Wellness Checklist */}
        <div style={S.card}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <p style={{ fontWeight:700, color:"#1e1035", fontSize:16, margin:0 }}>🌟 Daily Wellness</p>
            <span style={{ fontSize:13, color:"#6b48c8", fontWeight:700 }}>{checkedCount}/{totalChecks}</span>
          </div>
          <div style={{ height:6, background:"#ede8f5", borderRadius:10, marginBottom:16, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${(checkedCount/totalChecks)*100}%`, background:"linear-gradient(90deg,#7c3aed,#ec4899)", borderRadius:10, transition:"width 0.4s" }} />
          </div>
          {Object.entries(checklist).map(([item, done]) => (
            <div key={item} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0", borderBottom:"1px solid #f5f3ff", cursor:"pointer" }}
              onClick={() => setChecklist(p => ({ ...p, [item]: !p[item] }))}>
              <div style={{ ...S.groceryCheck, flexShrink:0, background: done ? "#7c3aed" : "white", borderColor: done ? "#7c3aed" : "#d8b4fe" }}>
                {done && <span style={{ color:"white", fontSize:12 }}>✓</span>}
              </div>
              <span style={{ fontSize:13, color: done ? "#9ca3af" : "#4b5563", textDecoration: done ? "line-through" : "none" }}>{item}</span>
            </div>
          ))}
        </div>

        {/* Breathing Exercise */}
        <div style={{ ...S.card, textAlign:"center" }}>
          <p style={{ fontWeight:700, color:"#1e1035", fontSize:16, marginBottom:8 }}>🫁 Breathing Exercise</p>
          <p style={{ fontSize:13, color:"#9ca3af", marginBottom:20 }}>4-4-6-2 box breathing for calm</p>
          <div style={{
            width: 120, height: 120, borderRadius:"50%", margin:"0 auto 20px",
            background: breatheActive ? "linear-gradient(135deg,#ddd6fe,#fbcfe8)" : "#f3edff",
            display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow: breatheActive ? "0 0 40px rgba(124,58,237,0.3)" : "none",
            transition: "all 1s ease",
            animation: breatheActive ? "breathePulse 4s ease-in-out infinite" : "none"
          }}>
            <span style={{ fontSize:20, fontWeight:700, color:"#6b48c8" }}>{breathePhase === "ready" ? "🌸" : breathePhase}</span>
          </div>
          <button style={breatheActive ? { ...S.btnSecondary } : { ...S.btnPrimary }}
            onClick={() => setBreatheActive(!breatheActive)}>
            {breatheActive ? "Stop" : "Start Breathing"}
          </button>
          <style>{`@keyframes breathePulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.2)} }`}</style>
        </div>

        {/* Mindful Timer */}
        <div style={{ ...S.card, textAlign:"center" }}>
          <p style={{ fontWeight:700, color:"#1e1035", fontSize:16, marginBottom:8 }}>⏱ Mindful Break Timer</p>
          <p style={{ fontSize:13, color:"#9ca3af", marginBottom:20 }}>Take a timed break to recharge</p>
          <div style={{ fontSize:48, fontWeight:800, color:"#6b48c8", fontFamily:"monospace", letterSpacing:2, marginBottom:20 }}>
            {formatTime(timerSec)}
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap" }}>
            <button style={S.btnPrimary} onClick={() => setTimerActive(!timerActive)}>
              {timerActive ? "⏸ Pause" : "▶ Start"}
            </button>
            <button style={S.btnSecondary} onClick={() => { setTimerSec(0); setTimerActive(false); }}>Reset</button>
          </div>
          <div style={{ display:"flex", gap:8, justifyContent:"center", marginTop:12, flexWrap:"wrap" }}>
            {[[60,"1 min"],[300,"5 min"],[600,"10 min"]].map(([s, l]) => (
              <button key={s} onClick={() => { setTimerSec(s); setTimerActive(true); }}
                style={{ background:"#f3edff", border:"1.5px solid #d8b4fe", borderRadius:20, padding:"4px 12px", fontSize:12, cursor:"pointer", color:"#6b48c8", fontFamily:"inherit", fontWeight:600 }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Wellness Tips */}
        <div style={{ ...S.card, gridColumn:"span 2" }}>
          <p style={{ fontWeight:700, color:"#1e1035", fontSize:16, marginBottom:16 }}>💡 Busy Mom Wellness Tips</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))", gap:12 }}>
            {[
              { icon:"🥗", tip:"Prep veggies on Sunday", desc:"Spend 20 min prepping and save 30 min daily." },
              { icon:"💧", tip:"Hydrate first thing", desc:"Drink a glass of water before coffee each morning." },
              { icon:"🌙", tip:"Plan tomorrow tonight", desc:"5-minute evening planning prevents morning chaos." },
              { icon:"🎵", tip:"Make cooking joyful", desc:"Play your favorite playlist while cooking." },
              { icon:"🤝", tip:"Involve the family", desc:"Assign age-appropriate kitchen tasks to kids." },
              { icon:"📦", tip:"Batch cook grains", desc:"Cook a big pot of rice or quinoa for the week." },
            ].map(({ icon, tip, desc }) => (
              <div key={tip} style={{ background:"#f9f7ff", borderRadius:14, padding:14 }}>
                <span style={{ fontSize:22 }}>{icon}</span>
                <p style={{ fontWeight:700, fontSize:13, color:"#1e1035", margin:"8px 0 4px" }}>{tip}</p>
                <p style={{ fontSize:12, color:"#6b7280", margin:0, lineHeight:1.5 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={S.footer}>
      <div style={{ fontSize:28, marginBottom:10 }}>🌸</div>
      <div style={{ fontWeight:700, color:"white", fontSize:18, marginBottom:6 }}>CalmPrep</div>
      <p style={{ fontSize:13, maxWidth:400, margin:"0 auto 20px" }}>Your daily companion for stress-free meal planning and mindful living. Designed with love for busy women.</p>
      <p style={{ fontSize:12, color:"#6b7280", margin:0 }}>© 2025 CalmPrep. Made with 🌸 for every busy woman who deserves more calm.</p>
    </footer>
  );
}

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState("Meal Finder");
  const [showHero, setShowHero] = useState(true);

  useEffect(() => {
    // Import Google Fonts
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  const PAGES = { "Meal Finder": MealFinder, "Weekly Plan": WeeklyPlanner, "Grocery List": GroceryList, "Wellness": Wellness };
  const PageComponent = PAGES[active];

  return (
    <div style={S.app}>
      <NavBar active={active} setActive={(p) => { setActive(p); setShowHero(false); }} />
      {showHero && <Hero setActive={(p) => { setActive(p); setShowHero(false); }} />}
      <main style={S.main}>
        <PageComponent />
      </main>
      <Footer />
    </div>
  );
}
