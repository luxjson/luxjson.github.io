import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { motion } from 'framer-motion';
import { FileText, Eye, BookOpen, RefreshCw } from 'lucide-react';
import useCursor from '../../hooks/useCursor';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { y: 16, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const STAT_CONFIG = [
  { key: 'published', label: 'Posts publicados', icon: BookOpen, description: 'Disponíveis no blog' },
  { key: 'views', label: 'Visualizações', icon: Eye, description: 'Acessos contabilizados' },
  { key: 'posts', label: 'Total de posts', icon: FileText, description: 'Publicações e rascunhos' },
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
        console.error('Erro ao carregar dados da dashboard:', error);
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

  if (loading) return <div className="sh-loading" role="status">Carregando...</div>;

  if (loadError) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="sh-dashboard-error"
        role="alert"
      >
        <span className="fix">Não foi possível carregar</span>
        <h2>Os dados da dashboard não estão disponíveis.</h2>
        <p>Verifique a conexão e tente novamente. Nenhuma métrica foi substituída por valores fictícios.</p>
        <button
          type="button"
          className="sh-btn-primary"
          onClick={() => setRetryKey((value) => value + 1)}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Tentar novamente
        </button>
      </motion.section>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="sh-dashboard-home"
    >
      <motion.header variants={itemVariants} className="sh-dashboard-heading">
        <span className="sh-dashboard-eyebrow fix">PAINEL DE CONTROLE</span>
        <h2>Visão geral</h2>
        <p>Acompanhe o desempenho e as publicações do seu blog.</p>
      </motion.header>

      <motion.section variants={itemVariants} className="sh-dashboard-stats" aria-label="Estatísticas do blog">
        {STAT_CONFIG.map(({ key, label, icon: Icon, description }) => (
          <article key={key} className="sh-stat-card">
            <div className="sh-stat-card-top">
              <span className="sh-stat-icon"><Icon size={21} strokeWidth={2} aria-hidden="true" /></span>
              <span className="sh-stat-caption fix">{label}</span>
            </div>
            <h3>{Number(stats?.[key] ?? 0).toLocaleString('pt-BR')}</h3>
            <p>{description}</p>
          </article>
        ))}
      </motion.section>

      <motion.section variants={itemVariants} className="sh-recent-posts">
        <div className="sh-dashboard-section-heading">
          <div>
            <span className="fix">CONTEÚDO</span>
            <h2>Posts recentes</h2>
          </div>
          <span className="sh-dashboard-count">{recentPosts.length} {recentPosts.length === 1 ? 'post' : 'posts'}</span>
        </div>
        {recentPosts.length === 0 ? (
          <div className="sh-dashboard-empty">
            <FileText size={24} aria-hidden="true" />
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
                      transition={{ duration: 0.25 }}
                    >
                      <td className="sh-dashboard-post-title">{post.title}</td>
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
