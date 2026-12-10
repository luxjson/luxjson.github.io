import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import useCursor from '../hooks/useCursor';
import useThemeLang from '../hooks/useThemeLang';
import Header from '../components/Header';
import ContactModal from '../components/ContactModal';
import { createT } from '../utils/translations';
import '../assets/styles/luxjson.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { theme, language, toggleTheme, toggleLanguage } = useThemeLang();
  const t = createT(language);
  useCursor();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(username, password);
      if (result.success) {
        navigate('/admin');
      } else {
        setError(result.message || t('loginFailed'));
      }
    } catch {
      setError(t('loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sohub-root">
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        language={language}
        toggleLanguage={toggleLanguage}
        t={t}
        onChatOpen={() => setIsChatOpen(true)}
        homeLink="link"
        showWorkLink={false}
      />

      <main id="main-content">
        <section className="sh-work">
          <div className="sh-container">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="sh-description-text"
              style={{ maxWidth: 900, textAlign: 'center', margin: '0 auto' }}
            >
              {language === 'pt' ? 'LOGIN' : 'SIGN IN'}
            </motion.h1>

            <motion.form
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              onSubmit={handleSubmit}
              className="sh-modal-form"
              style={{ maxWidth: 480, margin: '64px auto 0' }}
            >
              <div className="sh-input-group">
                <label className="fix" htmlFor="login-user">{t('loginUsername')}</label>
                <input
                  type="text"
                  id="login-user"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="admin"
                  required
                  autoComplete="username"
                />
              </div>

              <div className="sh-input-group">
                <label className="fix" htmlFor="login-pass">{t('loginPassword')}</label>
                <input
                  type="password"
                  id="login-pass"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div className="sh-modal-fallback" role="alert">
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="sh-submit-pill" disabled={loading}>
                <span>{loading ? t('loginSubmitting') : t('loginSubmit')}</span>
                <span className="sh-circle-icon" aria-hidden="true">
                  <ArrowRight size={18} />
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="sh-modal-btn-secondary"
                style={{ width: 'fit-content' }}
              >
                {t('loginBackHome')}
              </button>
            </motion.form>
          </div>
        </section>
      </main>

      <ContactModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        t={t}
        language={language}
      />
    </div>
  );
}
