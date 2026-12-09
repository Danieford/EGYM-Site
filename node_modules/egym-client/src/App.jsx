import { useEffect, useState } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { Instagram, Phone, MessageCircle, Radio, ArrowUp, Copy, Check, Menu, X, Cross, UsersRound, Sprout, ChevronLeft, ChevronRight } from "lucide-react";

const WA = "233543248904";
const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const api = (p, body) => fetch("/api" + p, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined).then((r) => {
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return r.json();
});
const defaultEvents = [
  { id: "chorkor", tag: "Upcoming", title: "Children Outreach & Evangelism", date: "2026-12-28T00:00:00", when: "Monday, 28th December 2026", place: "Chorkor, Accra", img: "/chorkor.jpg", text: "We aim to reach 200 children with the gospel, Bibles, notepads, pens and refreshments.", verse: "Let the little children come to me, and do not hinder them, for the kingdom of heaven belongs to such as these.", ref: "Matthew 19:14" },
  { id: "shs", tag: "Senior High Schools", title: "Senior High Schools Outreach", date: "2026-11-22T14:00:00", when: "22nd November 2026, 2:00 PM", place: "Okuapemman Senior High School", img: "/shs.jpg", text: "Sharing the gospel with senior high school students.", verse: "Now this is eternal life: that they know you, the only true God, and Jesus Christ, whom you have sent.", ref: "John 17:3 NIV" },
];
const defaultGiving = {
  goal: 10430,
  raised: 0,
  breakdown: [
    { label: "Bibles & tracts", amount: 2000 },
    { label: "Notepads, pens, gift bags & gifts", amount: 2900 },
    { label: "Snacks, drinks & water", amount: 1850 },
    { label: "Transport, volunteers, media & other", amount: 3680 },
  ],
};
const links = ["About", "Outreaches", "Give", "Impact", "Faith", "Volunteer", "Contact"];
const socials = [
  { icon: Phone, label: "Call 054 324 8904", href: "tel:+233543248904", c: "#0e7f96" },
  { icon: MessageCircle, label: "WhatsApp", href: wa("Hello EGYM"), c: "#25d366" },
  { icon: Instagram, label: "Instagram @eygym_org", href: "https://instagram.com/eygym_org", c: "#e1306c" },
  { icon: Radio, label: "WhatsApp Channel: Word For Life", href: wa(""), c: "#f2a818" },
];
const rise = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.2, 0.7, 0.2, 1] } } };
const Section = ({ id, title, children }) => (
  <motion.section id={id} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} variants={rise}>
    <div className="wrap">{title && <h2>{title}</h2>}{children}</div>
  </motion.section>
);

function Countdown({ to }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const x = Math.max(0, new Date(to) - now);
  const parts = [["Days", x / 864e5], ["Hours", (x % 864e5) / 36e5], ["Mins", (x % 36e5) / 6e4], ["Secs", (x % 6e4) / 1e3]];
  return <div className="cd">{parts.map(([l, v]) => (
    <div key={l}><AnimatePresence mode="popLayout"><motion.b key={Math.floor(v)} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }}>{Math.floor(v)}</motion.b></AnimatePresence><span>{l}</span></div>))}</div>;
}

function Form({ fields, endpoint, toText, cta, onDone }) {
  const [v, setV] = useState({}), [state, setState] = useState("");
  const submit = async (e) => {
    e.preventDefault(); setState("sending");
    const r = await api(endpoint, v).catch(() => ({}));
    if (r.error) return setState(r.error);
    onDone?.(); window.open(wa(toText(v)), "_blank"); setState("Sent. Our team will reach out on WhatsApp.");
  };
  return <form onSubmit={submit} className="form">
    {fields.map(([k, label, opts]) => <label key={k}>{label}
      {opts ? <select value={v[k] || ""} onChange={(e) => setV({ ...v, [k]: e.target.value })}><option value="">Choose one</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>
        : k === "message" ? <textarea rows="3" onChange={(e) => setV({ ...v, [k]: e.target.value })} />
        : <input onChange={(e) => setV({ ...v, [k]: e.target.value })} />}</label>)}
    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn" disabled={state === "sending"}>{cta}</motion.button>
    {state && state !== "sending" && <p className="note">{state}</p>}
  </form>;
}

export default function App() {
  const [events, setEvents] = useState(defaultEvents), [giving, setGiving] = useState(defaultGiving), [open, setOpen] = useState(false), [copied, setCopied] = useState(""), [up, setUp] = useState(false), [slide, setSlide] = useState(0), [outreachNotice, setOutreachNotice] = useState(""), [givingNotice, setGivingNotice] = useState("");
  const { scrollYProgress } = useScroll(), ring = useSpring(scrollYProgress, { stiffness: 120, damping: 20 });
  useEffect(() => {
    api("/outreaches").then((data) => {
      if (!Array.isArray(data) || data.length === 0) throw new Error("No outreach records were returned");
      setEvents(data);
    }).catch((error) => {
      console.error("Could not load live outreaches:", error);
      setOutreachNotice("Showing saved outreach details. Live updates are temporarily unavailable.");
    });
    api("/giving").then((data) => {
      if (!data || !Array.isArray(data.breakdown)) throw new Error("Giving campaign details are incomplete");
      setGiving(data);
    }).catch((error) => {
      console.error("Could not load live giving details:", error);
      setGivingNotice("Showing saved campaign details. Live fundraising totals are temporarily unavailable.");
    });
    const f = () => setUp(scrollY > 500); addEventListener("scroll", f); return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (events.length < 2) return;
    const timer = setInterval(() => setSlide((i) => (i + 1) % events.length), 6500);
    return () => clearInterval(timer);
  }, [events.length]);
  useEffect(() => {
    if (events.length && slide >= events.length) setSlide(0);
  }, [events, slide]);
  const activeEvent = events[slide] || events[0];
  const next = events.find((e) => new Date(e.date) > Date.now()) || events[0];
  const copy = (n) => { navigator.clipboard.writeText(n); setCopied(n); setTimeout(() => setCopied(""), 1500); };

  return <>
    <motion.div className="progress" style={{ scaleX: ring }} />
    <nav><div className="wrap">
      <a href="#top" className="brand"><img src="/logo.png" alt="" />EGYM</a>
      <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <div className={"links" + (open ? " open" : "")}>{links.map((l) => <a key={l} href={"#" + l.toLowerCase()} onClick={() => setOpen(false)}>{l}</a>)}</div>
    </div></nav>

    <header id="top" className="hero"><div className="rays" /><div className="wrap">
      <div>
        <motion.h1 initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }}>
          {"We are not ashamed of the gospel of Christ".split(" ").map((w, i) => <motion.span key={i} variants={rise}>{w} </motion.span>)}
        </motion.h1>
        <p>A youth-led movement sharing the love of Christ with children and young people, and encouraging good values in the communities we serve.</p>
        <div className="row"><a className="btn" href="#give">Give to the outreach</a><a className="btn ghost" href="#volunteer">Volunteer with us</a></div>
      </div>
      {next && <motion.div className="count" initial={{ opacity: 0, scale: 0.9, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.5, type: "spring" }}>
        <small>Next outreach</small><h3>{next.title}, {next.place.split(",")[0]}</h3><Countdown to={next.date} /><p>{next.when}</p>
      </motion.div>}
    </div></header>

    <Section id="about" title="What we do"><div className="grid">
      {[[Cross, "Evangelism", "We take the good news of Jesus to schools, streets and communities with love and respect."],
        [UsersRound, "Children & youth outreach", "We bring Bibles, learning materials, refreshments and care to children and teenagers."],
        [Sprout, "Values & mentorship", "We encourage good moral values and positive role models to help young people thrive."]].map(([Icon, t, d]) =>
        <motion.div key={t} className="card service-card" whileHover={{ y: -6 }}>
          <span className="ic" aria-hidden="true"><Icon size={28} strokeWidth={1.8} /></span>
          <h3>{t}</h3><p>{d}</p>
        </motion.div>)}
    </div></Section>

    <Section id="outreaches" title="Our outreaches">{outreachNotice && <p className="data-notice" role="status">{outreachNotice}</p>}
      {events.length > 0 && <div className="carousel" aria-label="Outreach carousel">
      <AnimatePresence mode="wait">
        <motion.article key={events[slide]?.id} className="ev carousel-slide"
          initial={{ opacity: 0, x: 70, scale: 0.98 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -70, scale: 0.98 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          {activeEvent.img && <motion.img whileHover={{ scale: 1.03, rotate: -1 }} src={activeEvent.img} alt={activeEvent.title + " flyer"} onError={(e) => { e.currentTarget.hidden = true; }} />}
          <div><span className="tag">{new Date(activeEvent.date) < Date.now() ? "Completed" : activeEvent.tag}</span><h3>{activeEvent.title}</h3>
            <p>📅 {activeEvent.when}<br />📍 {activeEvent.place}</p><p>{activeEvent.text}</p><blockquote>“{activeEvent.verse}” {activeEvent.ref}</blockquote></div>
        </motion.article>
      </AnimatePresence>
      {events.length > 1 && <>
        <button className="carousel-arrow prev" aria-label="Previous outreach" onClick={() => setSlide((slide - 1 + events.length) % events.length)}><ChevronLeft /></button>
        <button className="carousel-arrow next" aria-label="Next outreach" onClick={() => setSlide((slide + 1) % events.length)}><ChevronRight /></button>
        <div className="carousel-dots">{events.map((e, i) => <button key={e.id} aria-label={`Show ${e.title}`} className={i === slide ? "active" : ""} onClick={() => setSlide(i)} />)}</div>
      </>}
    </div>}
    </Section>

    {giving && <Section id="give" title="Give to the Chorkor outreach">
      {givingNotice && <p className="data-notice" role="status">{givingNotice}</p>}
      <div className="split">
      <div><p>Our goal: <b>GHS {giving.goal.toLocaleString()}</b>. Raised so far: <b>GHS {giving.raised.toLocaleString()}</b> ({Math.min(100, Math.round((giving.raised / giving.goal) * 100))}%). Here is where every cedi goes:</p>
        {giving.breakdown.map((b) => <div key={b.label} className="bar"><span>{b.label}<b>GHS {b.amount.toLocaleString()}</b></span>
          <div><motion.i initial={{ width: 0 }} whileInView={{ width: (b.amount / giving.goal) * 100 + "%" }} viewport={{ once: true }} transition={{ duration: 1.2 }} /></div></div>)}
      </div>
      <div className="card"><h3>Send your gift</h3><p>Pay by mobile money, then tell us so we can thank you and record it.</p>
        {[["Telecel Cash", "0202134325"], ["MTN MoMo", "0533071318"]].map(([n, num]) => <div key={n} className="pay"><span>{n}<b>{num}</b></span>
          <button onClick={() => copy(num)}>{copied === num ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}</button></div>)}
        <Form onDone={() => api("/giving").then(setGiving)} endpoint="/gifts" cta="Tell us you gave" fields={[["name", "Your name"], ["amount", "Amount (GHS)"], ["network", "Network", ["Telecel Cash", "MTN MoMo"]]]}
          toText={(v) => `Hello EGYM, I (${v.name || "a supporter"}) have given GHS ${v.amount} via ${v.network} to the Chorkor outreach.`} />
      </div></div></Section>}

    <Section id="impact" title="Impact & accountability"><p>We promise a report on every activity, showing who was reached, decisions for Christ, photos (with permission) and how every gift was used.</p>
      <div className="grid">{events.map((e) => <motion.div key={e.id} className="card slot" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><h3>{e.title}</h3><p>Report to follow after {e.when.split(",")[0]}.</p></motion.div>)}</div>
      <h3 className="partner-title">Our partners</h3><p className="partner-copy">Companies, foundations and churches can help provide resources and support. Every partner is appreciated and featured on our outreach materials and reports.</p>
      <div className="partner-grid">
        {[["Community partner", "Help us reach local families and youth."], ["Prayer partner", "Stand with us through prayer and encouragement."], ["Resource partner", "Support Bibles, meals, transport or outreach supplies."]].map(([title, text]) =>
          <motion.div key={title} className="card partner-card" whileHover={{ y: -5 }}><h3>{title}</h3><p>{text}</p></motion.div>)}
      </div></Section>

    <Section id="faith" title="Do you want to know Jesus?"><div className="split">
      <div><p>Whether you want to give your life to Christ, need prayer, or just have questions, we’re here for you.</p><blockquote>“Everyone who calls on the name of the Lord will be saved.” Romans 10:13</blockquote></div>
      <Form endpoint="/messages" cta="Send on WhatsApp" fields={[["name", "Your name (optional)"], ["phone", "Phone / WhatsApp (optional)"],
        ["intent", "I would like to…", ["give my life to Christ", "rededicate my life to Christ", "receive prayer", "know more about Jesus", "join a Bible study or fellowship"]], ["message", "Message (optional)"]]}
        toText={(v) => `Hello EGYM, I would like to ${v.intent}. ${v.message || ""} ${v.name ? "— " + v.name : ""}`} />
    </div></Section>

    <Section id="volunteer" title="Volunteer or partner with us"><div className="split">
      <Form endpoint="/volunteers" cta="Join the team" fields={[["name", "Your name"], ["phone", "Phone"], ["role", "How would you like to serve?", ["Teaching & evangelism", "Games & songs", "Prayer team", "Registration & welcome", "Media", "Logistics"]]]}
        toText={(v) => `Hello EGYM, I'm ${v.name} and I'd like to volunteer in ${v.role || "any area"}.`} />
      <div className="card"><h3>Sponsors & partners</h3><p>Companies, foundations and churches can support us with funds or products such as Bibles, biscuits and drinks. Every sponsor is featured on our flyers and social media and receives a full report.</p>
        <a className="btn alt" href={wa("Hello EGYM, please send me the sponsorship proposal.")}>Request our proposal</a></div>
    </div></Section>

    <footer id="contact"><div className="wrap">
      <h2>Get in touch</h2>
      <div className="socials">{socials.map(({ icon: I, label, href, c }) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} style={{ "--c": c }}><I size={22} /></a>)}</div>
      <p><b>Evangelism Group Youth Movement (EGYM)</b><br />Convener: Kingsley Anim Kumi<br />“We are not ashamed of the gospel of Christ.” Romans 1:16<br />© 2026 EGYM</p>
    </div></footer>

    <AnimatePresence>{up && <motion.button className="totop" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
      initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} whileHover={{ y: -4 }}>
      <svg viewBox="0 0 48 48"><motion.circle cx="24" cy="24" r="22" style={{ pathLength: ring }} /></svg><ArrowUp size={20} /></motion.button>}</AnimatePresence>
  </>;
}
