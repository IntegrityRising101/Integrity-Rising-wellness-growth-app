import { useEffect, useMemo, useState } from 'react';
import './PersonalWellnessDashboard.css';
import { supabase } from '../lib/supabase';

const STORAGE_KEY = 'integrity-rising-wellness-checkins';

const moods = [
  { value: 'great', label: 'Great', emoji: '🌞', message: 'Enjoy what is going well. You deserve to notice the good.' },
  { value: 'good', label: 'Good', emoji: '🌿', message: 'Build on what is helping you feel steady today.' },
  { value: 'okay', label: 'Okay', emoji: '🌤️', message: 'You do not have to solve everything today. One step is enough.' },
  { value: 'low', label: 'Low', emoji: '🌧️', message: 'Be gentle with yourself. Rest and reaching out are meaningful steps.' },
  { value: 'overwhelmed', label: 'Overwhelmed', emoji: '💛', message: 'Pause if you can. Focus on one small, manageable thing at a time.' }
];

const practices = [
  'Drink some water',
  'Take a few comfortable, steady breaths',
  'Eat something nourishing if available',
  'Step outside or stretch if it feels safe and comfortable',
  'Connect with someone supportive'
];

function getToday() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function readHistory() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(item => item && typeof item.date === 'string') : [];
  } catch {
    return [];
  }
}

function PersonalWellnessDashboard() {
  const [history, setHistory] = useState(readHistory);
  const [memberId, setMemberId] = useState(null);
  const [cloudStatus, setCloudStatus] = useState('checking');
  const [mood, setMood] = useState('');
  const [stress, setStress] = useState('3');
  const [energy, setEnergy] = useState('3');
  const [intention, setIntention] = useState('');
  const [note, setNote] = useState('');
  const [checked, setChecked] = useState({});
  const [saved, setSaved] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [eveningReflection, setEveningReflection] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('integrity-rising-evening-reflection') || '{}');
      return saved.date === getToday() ? saved.text || '' : '';
    } catch { return ''; }
  });
  const [reflectionSaved, setReflectionSaved] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setCloudStatus('local-only');
      return undefined;
    }
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setCloudStatus('error');
        setCloudError('We could not verify your member session. Your device copy is unchanged.');
        return;
      }
      setMemberId(data.session?.user?.id || null);
      setCloudStatus(data.session?.user?.id ? 'syncing' : 'signed-out');
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setMemberId(session?.user?.id || null);
      setCloudStatus(session?.user?.id ? 'syncing' : 'signed-out');
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!memberId || !supabase) return;
    let active = true;
    async function syncMemberCheckIns() {
      setCloudStatus('syncing');
      setCloudError('');
      const { data: remoteRows, error: readError } = await supabase
        .from('daily_wellness_checkins')
        .select('checkin_date,mood,stress_level,energy_level,intention,note')
        .eq('user_id', memberId)
        .order('checkin_date', { ascending: false })
        .limit(90);
      if (!active) return;
      if (readError) {
        setCloudStatus('error');
        setCloudError('Your account check-ins could not be loaded. The copy on this device has been kept.');
        return;
      }
      const remoteDates = new Set((remoteRows || []).map(row => row.checkin_date));
      const localOnly = readHistory().filter(item => !remoteDates.has(item.date));
      if (localOnly.length) {
        const rowsToMigrate = localOnly.map(item => ({
          user_id: memberId,
          checkin_date: item.date,
          mood: item.mood,
          stress_level: Number(item.stress ?? 3),
          energy_level: Number(item.energy ?? 3),
          intention: item.intention || '',
          note: item.note || ''
        }));
        const { error: migrateError } = await supabase
          .from('daily_wellness_checkins')
          .upsert(rowsToMigrate, { onConflict: 'user_id,checkin_date', ignoreDuplicates: true });
        if (!active) return;
        if (migrateError) {
          setCloudStatus('error');
          setCloudError('Your earlier device check-ins are still safe on this device, but could not yet be copied to your member account.');
          return;
        }
      }
      const { data: finalRows, error: finalReadError } = await supabase
        .from('daily_wellness_checkins')
        .select('checkin_date,mood,stress_level,energy_level,intention,note')
        .eq('user_id', memberId)
        .order('checkin_date', { ascending: false })
        .limit(90);
      if (!active) return;
      if (finalReadError) {
        setCloudStatus('error');
        setCloudError('Your account check-ins could not be refreshed. Your device copy has been kept.');
        return;
      }
      const accountHistory = (finalRows || []).map(row => ({
        date: row.checkin_date,
        mood: row.mood,
        stress: row.stress_level,
        energy: row.energy_level,
        intention: row.intention,
        note: row.note
      }));
      setHistory(accountHistory);
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accountHistory)); } catch {}
      setCloudStatus('connected');
    }
    syncMemberCheckIns();
    return () => { active = false; };
  }, [memberId]);
  const [reflectionError, setReflectionError] = useState(false);
  function saveEveningReflection(event) {
    event.preventDefault();
    try {
      window.localStorage.setItem('integrity-rising-evening-reflection', JSON.stringify({ date: getToday(), text: eveningReflection.trim() }));
      setReflectionSaved(true);
      setReflectionError(false);
    } catch {
      setReflectionSaved(false);
      setReflectionError(true);
    }
  }
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneNote, setMilestoneNote] = useState('');
  const [milestones, setMilestones] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('integrity-rising-growth-milestones') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  function saveMilestones(next) {
    setMilestones(next);
    try { window.localStorage.setItem('integrity-rising-growth-milestones', JSON.stringify(next)); } catch {}
  }
  function addMilestone(event) {
    event.preventDefault();
    const title = milestoneTitle.trim();
    if (!title) return;
    saveMilestones([{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title, note: milestoneNote.trim(), date: getToday() }, ...milestones]);
    setMilestoneTitle('');
    setMilestoneNote('');
  }
  function deleteMilestone(id) {
    saveMilestones(milestones.filter(item => item.id !== id));
  }
  const [plannerTitle, setPlannerTitle] = useState('');
  const [plannerDue, setPlannerDue] = useState(getToday());
  const [plannerTasks, setPlannerTasks] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('integrity-rising-growth-planner') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  function savePlannerTasks(next) {
    setPlannerTasks(next);
    try { window.localStorage.setItem('integrity-rising-growth-planner', JSON.stringify(next)); } catch {}
  }
  function addPlannerTask(event) {
    event.preventDefault();
    const title = plannerTitle.trim();
    if (!title) return;
    savePlannerTasks([{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title, due: plannerDue || getToday(), done: false, created: getToday() }, ...plannerTasks]);
    setPlannerTitle('');
    setPlannerDue(getToday());
  }
  function togglePlannerTask(id) {
    savePlannerTasks(plannerTasks.map(task => task.id === id ? { ...task, done: !task.done } : task));
  }
  function deletePlannerTask(id) {
    savePlannerTasks(plannerTasks.filter(task => task.id !== id));
  }
  const promiseItems = ["15-minute reading and reflection", "Complete one high-priority task before checking email"];
  const [promises, setPromises] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("integrity-rising-daily-promises") || "{}");
      return saved.date === getToday() ? saved.checked || {} : {};
    } catch { return {}; }
  });
  const nervousOptions = [
    { value: "grounded", label: "Grounded", detail: "Calm and present", symbol: "●" },
    { value: "alert", label: "Alert", detail: "Active and focused", symbol: "●" },
    { value: "alarm", label: "Alarm ringing", detail: "Overwhelmed or tense", symbol: "●" }
  ];
  const [nervousState, setNervousState] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("integrity-rising-nervous-checkin") || "{}");
      return saved.date === getToday() ? saved.value || "" : "";
    } catch { return ""; }
  });
  function chooseNervousState(value) {
    setNervousState(value);
    try { window.localStorage.setItem("integrity-rising-nervous-checkin", JSON.stringify({ date: getToday(), value })); } catch {}
  }
  function togglePromise(item) {
    setPromises(current => {
      const updated = { ...current, [item]: !current[item] };
      try { window.localStorage.setItem("integrity-rising-daily-promises", JSON.stringify({ date: getToday(), checked: updated })); } catch {}
      return updated;
    });
  }

  const today = getToday();
  const completedCount = Object.values(checked).filter(Boolean).length;
  const selectedMood = useMemo(() => moods.find(item => item.value === mood), [mood]);
  const recentHistory = useMemo(() => [...history].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7), [history]);

  useEffect(() => {
    const todayEntry = history.find(item => item.date === today);
    if (todayEntry) {
      setMood(todayEntry.mood || '');
      setStress(String(todayEntry.stress ?? 3));
      setEnergy(String(todayEntry.energy ?? 3));
      setIntention(todayEntry.intention || '');
      setNote(todayEntry.note || '');
      setSaved(true);
    }
  }, []);

  function togglePractice(item) {
    setChecked(current => ({ ...current, [item]: !current[item] }));
  }

  async function saveCheckIn(event) {
    event.preventDefault();
    if (!mood) return;
    const entry = {
      date: today,
      mood,
      stress: Number(stress),
      energy: Number(energy),
      intention: intention.trim(),
      note: note.trim()
    };
    const updated = [entry, ...history.filter(item => item.date !== today)]
      .sort((a, b) => b.date.localeCompare(a.date));
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setHistory(updated);
      setStorageError(false);
    } catch {
      setStorageError(true);
      setSaved(false);
      return;
    }
    if (memberId && supabase) {
      const { error } = await supabase.from('daily_wellness_checkins').upsert({
        user_id: memberId,
        checkin_date: entry.date,
        mood: entry.mood,
        stress_level: entry.stress,
        energy_level: entry.energy,
        intention: entry.intention,
        note: entry.note
      }, { onConflict: 'user_id,checkin_date' });
      if (error) {
        setCloudStatus('error');
        setCloudError('This check-in is saved on this device, but account syncing did not complete. Please try again later.');
        setSaved(false);
        return;
      }
      setCloudStatus('connected');
      setCloudError('');
    }
    setSaved(true);
  }

  function clearHistory() {
    if (!window.confirm('Delete all saved wellness check-ins from this browser? This cannot be undone.')) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setHistory([]);
      setMood('');
      setStress('3');
      setEnergy('3');
      setIntention('');
      setNote('');
      setSaved(false);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  return (
    <section className="personal-wellness" aria-labelledby="personal-wellness-title">
      <div className="personal-wellness-header">
        <p className="personal-wellness-eyebrow">YOUR DAILY SPACE</p>
        <h2 id="personal-wellness-title">Personal Wellness Dashboard</h2>
        <p>A gentle place to check in, choose an intention, and recognize small steps forward.</p>
      </div>

      <div className="dashboard-quick-actions" aria-label="Dashboard shortcuts">
        <a href="#wellness" className="dashboard-action-card"><span className="dashboard-action-icon" aria-hidden="true">✦</span><span><strong>Wellness & AI</strong><small>Explore guided support</small></span><span className="dashboard-action-arrow" aria-hidden="true">→</span></a>
        <a href="#community" className="dashboard-action-card"><span className="dashboard-action-icon" aria-hidden="true">♡</span><span><strong>Community</strong><small>Connect with others</small></span><span className="dashboard-action-arrow" aria-hidden="true">→</span></a>
        <a href="#academy" className="dashboard-action-card"><span className="dashboard-action-icon" aria-hidden="true">▤</span><span><strong>Academy</strong><small>Learn at your pace</small></span><span className="dashboard-action-arrow" aria-hidden="true">→</span></a>
        <a href="#safety" className="dashboard-action-card"><span className="dashboard-action-icon" aria-hidden="true">⌂</span><span><strong>Safety & Support</strong><small>Find practical resources</small></span><span className="dashboard-action-arrow" aria-hidden="true">→</span></a>
      </div>

      <form className="wellness-checkin-card" onSubmit={saveCheckIn}>
        <h3>Daily Wellness Check-In</h3>
        <p>Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}. There is no right or wrong answer.</p>
        <fieldset className="wellness-fieldset">
          <legend>How are you feeling today?</legend>
          <div className="wellness-mood-options" role="group" aria-label="Choose your current mood">
            {moods.map(item => <button key={item.value} type="button" className={mood === item.value ? 'wellness-mood-option selected' : 'wellness-mood-option'} onClick={() => { setMood(item.value); setSaved(false); }} aria-pressed={mood === item.value}><span aria-hidden="true">{item.emoji}</span><span>{item.label}</span></button>)}
          </div>
        </fieldset>
        {selectedMood && <p className="wellness-kind-message" role="status">{selectedMood.message}</p>}

        <div className="wellness-rating-grid">
          <label htmlFor="wellness-stress">Stress level <strong>{stress}/5</strong><input id="wellness-stress" type="range" min="1" max="5" value={stress} onChange={event => { setStress(event.target.value); setSaved(false); }} /><small>1 = very low · 5 = very high</small></label>
          <label htmlFor="wellness-energy">Energy level <strong>{energy}/5</strong><input id="wellness-energy" type="range" min="1" max="5" value={energy} onChange={event => { setEnergy(event.target.value); setSaved(false); }} /><small>1 = very low · 5 = very high</small></label>
        </div>

        <label htmlFor="wellness-intention">One thing I want to focus on today</label>
        <textarea id="wellness-intention" rows="2" maxLength="300" value={intention} onChange={event => { setIntention(event.target.value); setSaved(false); }} placeholder="For example: take things one step at a time..." />
        <label htmlFor="wellness-note">A note about my day (optional)</label>
        <textarea id="wellness-note" rows="3" maxLength="600" value={note} onChange={event => { setNote(event.target.value); setSaved(false); }} placeholder="Write anything you would like to remember about today..." />
        <div className="wellness-save-row"><span>{intention.length}/300 · {note.length}/600</span><button type="submit" disabled={!mood}>Save today's check-in</button></div>
        {saved && <div className="wellness-saved-summary" role="status" aria-live="polite"><div className="wellness-saved-summary-heading"><span aria-hidden="true">✓</span><strong>{memberId && cloudStatus === 'connected' ? "Today's check-in is saved to your private member account" : "Today's check-in is saved on this device"}</strong></div><p><strong>Feeling:</strong> {selectedMood?.emoji} {selectedMood?.label}</p><p><strong>Stress:</strong> {stress}/5 · <strong>Energy:</strong> {energy}/5</p></div>}
        {storageError && <p className="wellness-storage-error" role="alert">Your browser could not save this check-in. Check available device storage and try again.</p>}
        {cloudError && <p className="wellness-storage-error" role="alert">{cloudError}</p>}
        {memberId && cloudStatus === 'syncing' && <p className="wellness-dashboard-privacy" role="status">Connecting your private check-ins to your member account…</p>}
        {memberId && cloudStatus === 'connected' && <p className="wellness-dashboard-privacy" role="status">Your check-ins are synced to your private member account.</p>}
      </form>

      <div className="wellness-practice-card nervous-system-card">
        <h3>Current State Check-in</h3>
        <p>Where does your body and mind feel right now? Choose the option that feels closest. There is no wrong answer.</p>
        <div className="wellness-mood-options" role="group" aria-label="Choose your current state">
          {nervousOptions.map(option => <button key={option.value} type="button" className={nervousState === option.value ? "wellness-mood-option selected" : "wellness-mood-option"} onClick={() => chooseNervousState(option.value)} aria-pressed={nervousState === option.value}><span aria-hidden="true">{option.symbol}</span><span>{option.label}<small>{option.detail}</small></span></button>)}
        </div>
        {nervousState && <div className="wellness-kind-message" role="status"><strong>Your 30-second reset:</strong> If it feels comfortable, let your shoulders soften. Breathe in gently, then breathe out slowly. Repeat at your own pace. You can stop whenever you wish.</div>}
      </div>

      <section className="wellness-practice-card growth-journey-card" aria-labelledby="growth-journey-title">
        <div className="wellness-practice-heading">
          <div><h3 id="growth-journey-title">My Growth Journey</h3><p>Every step forward deserves to be recognized.</p></div>
          <strong>{milestones.length} {milestones.length === 1 ? 'milestone' : 'milestones'}</strong>
        </div>
        <form className="growth-journey-form" onSubmit={addMilestone}>
          <label htmlFor="growth-milestone-title">Name a milestone or personal victory</label>
          <input id="growth-milestone-title" type="text" maxLength="100" value={milestoneTitle} onChange={event => setMilestoneTitle(event.target.value)} placeholder="For example: I asked for the support I needed" />
          <label htmlFor="growth-milestone-note">Why does this matter to me? (optional)</label>
          <textarea id="growth-milestone-note" rows="2" maxLength="300" value={milestoneNote} onChange={event => setMilestoneNote(event.target.value)} placeholder="Add a few words about this moment..." />
          <button type="submit" disabled={!milestoneTitle.trim()}>Save milestone</button>
        </form>
        {milestones.length ? <ol className="growth-journey-timeline">{milestones.map(item => <li key={item.id}>
          <span className="growth-journey-marker" aria-hidden="true">✦</span>
          <div className="growth-journey-entry"><div><strong>{item.title}</strong><time dateTime={item.date}>{new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time></div>
          {item.note && <p>{item.note}</p>}</div>
          <button type="button" className="growth-planner-delete" onClick={() => deleteMilestone(item.id)} aria-label={`Delete milestone: ${item.title}`}>Delete</button>
        </li>)}</ol> : <p className="wellness-history-empty">Your journey starts with one moment you choose to recognize.</p>}
        <p className="wellness-dashboard-privacy">Milestones are saved only in this browser on this device. They are not yet synced to a member account.</p>
      </section>

      <section className="wellness-practice-card growth-planner-card" aria-labelledby="growth-planner-title">
        <div className="wellness-practice-heading">
          <div><h3 id="growth-planner-title">Daily Growth Planner</h3><p>Choose your priorities. Make room for progress.</p></div>
          <strong>{plannerTasks.filter(task => task.done).length}/{plannerTasks.length} done</strong>
        </div>
        <div className="wellness-practice-progress" aria-label={`${plannerTasks.filter(task => task.done).length} of ${plannerTasks.length} planner tasks completed`}>
          <span style={{ width: `${plannerTasks.length ? (plannerTasks.filter(task => task.done).length / plannerTasks.length) * 100 : 0}%` }} />
        </div>
        <form className="growth-planner-form" onSubmit={addPlannerTask}>
          <label htmlFor="growth-planner-task">Add a priority or goal</label>
          <input id="growth-planner-task" type="text" maxLength="120" value={plannerTitle} onChange={event => setPlannerTitle(event.target.value)} placeholder="What would you like to accomplish?" />
          <label htmlFor="growth-planner-due">Completion date</label>
          <input id="growth-planner-due" type="date" min={getToday()} value={plannerDue} onChange={event => setPlannerDue(event.target.value)} />
          <button type="submit" disabled={!plannerTitle.trim()}>Add to my planner</button>
        </form>
        {plannerTasks.length ? <ul className="growth-planner-list">{plannerTasks.map(task => <li key={task.id} className={task.done ? 'growth-planner-task is-complete' : 'growth-planner-task'}>
          <label><input type="checkbox" checked={Boolean(task.done)} onChange={() => togglePlannerTask(task.id)} /><span><strong>{task.title}</strong><small>Due {new Date(`${task.due}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</small></span></label>
          <button type="button" className="growth-planner-delete" onClick={() => deletePlannerTask(task.id)} aria-label={`Delete ${task.title}`}>Delete</button>
        </li>)}</ul> : <p className="wellness-history-empty">Your priorities will appear here. Start with one small, meaningful step.</p>}
        <p className="wellness-dashboard-privacy">Planner items are saved in this browser on this device only. They are not synced to a member account yet.</p>
      </section>

      <div className="wellness-practice-card daily-promises-card">
        <div className="wellness-practice-heading"><div><h3>Today's Promises</h3><p>Small steps. Big change.</p></div><strong>{promiseItems.filter(item => promises[item]).length}/2</strong></div>
        <ul>{promiseItems.map(item => <li key={item}><label><input type="checkbox" checked={Boolean(promises[item])} onChange={() => togglePromise(item)} /><span>{item}</span></label></li>)}</ul>
        <p className="wellness-dashboard-privacy">Integrity is built one promise at a time.</p>
      </div>

      <div className="wellness-practice-card">
        <div className="wellness-practice-heading"><div><h3>Small steps for today</h3><p>Choose only what feels realistic and comfortable.</p></div><strong>{completedCount}/{practices.length}</strong></div>
        <div className="wellness-practice-progress" aria-label={`${completedCount} of ${practices.length} practices completed`}><span style={{ width: `${(completedCount / practices.length) * 100}%` }} /></div>
        <ul>{practices.map(item => <li key={item}><label><input type="checkbox" checked={Boolean(checked[item])} onChange={() => togglePractice(item)} /><span>{item}</span></label></li>)}</ul>
      </div>

      <form className="wellness-practice-card evening-alignment-card" onSubmit={saveEveningReflection}>
        <h3>Evening Alignment</h3>
        <p>Take a moment to notice the choices you made today. You can be honest with yourself and still be kind to yourself.</p>
        <label htmlFor="evening-alignment-reflection">Where did I choose comfort over truth today, and what is one kind, honest step I can take tomorrow?</label>
        <textarea id="evening-alignment-reflection" rows="4" maxLength="1200" value={eveningReflection} onChange={event => { setEveningReflection(event.target.value); setReflectionSaved(false); }} placeholder="Write a few words for yourself..." />
        <div className="wellness-save-row"><span>{eveningReflection.length}/1200</span><button type="submit">Save evening reflection</button></div>
        {reflectionSaved && <p className="wellness-kind-message" role="status">Your reflection is saved on this device.</p>}
        {reflectionError && <p className="wellness-storage-error" role="alert">Your browser could not save this reflection. Please try again.</p>}
        <p className="wellness-dashboard-privacy">This reflection stays in this browser on this device. It is not synced to an account or sent to Integrity Rising. Avoid writing identifying or highly sensitive information, especially on a shared device.</p>
      </form>

      <div className="wellness-history-card">
        <div className="wellness-practice-heading"><div><h3>My recent check-ins</h3><p>Your latest seven saved entries.</p></div><strong>{history.length} saved</strong></div>
        {recentHistory.length ? <ul className="wellness-history-list">{recentHistory.map(entry => { const entryMood = moods.find(item => item.value === entry.mood); return <li key={entry.date}><div><strong>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</strong><span>{entryMood?.emoji} {entryMood?.label || 'Check-in'}</span></div><small>Stress {entry.stress ?? '—'}/5 · Energy {entry.energy ?? '—'}/5</small>{entry.intention && <p>{entry.intention}</p>}</li>; })}</ul> : <p className="wellness-history-empty">Your saved check-ins will appear here after your first entry.</p>}
        {history.length > 0 && <button type="button" className="wellness-clear-history" onClick={clearHistory}>Clear my saved check-ins</button>}
      </div>

      <div className="wellness-affirmation"><span aria-hidden="true">✦</span><p>“I can move forward at my own pace. Small steps still count.”</p><small>Today's reminder from Integrity Rising</small></div>
      <p className="wellness-dashboard-privacy">Privacy: when you are signed in, daily check-ins are stored under your member account and protected by owner-only database access. A local browser copy is also kept as a fallback. When signed out, entries remain on this device only. Anyone with access to this browser profile may be able to view its local copy. Avoid entering identifying or highly sensitive details, especially on a shared device. This tool is for general wellness support, not diagnosis or emergency care.</p>
    </section>
  );
}

export default PersonalWellnessDashboard;
