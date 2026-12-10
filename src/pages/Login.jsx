import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { LiaFlagUsaSolid } from 'react-icons/lia';
import { GiBrazilFlag } from 'react-icons/gi';
import { useAuth } from '../hooks/useAuth';
import useCursor from '../hooks/useCursor';
import useThemeLang from '../hooks/useThemeLang';
import { createT } from '../utils/translations';
import '../assets/styles/admin.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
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
    <main className="sh-login-page">
      <div className="sh-login-controls" aria-label="Login preferences">
        <button
          type="button"
          className="sh-login-control"
          onClick={toggleTheme}
          aria-label={t('themeToggle')}
          title={t('themeToggle')}
        >
          {theme === 'light' ? <Moon size={20} strokeWidth={2.3} /> : <Sun size={20} strokeWidth={2.3} />}
        </button>
        <button
          type="button"
          className="sh-login-control"
          onClick={toggleLanguage}
          aria-label={t('languageToggle')}
          title={t('languageToggle')}
        >
          {language === 'pt'
            ? <GiBrazilFlag className="sh-lang-flag-img" size={21} />
            : <LiaFlagUsaSolid className="sh-lang-flag-img" size={21} />}
        </button>
      </div>

      <div className="sh-login-wrapper">
        <div className="sh-login-left">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="sh-login-card"
            aria-labelledby="login-title"
          >
            <div className="sh-login-header">
              <img src="/favicon.png" className="sh-login-logo-icon" alt="" />
              <h1 id="login-title">luxjson</h1>
              <p>{t('loginSubtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="sh-login-form">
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

              {error && <div className="sh-login-error" role="alert">{error}</div>}

              <button type="submit" className="sh-login-btn" disabled={loading}>
                {loading ? t('loginSubmitting') : t('loginSubmit')}
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="sh-btn-secondary sh-login-home"
              >
                {t('loginBackHome')}
              </button>
            </form>
          </motion.section>
        </div>
      </div>
    </main>
  );
}
