import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Download,
  Heart,
  MessageCircle,
  Palette,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';

import Header from '../components/Header';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import InfoDrawer from '../components/InfoDrawer';
import useCursor from '../hooks/useCursor';
import useThemeLang from '../hooks/useThemeLang';
import { createT } from '../utils/translations';
import { API_BASE_URL } from '../services/api';
import '../assets/styles/luxjson.css';

const iconBase = { strokeWidth: 2.2, 'aria-hidden': true };
const APP_REPOSITORY_URL = 'https://github.com/luxjson/luxjson-app';

const featureItems = [
  { icon: Smartphone, title: 'androidFeatureNative', description: 'androidFeatureNativeDesc' },
  { icon: Users, title: 'androidFeatureCommunity', description: 'androidFeatureCommunityDesc' },
  { icon: BookOpen, title: 'androidFeatureProjects', description: 'androidFeatureProjectsDesc' },
  { icon: Palette, title: 'androidFeaturePersonalize', description: 'androidFeaturePersonalizeDesc' },
  { icon: ShieldCheck, title: 'androidFeatureUpdates', description: 'androidFeatureUpdatesDesc' },
];

function formatCommunityDate(value, language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(language === 'pt' ? 'pt-BR' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function CommunityCard({ post, language, t }) {
  const author = String(post.author_name || '').trim() || t('androidCommunityAuthor');
  const content = String(post.content || '').trim();
  const likes = Number.isFinite(Number(post.likes_count)) ? Math.max(0, Number(post.likes_count)) : 0;

  return (
    <article className="sh-project-card sh-community-preview-card">
      <div className="sh-project-card-inner">
        <div className="sh-project-card-content">
          <div className="sh-project-card-header">
            <h3 className="sh-project-card-title">{author}</h3>
            <span className="sh-community-preview-date">
              {formatCommunityDate(post.created_at, language)}
            </span>
          </div>
          <p className="sh-community-preview-content">
            {content.length > 320 ? content.slice(0, 320) + '…' : content}
          </p>
          <div className="sh-project-card-meta">
            <span><Heart {...iconBase} size={16} /> {likes} {t('androidLikes')}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function AndroidApp() {
  const { theme, language, toggleTheme, toggleLanguage } = useThemeLang();
  const t = createT(language);
  useCursor();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetch(API_BASE_URL + '/community/posts?limit=3&offset=0', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Community request failed.');
        const payload = await response.json();
        if (payload?.success !== true || !Array.isArray(payload.posts)) {
          throw new Error('Community response has an unexpected shape.');
        }
        if (active) setPosts(payload.posts.slice(0, 3));
      })
      .catch((error) => {
        if (active && error?.name !== 'AbortError') {
          setPosts([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [retryKey]);

  return (
    <div className="sohub-root selection:bg-black selection:text-white">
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
        <section className="sh-hero" style={{ minHeight: '60vh' }}>
          <div className="sh-hero-container">
            <div className="sh-hero-text">
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="sh-section-tag fix"
              >
                {t('androidTag')}
              </motion.p>
              <motion.h1
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="sh-giant-title-1"
                style={{ fontSize: 'clamp(66px, 12vw, 190px)' }}
              >
                {t('androidTitle')}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="sh-hero-sub fix"
              >
                {t('androidSubtitle')}
              </motion.p>
              <motion.a
                href={APP_REPOSITORY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sh-modal-btn-primary sh-banner-btn sh-android-inline-action"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
              >
                <Download {...iconBase} size={18} /> {t('androidDownload')}
              </motion.a>
            </div>
            <div className="sh-hero-render">
              <Smartphone
                {...iconBase}
                className="sh-float-icon"
                size="15vw"
                style={{ width: '15vw', height: '15vw' }}
              />
            </div>
          </div>
        </section>

        <section className="sh-work">
          <div className="sh-container">
            <span className="sh-section-tag fix">{t('androidTag')}</span>
            <h2 className="sh-description-text">{t('androidFeaturesTitle')}</h2>
            <p className="sh-banner-desc">{t('androidFeaturesDesc')}</p>

            <div className="sh-projects-grid">
              {featureItems.map((feature, index) => {
                const FeatureIcon = feature.icon;
                return (
                  <motion.article
                    key={feature.title}
                    className="sh-project-card sh-android-feature"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: index * 0.05, duration: 0.4 }}
                  >
                    <div className="sh-project-card-content">
                      <span className="sh-android-feature-icon">
                        <FeatureIcon {...iconBase} size={23} />
                      </span>
                      <h3 className="sh-project-card-title">{t(feature.title)}</h3>
                      <p className="sh-project-card-desc">{t(feature.description)}</p>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="sh-work">
          <div className="sh-container">
            <span className="sh-section-tag fix">{t('androidCommunityTitle')}</span>
            <h2 className="sh-description-text">{t('androidCommunityDesc')}</h2>

            <div className="sh-projects-grid" aria-live="polite">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="sh-project-skeleton sh-community-preview-card">
                    <div className="sh-skeleton-content">
                      <div className="sh-skeleton-title" />
                      <div className="sh-skeleton-desc" />
                      <div className="sh-skeleton-tags" />
                    </div>
                  </div>
                ))
              ) : loadError ? (
                <div className="sh-empty-state" role="status">
                  <MessageCircle {...iconBase} size={28} />
                  <p>{t('androidCommunityError')}</p>
                  <button
                    type="button"
                    className="sh-modal-btn-primary sh-banner-btn sh-android-retry"
                    onClick={() => {
                      setLoading(true);
                      setLoadError(false);
                      setRetryKey((value) => value + 1);
                    }}
                  >
                    {t('androidCommunityRetry')}
                  </button>
                </div>
              ) : posts.length === 0 ? (
                <div className="sh-empty-state" role="status">
                  <MessageCircle {...iconBase} size={28} />
                  <p>{t('androidCommunityEmpty')}</p>
                </div>
              ) : (
                posts.map((post) => (
                  <CommunityCard
                    key={post.id}
                    post={post}
                    language={language}
                    t={t}
                  />
                ))
              )}
            </div>
          </div>
        </section>

        <section className="sh-app-banner">
          <div className="sh-container">
            <img
              src="https://luxjson.is-a.dev/favicon.png"
              className="sh-banner-logo"
              alt="luxjson"
              loading="lazy"
            />
            <div className="sh-banner-content">
              <h2 className="sh-banner-title">{t('androidDownloadTitle')}</h2>
              <p className="sh-banner-desc">{t('androidDownloadDesc')}</p>
              <a
                href={APP_REPOSITORY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sh-modal-btn-primary sh-banner-btn"
              >
                <ArrowRight {...iconBase} size={18} /> {t('androidDownloadLatest')}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer t={t} user={null} onInfoOpen={() => setIsInfoOpen(true)} />

      <ContactModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        t={t}
        language={language}
      />
      <InfoDrawer
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        t={t}
        user={null}
      />
    </div>
  );
}
