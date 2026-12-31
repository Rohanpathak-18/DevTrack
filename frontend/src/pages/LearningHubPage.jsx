import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Clock3,
  Search,
  BookmarkPlus,
  Signal,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import SectionHeader from '../components/SectionHeader';
export default function LearningHubPage() {
  const [categories, setCategories] = useState([]),
    [topics, setTopics] = useState([]),
    [selected, setSelected] = useState(null),
    [topic, setTopic] = useState(null),
    [search, setSearch] = useState(''),
    [busy, setBusy] = useState(true),
    [readingProgress, setReadingProgress] = useState(0);
  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/topics')])
      .then(([c, t]) => {
        setCategories(c.data);
        setTopics(t.data);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setBusy(false));
  }, []);
  const shown = useMemo(
    () =>
      topics.filter(
        (x) =>
          (!selected || x.category?._id === selected?._id) &&
          `${x.title} ${x.description}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [topics, selected, search],
  );
  const articleContent = topic?.article || topic?.description || '';
  const headings = useMemo(
    () => articleContent.split('\n').filter((line) => line.startsWith('## ')).map((line) => line.slice(3)),
    [articleContent],
  );
  useEffect(() => {
    if (!topic) return undefined;
    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setReadingProgress(maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [topic]);
  async function add(x) {
    try {
      await api.post('/progress', {
        topic: x._id,
        title: x.title,
        category: x.category?.name,
        description: x.description,
        estimatedMinutes: x.estimatedMinutes,
        status: 'not-started',
      });
      toast.success('Added to My learning.');
    } catch (e) {
      toast.error(e.message);
    }
  }
  async function read(x) {
    try {
      setTopic((await api.get(`/topics/${x._id}`)).data);
    } catch (e) {
      toast.error(e.message);
    }
  }
  if (busy) return <div className="page-loading">Loading learning library?</div>;
  if (topic)
    return (
      <>
        <div className="reading-progress" role="progressbar" aria-label="Article reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(readingProgress)}>
          <span style={{ width: `${readingProgress}%` }} />
        </div>
        <button className="back-link" onClick={() => setTopic(null)}>
          <ArrowLeft size={15} /> Back to library
        </button>
        <div className="article-layout">
          <article className="article-content">
            <div className="eyebrow">
              {topic.category?.name} ? {topic.difficulty}
            </div>
            <h1>{topic.title}</h1>
            <p className="article-lede">{topic.description}</p>
            <div className="article-meta">
              <span>
                <Clock3 size={15} />
                {topic.estimatedMinutes} min
              </span>
              <span>
                <Signal size={15} />
                {topic.difficulty}
              </span>
            </div>
            <div className="article-body" id="article-overview">
              <ArticleBody content={articleContent} />
            </div>
            <button className="button button-primary" onClick={() => add(topic)}>
              <BookmarkPlus size={16} /> Add to my learning
            </button>
          </article>
          <aside className="article-aside">
            <span className="eyebrow">IN THIS ARTICLE</span>
            <a href="#article-overview">Overview</a>
            {headings.map((heading) => (
              <a href={`#${headingId(heading)}`} key={heading}>{heading}</a>
            ))}
            <div className="aside-note">
              Small, focused sessions make new concepts easier to retain.
            </div>
          </aside>
        </div>
      </>
    );
  return (
    <>
      <SectionHeader
        eyebrow="BUILT IN LIBRARY"
        title="Learning hub"
        description="A practical collection of technical topics, ready when you are."
      />
      <label className="search-input hub-search">
        <Search size={16} />
        <input
          placeholder="Search topics and concepts?"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      <div className="category-tabs">
        <button className={!selected ? 'selected' : ''} onClick={() => setSelected(null)}>
          All topics
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            className={selected?._id === c._id ? 'selected' : ''}
            onClick={() => setSelected(c)}
          >
            {c.name}
          </button>
        ))}
      </div>
      {!selected && (
        <div className="category-grid">
          {categories.map((c) => (
            <button className="category-card" key={c._id} onClick={() => setSelected(c)}>
              <span className="category-index">{String((c.order || 0) + 1).padStart(2, '0')}</span>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <div className="category-foot">
                <span>{topics.filter((t) => t.category?._id === c._id).length} topics</span>
                <ArrowUpRight size={16} />
              </div>
            </button>
          ))}
        </div>
      )}
      <div className="hub-topic-list">
        {selected && (
          <div className="hub-category-title">
            <div className="eyebrow">{selected.name}</div>
            <p className="muted-copy">{selected.description}</p>
          </div>
        )}
        {shown.map((t) => (
          <article className="hub-topic" key={t._id}>
            <div className="topic-status">
              <BookOpen size={17} />
            </div>
            <div className="topic-copy">
              <h3>{t.title}</h3>
              <p>{t.description}</p>
              <div className="topic-tags">
                <span>{t.difficulty}</span>
                <span>
                  <Clock3 size={13} />
                  {t.estimatedMinutes} min
                </span>
              </div>
            </div>
            <button className="button button-quiet button-small" onClick={() => add(t)}>
              <BookmarkPlus size={15} /> Track
            </button>
            <button className="button button-outline button-small" onClick={() => read(t)}>
              Read <ArrowUpRight size={14} />
            </button>
          </article>
        ))}
        {!shown.length && <p className="muted-copy">No topics match that search.</p>}
      </div>
    </>
  );
}

function ArticleBody({ content }) {
  const lines = content.split(String.fromCharCode(10));
  const blocks = [];
  let code = null;
  let codeLines = [];
  lines.forEach((line, index) => {
    if (line.startsWith('```')) {
      if (code === null) {
        code = line.slice(3) || 'text';
        codeLines = [];
      } else {
        blocks.push(
          <pre className="article-code" key={`code-${index}`}>
            <code>{codeLines.join(String.fromCharCode(10))}</code>
          </pre>,
        );
        code = null;
      }
      return;
    }
    if (code !== null) {
      codeLines.push(line);
      return;
    }
    if (line.startsWith('## ')) {
      const heading = line.slice(3);
      blocks.push(<h2 id={headingId(heading)} key={index}>{heading}</h2>);
    }
    else if (line.startsWith('- ')) blocks.push(<li key={index}>{line.slice(2)}</li>);
    else if (line) blocks.push(<p key={index}>{line}</p>);
  });
  if (code !== null)
    blocks.push(
      <pre className="article-code" key="code-end">
        <code>{codeLines.join(String.fromCharCode(10))}</code>
      </pre>,
    );
  return blocks;
}

function headingId(heading) {
  return heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
