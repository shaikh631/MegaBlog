import { useState } from "react";
import { Link } from "react-router-dom";
import postsService from "../services/posts.js";

function FeedCard({ post }) {
    const [imgError, setImgError] = useState(false);
    const link = `/post/${post.$id}`;

    const copyLink = (event) => {
        navigator.clipboard?.writeText(window.location.origin + link);
        event.currentTarget.closest("details").open = false;
    };

    return (
        <article className="mb-4 break-inside-avoid">
            {post.FeaturedImage && !imgError ? (
                <Link to={link} className="block overflow-hidden rounded-2xl bg-neutral-100 hover:brightness-90">
                    <img
                        src={postsService.getFilePreview(post.FeaturedImage)}
                        alt={post.Title}
                        loading="lazy"
                        onError={() => setImgError(true)}
                        className="h-auto w-full"
                    />
                </Link>
            ) : post.videoUrl ? (
                <video controls playsInline preload="metadata" src={post.videoUrl} className="w-full rounded-2xl bg-black" />
            ) : (
                <Link to={link} className="flex h-48 items-center justify-center rounded-2xl bg-neutral-100 p-4 text-center font-semibold">
                    {post.Title}
                </Link>
            )}

            <div className="flex items-start justify-between gap-2 px-2 pt-2">
                <Link to={link} className="min-w-0 truncate text-sm">{post.Title}</Link>
                <details className="relative shrink-0">
                    <summary aria-label="Post options" className="cursor-pointer list-none px-1 font-bold leading-5 [&::-webkit-details-marker]:hidden">
                        •••
                    </summary>
                    <div className="absolute right-0 z-10 mt-1 w-36 rounded-xl bg-white p-1 text-sm shadow-lg ring-1 ring-black/10">
                        <Link to={link} className="block rounded-lg px-3 py-2 hover:bg-neutral-100">Open post</Link>
                        <button type="button" onClick={copyLink} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-neutral-100">
                            Copy link
                        </button>
                    </div>
                </details>
            </div>
        </article>
    );
}

export default FeedCard;