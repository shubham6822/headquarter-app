import { useState } from 'react';
import type { Post } from '../lib/api';
import { Copy, HeartFill, MessageCircleFill, PlayFill } from './icons';
import { compact } from '../lib/format';

/** A post's picture: the real image, or a neutral placeholder. */
export function PostImage({ post }: { post: Post }) {
  const [failed, setFailed] = useState(false);
  if (post.mediaUrl && !failed)
    return <img src={post.mediaUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
  return (
    <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: 'var(--muted)', fontSize: 13 }}>
      {post.mediaType === 'TEXT' ? 'Text post' : 'No preview'}
    </div>
  );
}

export function PostTile({ post, onOpen }: { post: Post; onOpen: () => void }) {
  return (
    <button className="tile" onClick={onOpen} aria-label={post.caption?.slice(0, 80) ?? 'Open post'}>
      <PostImage post={post} />
      {post.mediaType === 'VIDEO' && (
        <span className="type">
          <PlayFill />
        </span>
      )}
      {post.mediaType === 'CAROUSEL_ALBUM' && (
        <span className="type">
          <Copy />
        </span>
      )}
      <span className="ov">
        <span>
          <HeartFill /> {compact(post.likes)}
        </span>
        <span>
          <MessageCircleFill /> {compact(post.comments)}
        </span>
      </span>
    </button>
  );
}
