import useStore from './store';
import LoginScreen from './components/LoginScreen';
import HomeScreen from './components/HomeScreen';
import SessionScreen from './components/SessionScreen';
import SummaryScreen from './components/SummaryScreen';
import ProgressScreen from './components/ProgressScreen';
import SettingsScreen from './components/SettingsScreen';

export default function App() {
  const { screen, currentUser } = useStore();

  if (!currentUser) return <LoginScreen />;

  switch (screen) {
    case 'home': return <HomeScreen />;
    case 'session': return <SessionScreen />;
    case 'summary': return <SummaryScreen />;
    case 'progress': return <ProgressScreen />;
    case 'settings': return <SettingsScreen />;
    default: return <HomeScreen />;
  }
}
