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
  { key: 'published', label: 'Posts Publicados', icon: BookOpen },
  { key: 'views', label: 'Visualizações', icon: Eye },
  { key: 'posts', label: 'Total de Posts', icon: FileText },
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

    setLoading(true);
    setLoadError(false);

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

  if (loading) return <div className="sh-loading">Carregando...</div>;

  if (loadError) {
    return (
      <div className="sh-empty-state" role="alert">
        <FileText size={28} strokeWidth={2} aria-hidden="true" />
        <p>Não foi possível carregar os dados da dashboard.</p>
        <button
          type="button"
          className="sh-modal-btn-secondary"
          onClick={() => setRetryKey((value) => value + 1)}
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
      className="sh-dashboard-home"
    >
      <motion.div variants={itemVariants} className="sh-dashboard-stats">
        {STAT_CONFIG.map(({ key, label, icon: Icon }) => (
          <article key={key} className="sh-stat-card">
            <Icon size={24} strokeWidth={2} style={{ marginBottom: 8, opacity: 0.7 }} />
            <h3 className="fix">{Number(stats?.[key] ?? 0).toLocaleString('pt-BR')}</h3>
            <p>{label}</p>
          </article>
        ))}
      </motion.div>

      <motion.section variants={itemVariants} className="sh-recent-posts">
        <h2>Posts Recentes</h2>
        {recentPosts.length === 0 ? (
          <div className="sh-empty-state">
            <FileText size={28} strokeWidth={2} aria-hidden="true" />
            <p>Nenhum post encontrado.</p>
          </div>
        ) : (
          <div className="sh-table-wrapper" style={{ marginTop: 20 }}>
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
      </motion.section>
    </motion.div>
  );
}
