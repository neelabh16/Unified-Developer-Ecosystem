import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Eye, Heart, Images, Sparkles } from 'lucide-react';
import Badge from '../common/Badge';
import { TiltCard } from '../common/MotionPrimitives';
import { projectsApi } from '../../api/projects.api';
import { bookmarksApi } from '../../api/users.api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatCount, resolveProjectArt } from '../../utils/formatters';
import { resolveUploadUrl } from '../../utils/avatar';
import { invalidateGamification } from '../../utils/gamification';

const DIFFICULTY_COLORS = {
  Beginner: 'text-[var(--cyan)] border-[var(--cyan)]/30 bg-[var(--cyan-soft)]',
  Intermediate: 'text-[var(--accent)] border-[var(--accent)]/30 bg-[var(--accent-soft)]',
  Advanced: 'text-[var(--coral)] border-[var(--coral)]/30 bg-[var(--coral-soft)]',
};

function hasProjectKey(res, keys) {
  const payload = res?.data ?? res;
  const ids = payload?.projectIds || [];
  if (!Array.isArray(ids) || keys.length === 0) return false;
  return keys.some((k) => ids.includes(k));
}

export default function ProjectCard({ project, index = 0 }) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [likedOverride, setLikedOverride] = useState(null);
  const [bookmarkedOverride, setBookmarkedOverride] = useState(null);
  const [likesCountOverride, setLikesCountOverride] = useState(null);

  const likesQuery = useQuery({
    queryKey: ['bookmarks', 'likes'],
    queryFn: () => bookmarksApi.getLikes(),
    enabled: isAuthenticated,
    retry: false,
  });

  const bookmarksQuery = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => bookmarksApi.get(),
    enabled: isAuthenticated,
    retry: false,
  });

  const projectId = project?.legacyId || project?.slug || project?.id || project?._id;
  const matchKeys = [project?._id, project?.id, project?.legacyId, project?.slug]
    .filter(Boolean)
    .map(String);

  const baseLikes = project?.likesCount ?? project?.likes ?? 0;
  const isLiked =
    likedOverride !== null
      ? likedOverride
      : Boolean(project?.liked) || hasProjectKey(likesQuery.data, matchKeys);
  const isBookmarked =
    bookmarkedOverride !== null
      ? bookmarkedOverride
      : Boolean(project?.bookmarked) || hasProjectKey(bookmarksQuery.data, matchKeys);
  const displayedLikes = likesCountOverride !== null ? likesCountOverride : baseLikes;

  const likeMutation = useMutation({
    mutationFn: () => projectsApi.toggleLike(projectId),
    onMutate: () => {
      const next = !isLiked;
      setLikedOverride(next);
      setLikesCountOverride(Math.max(0, displayedLikes + (next ? 1 : -1)));
    },
    onSuccess: (res) => {
      if (typeof res?.data?.liked === 'boolean') setLikedOverride(res.data.liked);
      if (typeof res?.data?.likesCount === 'number') setLikesCountOverride(res.data.likesCount);
      queryClient.invalidateQueries({ queryKey: ['bookmarks', 'likes'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      invalidateGamification(queryClient);
      showToast(res?.data?.liked ? 'Project liked (+2 XP)' : 'Like removed', 'success');
    },
    onError: (err) => {
      setLikedOverride(null);
      setLikesCountOverride(null);
      showToast(err.message || 'Sign in to like projects', 'error');
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: () => projectsApi.toggleBookmark(projectId),
    onMutate: () => {
      setBookmarkedOverride(!isBookmarked);
    },
    onSuccess: (res) => {
      if (typeof res?.data?.bookmarked === 'boolean') setBookmarkedOverride(res.data.bookmarked);
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      invalidateGamification(queryClient);
      showToast(
        res?.data?.bookmarked ? 'Saved to bookmarks (+3 XP)' : 'Removed from bookmarks',
        'success'
      );
    },
    onError: (err) => {
      setBookmarkedOverride(null);
      showToast(err.message || 'Sign in to bookmark projects', 'error');
    },
  });

  if (!project) return null;

  const title = project.title || 'Untitled Project';
  const desc = project.desc || project.tagline || 'No description provided.';
  const category = project.category || 'General';
  const difficulty = project.difficulty || 'Intermediate';
  const tags = Array.isArray(project.tags) ? project.tags.slice(0, 3) : [];
  const views = project.viewsCount ?? project.views ?? 0;

  const authorHandle =
    typeof project.author === 'string'
      ? project.author
      : project.author?.username || project.author?.name || 'devverse';

  const firstImage =
    Array.isArray(project.images) && project.images.length > 0
      ? resolveUploadUrl(project.images[0])
      : null;
  const artFallback = resolveProjectArt(project);
  const photoCount = Array.isArray(project.images) ? project.images.length : 0;
  const slugLabel = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 22);

  return (
    <TiltCard className="h-full">
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.28) }}
        className="glass card-lift group flex h-full flex-col overflow-hidden"
      >
        <Link to={`/projects/${encodeURIComponent(projectId)}`} className="block overflow-hidden">
          {firstImage ? (
            <div className="relative h-48 w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)]">
              <img
                src={firstImage}
                alt={title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)]/85 via-transparent to-black/15" />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="chip backdrop-blur-md">{category}</span>
                <span
                  className={`chip border backdrop-blur-md ${
                    DIFFICULTY_COLORS[difficulty] || DIFFICULTY_COLORS.Intermediate
                  }`}
                >
                  {difficulty}
                </span>
              </div>
              {photoCount > 1 && (
                <span className="mono absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                  <Images className="h-3 w-3" aria-hidden="true" />
                  {photoCount}
                </span>
              )}
            </div>
          ) : (
            <div className="relative h-48 w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)] p-3.5">
              {/* Atmospheric diffused artwork + blueprint grid */}
              <img
                src={artFallback}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-[2px] transition-all duration-500 group-hover:scale-105 group-hover:opacity-30 group-hover:blur-0"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'radial-gradient(var(--grid-dot) 1px, transparent 1px), radial-gradient(circle at 82% 22%, var(--accent-soft), transparent 58%)',
                  backgroundSize: '18px 18px, 100% 100%',
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg-panel)]/90 via-transparent to-transparent" />

              {/* Top floating category/difficulty chips */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap gap-1.5">
                  <span className="chip backdrop-blur-md">{category}</span>
                  <span
                    className={`chip border backdrop-blur-md ${
                      DIFFICULTY_COLORS[difficulty] || DIFFICULTY_COLORS.Intermediate
                    }`}
                  >
                    {difficulty}
                  </span>
                </div>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--accent)] backdrop-blur-md">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>

              {/* Frosted Mini-IDE / Blueprint Window */}
              <div className="relative z-10 mt-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-3 shadow-sm backdrop-blur-xl transition-transform duration-300 group-hover:-translate-y-0.5">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[var(--coral)]/80" />
                    <span className="h-2 w-2 rounded-full bg-[var(--amber)]/80" />
                    <span className="h-2 w-2 rounded-full bg-[var(--cyan)]/80" />
                  </div>
                  <span className="mono text-[10px] text-[var(--text-tertiary)]">
                    @{authorHandle}/{slugLabel || 'build'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="mono truncate text-[11px] font-medium text-[var(--text-secondary)]">
                    {'// '}
                    {tags.length > 0 ? tags.join(' · ') : `${category} · ${difficulty}`}
                  </div>
                  <span className="mono inline-flex shrink-0 items-center gap-1 text-[10px] text-[var(--cyan)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--cyan)]" />
                    LIVE
                  </span>
                </div>
              </div>
            </div>
          )}
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <Link
            to={`/projects/${encodeURIComponent(projectId)}`}
            className="mb-2 block text-lg font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]"
          >
            {title}
          </Link>
          <p className="mb-4 line-clamp-2 flex-1 text-sm text-[var(--text-secondary)]">{desc}</p>

          {tags.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <Badge key={tag} className="text-[11px]">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--text-tertiary)]">
            <Link
              to={`/profile/${encodeURIComponent(authorHandle)}`}
              className="mono truncate font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
            >
              @{authorHandle}
            </Link>
            <div className="flex items-center gap-3 font-mono">
              <button
                type="button"
                onClick={() => likeMutation.mutate()}
                aria-label={isLiked ? 'Unlike project' : 'Like project'}
                aria-pressed={isLiked}
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-[var(--surface-hover)] ${
                  isLiked ? 'text-[var(--coral)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Heart
                  className="h-3.5 w-3.5 text-[var(--coral)]"
                  fill={isLiked ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                {formatCount(displayedLikes)}
              </button>

              <button
                type="button"
                onClick={() => bookmarkMutation.mutate()}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark project'}
                aria-pressed={isBookmarked}
                className={`inline-flex items-center rounded-md p-1 transition-colors hover:bg-[var(--surface-hover)] ${
                  isBookmarked ? 'text-[var(--cyan)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5 text-[var(--cyan)]"
                  fill={isBookmarked ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>

              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-[var(--cyan)]" aria-hidden="true" />
                {formatCount(views)}
              </span>
            </div>
          </div>
        </div>
      </motion.article>
    </TiltCard>
  );
}
