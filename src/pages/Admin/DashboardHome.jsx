import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { motion } from 'framer-motion';
import { FileText, Eye, BookOpen, RefreshCw } from 'lucide-react';
import useCursor from '../../hooks/useCursor';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const STAT_CONFIG = [
  { key: 'published', label: 'Posts publicados', icon: BookOpen },
  { key: 'views', label: 'Visualizações', icon: Eye },
  { key: 'posts', label: 'Total de posts', icon: FileText },
];

export default function DashboardHome() {
  const { api } = useAuth();
  useCursor();

  const [stats, setStats] = useState({ posts: 0, views: 0, published: 0 });
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.all([
      api.get('/blog/stats', { signal: controller.signal }),
      api.get('/blog/posts?limit=5&publishedOnly=false', { signal: controller.signal }),
    ])
      .then(([statsRes, postsRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setRecentPosts(Array.isArray(postsRes.data?.posts) ? postsRes.data.posts : []);
      })
      .catch((error) => {
        if (!active || error?.code === 'ERR_CANCELED') return;
        console.error('Erro ao carregar dados:', error);
        setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [api, retryKey]);

  if (loading) {
    return (
      <div className="sh-projects-grid" aria-label="Carregando dashboard" aria-busy="true">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="sh-project-skeleton">
            <div className="sh-skeleton-content">
              <div className="sh-skeleton-title" />
              <div className="sh-skeleton-desc" />
              <div className="sh-skeleton-tags" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="sh-empty-state" role="alert">
        <FileText size={28} strokeWidth={2} aria-hidden="true" />
        <p>Não foi possível carregar os dados da dashboard.</p>
        <button
          type="button"
          className="sh-modal-btn-secondary"
          onClick={() => {
            setLoading(true);
            setLoadError(false);
            setRetryKey((value) => value + 1);
          }}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.section
        variants={itemVariants}
        className="sh-projects-grid"
        aria-label="Estatísticas do blog"
        style={{ marginTop: 0 }}
      >
        {STAT_CONFIG.map(({ key, label, icon: Icon }) => (
          <article key={key} className="sh-project-card" style={{ cursor: 'default' }}>
            <div className="sh-project-card-content">
              <div className="sh-project-card-header">
                <Icon size={22} strokeWidth={2} aria-hidden="true" />
              </div>
              <h2
                className="sh-giant-title"
                style={{ fontSize: 'clamp(40px, 5vw, 68px)', letterSpacing: '-2px', lineHeight: 1 }}
              >
                {Number(stats?.[key] ?? 0).toLocaleString('pt-BR')}
              </h2>
              <p className="sh-project-card-desc">{label}</p>
            </div>
          </article>
        ))}
      </motion.section>

      <motion.section
        variants={itemVariants}
        className="sh-project-card"
        style={{ marginTop: 48, cursor: 'default' }}
      >
        <div className="sh-project-card-content">
          <h2 className="sh-project-card-title">Posts recentes</h2>
          {recentPosts.length === 0 ? (
            <div className="sh-empty-state">
              <FileText size={28} strokeWidth={2} aria-hidden="true" />
              <p>Nenhum post encontrado.</p>
            </div>
          ) : (
            <div className="sh-table-wrapper">
              <table className="sh-table">
                <thead>
                  <tr>
                    <th scope="col">Título</th>
                    <th scope="col">Status</th>
                    <th scope="col">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPosts.map((post) => {
                    const date = new Date(post.created_at);
                    return (
                      <motion.tr
                        key={post.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <td>{post.title}</td>
                        <td>
                          <span className={`sh-status-badge ${post.published ? 'published' : 'draft'}`}>
                            {post.published ? 'Publicado' : 'Rascunho'}
                          </span>
                        </td>
                        <td className="fix">
                          {Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('pt-BR')}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.section>
    </motion.div>
  );
}
