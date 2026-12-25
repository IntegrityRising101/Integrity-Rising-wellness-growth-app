import './App.css';
import ProtectedRoute from './components/ProtectedRoute';
import heroImage from './assets/file_0000000007a88212aad3fe441a39b1c3.png';
import QuickExitButton from './components/QuickExitButton';
import IncidentVault from './components/IncidentVault';
import PersonalSafetyPlan from './components/PersonalSafetyPlan';
import StateResourceDirectory from './components/StateResourceDirectory';
import MentalHealthServices from './components/MentalHealthServices';
import LocalSupportFinder from './components/LocalSupportFinder';
import AIPrivacyNotice from './components/AIPrivacyNotice';
import AIHub from './components/AIHub';
import WellnessAI from './components/WellnessAI';
import GuidedWellnessPractices from './components/GuidedWellnessPractices';
import SelfReflectionCheck from './components/SelfReflectionCheck';
import WellnessChat from './components/WellnessChat';
import WomensWellness from './components/WomensWellness';
import CommunityDiscussions from './components/CommunityDiscussions';
import CommunityChatRooms from './components/CommunityChatRooms';
import CommunityResourceLibrary from './components/CommunityResourceLibrary';
import Academy from './components/Academy';
import PersonalWellnessDashboard from './components/PersonalWellnessDashboard';
import MoodTracker from './components/MoodTracker';
import GoalCenter from './components/GoalCenter';
import MemberAccount from './components/MemberAccount';
import MemberDirectory from './components/MemberDirectory';
import MemberPersonalization from './components/MemberPersonalization';
import ModerationDashboard from './components/ModerationDashboard';
import AppDirectory from './components/AppDirectory';
import ResourceMaintenanceNotice from './components/ResourceMaintenanceNotice';
import MotivationForTheWeek from './components/MotivationForTheWeek';
import GratitudeJournal from './components/GratitudeJournal';
import PrivateJournal from './components/PrivateJournal';
import StressReliefCenter from './components/StressReliefCenter';
import AchievementCenter from './components/AchievementCenter';
import ThirtyDayChallenge from './components/ThirtyDayChallenge';
import SectionArtwork from './components/SectionArtwork';
import GrowthProgressCenter from './components/GrowthProgressCenter';
import MyDay from './components/MyDay';
import WellnessQuiz from './components/WellnessQuiz';

const navigation = [
  { label: 'Home', target: 'home', icon: '⌂' },
  { label: 'My Account', target: 'account', icon: '◎' },
  { label: 'Community', target: 'community', icon: '♡' },
  { label: 'Wellness', target: 'wellness', icon: '✦' },
  { label: 'Personalization', target: 'personalization', icon: '⚙' },
  { label: 'My Growth', target: 'growth', icon: '↗' },
  { label: 'Academy', target: 'academy', icon: '▤' },
  { label: 'Safety', target: 'safety', icon: '＋' },
];

function SectionHeading({ kicker, title, description }) {
  return (
    <div className="section-intro app-section-heading">
      <p className="section-kicker">{kicker}</p>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

const homeCards = [
  { title: 'My Personal Dashboard', description: 'Your daily check-in, goals, encouragement, and progress.', target: 'dashboard', icon: '⌂', tone: 'gold' },
  { title: 'AI Hub', description: 'Explore ChatGPT, Gemini, Grok, Meta AI, DeepSeek, Manus, and more.', target: 'ai-hub', icon: '✧', tone: 'teal', featured: true },
  { title: 'Wellness & Support', description: 'Mood tracking, guided practices, stress support, and women’s wellness.', target: 'wellness', icon: '♡', tone: 'rose' },
  { title: 'Community', description: 'Join supportive chat rooms, discussions, and member connections.', target: 'community', icon: '◎', tone: 'teal' },
  { title: 'Integrity Rising Academy', description: 'Learn, grow, heal, and rise through courses and learning tools.', target: 'academy', icon: '▤', tone: 'gold' },
  { title: 'Safety & Resources', description: 'Find crisis contacts, local services, safety planning, and support.', target: 'safety', icon: '＋', tone: 'rose' },
];

function App() {
  return (
    <div className="app-container">
      <header className="app-header" id="top">
        <div className="header-account-action">
          <a href="#account">Sign In / My Account <span aria-hidden="true">→</span></a>
        </div>
        <img className="brand-hero-image" src={heroImage} alt="Integrity Rising brand artwork" />
        <p className="brand-eyebrow">THE INTEGRITY MOVEMENT</p>
        <h1>Integrity Rising</h1>
        <p className="brand-app-name">THE WELLNESS &amp; GROWTH APP</p>
        <p className="brand-slogan">United by Truth, Driven by Purpose</p>
        <p className="brand-welcome">A supportive place to learn, grow, heal, and rise — at your own pace.</p>
      </header>

      <nav className="main-navigation" aria-label="Main navigation">
        {navigation.map((item) => (
          <a key={item.target} href={`#${item.target}`}>
            <span className="nav-icon" aria-hidden="true">{item.icon}</span>
            {item.label}
          </a>
        ))}
      </nav>

      <main className="app-main" id="home">
        <section className="community-section welcome-section">
          <p className="section-kicker">WELCOME TO YOUR SPACE</p>
          <h2>Your next step starts here.</h2>
          <p>Build healthy habits, find practical support, learn new skills, and connect with a community rooted in respect and accountability.</p>
          <div className="welcome-actions">
            <a href="#growth">Explore my growth <span aria-hidden="true">→</span></a>
            <a href="#community">Find your community <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section className="home-feature-section" aria-labelledby="home-feature-title">
          <div className="home-feature-heading">
            <p className="section-kicker">EXPLORE YOUR SPACE</p>
            <h2 id="home-feature-title">Where would you like to go?</h2>
            <p>Choose a space to get started. Your tools and resources are organized into clear sections.</p>
          </div>
          <div className="home-feature-grid">
            {homeCards.map((card) => (
              <a
                className={`home-feature-card home-feature-card-${card.tone}${card.featured ? ' home-feature-card-featured' : ''}`}
                href={`#${card.target}`}
                key={card.target}
              >
                <span className="home-feature-icon" aria-hidden="true">{card.icon}</span>
                <span className="home-feature-card-title">{card.title}</span>
                <span className="home-feature-card-description">{card.description}</span>
                <span className="home-feature-card-link">Explore <span aria-hidden="true">→</span></span>
              </a>
            ))}
          </div>
        </section>

        <section id="dashboard" className="app-area dashboard-area">
          <ProtectedRoute title="Your personal dashboard">
          <SectionHeading kicker="YOUR PERSONAL HOME" title="Welcome to Your Personal Dashboard" description="Your daily check-in, encouragement, goals, and next steps—all in one place." />
          <div className="dashboard-quick-actions" aria-label="Dashboard shortcuts">
            <a href="#community"><span aria-hidden="true">♡</span><strong>Community</strong><small>Find a room, connect, and feel supported.</small></a>
            <a href="#wellness"><span aria-hidden="true">✦</span><strong>Wellness Center</strong><small>Explore tools and practices for well-being.</small></a>
            <a href="#academy"><span aria-hidden="true">▤</span><strong>Academy</strong><small>Learn new skills at your own pace.</small></a>
            <a href="#safety"><span aria-hidden="true">＋</span><strong>Safety &amp; Support</strong><small>Find resources and practical support.</small></a>
          </div>
          <MotivationForTheWeek />
          <MyDay />
          <AppDirectory />
          </ProtectedRoute>
        </section>

        <section id="growth" className="app-area">
          <ProtectedRoute title="My Growth">
          <SectionHeading kicker="YOUR JOURNEY, YOUR PACE" title="My Growth" description="Set meaningful goals, track your progress, celebrate milestones, and save the resources that support your next chapter." />
          <GrowthProgressCenter />
          <GoalCenter />
          <GratitudeJournal />
          <AchievementCenter />
          <ThirtyDayChallenge />
          </ProtectedRoute>
        </section>

        <section id="account" className="app-area account-area">
          <SectionHeading kicker="MAKE THIS SPACE YOURS" title="My Account" description="Sign in, manage your member profile, or create an account." />
          <MemberAccount />
        </section>

        <section id="community" className="app-area">
          <ProtectedRoute title="Community">
          <SectionHeading kicker="CONNECT & BELONG" title="Community" description="Find your people, join a topic-based room, share encouragement, and grow together with respect." />
          <SectionArtwork variant="community" />
          <CommunityChatRooms />
          <CommunityDiscussions />
          <MemberDirectory />
          <CommunityResourceLibrary />
          <ModerationDashboard />
          </ProtectedRoute>
        </section>

        <section id="wellness" className="app-area">
          <ProtectedRoute title="Wellness Center">
          <SectionHeading kicker="CARE FOR YOUR WHOLE SELF" title="Wellness Center" description="Explore supportive tools for emotional wellness, reflection, stress relief, and everyday growth." />
          <SectionArtwork variant="wellness" />
          <div id="personalization" className="wellness-personalization-entry">
            <MemberPersonalization />
          </div>
          <div id="ai-hub" className="wellness-ai-hub-entry">
            <AIHub />
          </div>
          <AIPrivacyNotice />
          <PersonalWellnessDashboard />
          <MoodTracker />
          <GuidedWellnessPractices />
          <StressReliefCenter />
          <SelfReflectionCheck />
          <PrivateJournal />
          <WomensWellness />
          <WellnessAI />
          <WellnessChat />
          </ProtectedRoute>
        </section>

        <section id="academy" className="app-area">
          <ProtectedRoute title="Integrity Rising Academy">
          <SectionHeading kicker="LEARN • GROW • HEAL • RISE" title="Integrity Rising Academy" description="Build knowledge, strengthen life skills, and keep moving toward the legacy you want to create." />
          <SectionArtwork variant="academy" />
          <Academy />
          <WellnessQuiz />
          </ProtectedRoute>
        </section>

        <section id="safety" className="safety-section app-area">
          <QuickExitButton />
          <SectionHeading kicker="YOU DESERVE SUPPORT" title="Safety &amp; Support" description="Find crisis contacts, mental health resources, domestic violence support, recovery services, and practical safety tools. If a device may be monitored, consider using a safer device before viewing sensitive information." />
          <SectionArtwork variant="safety" />
          <ResourceMaintenanceNotice />
          <MentalHealthServices />
          <StateResourceDirectory />
          <LocalSupportFinder />
          <PersonalSafetyPlan />
          <IncidentVault />
        </section>


      </main>

      <footer className="app-footer">
        <a href="#top" className="back-to-top">Back to top ↑</a>
        <p>Integrity Rising | The Integrity Movement</p>
        <p>United by Truth, Driven by Purpose</p>
        <p className="footer-note">This app provides educational and peer-support tools. It is not a substitute for emergency services, professional mental health care, or individualized safety planning.</p>
      </footer>
    </div>
  );
}

export default App;
