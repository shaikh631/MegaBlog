import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import postsService from "../services/posts.js";

function PostCard({ $id, Title, FeaturedImage, videoUrl, UserName = "Unknown Author", owner, likedByViewer, likesCount = 0 }) {
    const [imageError, setImageError] = useState(false);
    const [like, setLike] = useState({ liked: Boolean(likedByViewer), count: likesCount });
    const [liking, setLiking] = useState(false);
    const userData = useSelector((state) => state.auth.userData);
    const navigate = useNavigate();
    const mediaSrc = FeaturedImage ? postsService.getFilePreview(FeaturedImage) : postsService.getVideoPreview(videoUrl);
    const name = owner?.fullName || UserName;

    const toggleLike = async () => {
        if (!userData) return navigate("/login");
        setLiking(true);
        try {
            const result = like.liked ? await postsService.unlikePost($id) : await postsService.likePost($id);
            setLike((current) => ({
                liked: result.likedByViewer ?? !current.liked,
                count: result.likesCount ?? current.count,
            }));
        } catch (error) {
            console.error("Unable to update like:", error);
        } finally {
            setLiking(false);
        }
    };

    const author = (
        <>
            {owner?.avatar ? (
                <img src={owner.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
            ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-200 font-semibold uppercase">{name[0]}</span>
            )}
            <span className="truncate">{name}</span>
        </>
    );

    return (
        <article className="mb-5 break-inside-avoid">
            <div className="group relative">
                <Link to={`/post/${$id}`} className="relative block overflow-hidden rounded-2xl bg-neutral-100">
                    {mediaSrc && !imageError ? (
                        <img src={mediaSrc} alt={Title} loading="lazy" onError={() => setImageError(true)} className="h-auto w-full" />
                    ) : (
                        <span className="flex h-48 items-center justify-center p-4 text-center font-semibold">{Title}</span>
                    )}
                    <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
                    {videoUrl && !FeaturedImage && (
                        <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2 py-1 text-xs font-semibold text-white">▶ Video</span>
                    )}
                </Link>
                <button
                    type="button"
                    onClick={toggleLike}
                    disabled={liking}
                    aria-pressed={like.liked}
                    aria-label={like.liked ? "Unlike" : "Like"}
                    className={`absolute right-3 top-3 rounded-full px-3 py-2 text-sm font-semibold transition focus:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0 ${
                        like.liked ? "bg-black text-white" : "bg-white text-black"
                    }`}
                >
                    {like.liked ? "♥" : "♡"} {like.count}
                </button>
            </div>

            <div className="px-1 pt-2">
                <Link to={`/post/${$id}`} className="line-clamp-2 text-sm font-semibold">{Title}</Link>
                {owner?.username ? (
                    <Link to={`/user/${owner.username}`} className="mt-1 flex items-center gap-2 text-xs text-neutral-600">{author}</Link>
                ) : (
                    <div className="mt-1 flex items-center gap-2 text-xs text-neutral-600">{author}</div>
                )}
            </div>
        </article>
    );
}

export default PostCard;