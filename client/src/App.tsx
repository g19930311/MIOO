import { useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Create from './pages/Create';
import Gift from './pages/Gift';
import Admin from './pages/Admin';
import { fetchContent, type SiteContent } from './api';

export type View = 'home' | 'create' | 'gift' | 'admin';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [content, setContent] = useState<SiteContent | null>(null);

  useEffect(() => {
    fetchContent().then(setContent);
  }, [view]);

  function go(v: View) {
    setView(v);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="min-h-screen">
      <Header view={view} go={go} />
      <main>
        {view === 'home' && <Home content={content} go={go} />}
        {view === 'create' && <Create />}
        {view === 'gift' && <Gift />}
        {view === 'admin' && <Admin />}
      </main>
      <Footer go={go} />
    </div>
  );
}
