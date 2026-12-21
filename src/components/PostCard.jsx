import { useState } from "react";
import { Link } from "react-router-dom";
import postsService from "../services/posts.js";

function PostCard({
    $id,
    Title,
    FeaturedImage,
    videoUrl,
    UserName = "Unknown Author",
    owner,
    likesCount = 0,
    commentsCount = 0,
    views = 0,
}) {
    const [imageError, setImageError] = useState(false);
    const placeholderImg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23ddd' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' font-size='24' fill='%23999' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";
    const mediaSrc = FeaturedImage
        ? postsService.getFilePreview(FeaturedImage)
        : postsService.getVideoPreview(videoUrl);

    return (
        <article className="overflow-hidden rounded-xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <Link to={`/post/${$id}`} className="relative block h-52 overflow-hidden bg-gray-200">
                {mediaSrc ? (
                    <img
                        src={imageError ? placeholderImg : mediaSrc}
                        alt={Title}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500">No media</div>
                )}
                {videoUrl && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/10" aria-label="Video post">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white">
                            <svg className="ml-1 h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </span>
                    </span>
                )}
            </Link>
            <div className="p-4">
                <div className="mb-3 flex items-center gap-2">
                    {owner?.username ? (
                        <Link to={`/user/${owner.username}`} className="flex min-w-0 items-center gap-2">
                            <img src={owner.avatar} alt="" className="h-8 w-8 rounded-full bg-gray-200 object-cover" />
                            <span className="truncate text-sm font-medium text-gray-700 hover:text-blue-600">
                                {owner.fullName || UserName}
                            </span>
                        </Link>
                    ) : (
                        <span className="text-sm font-medium text-gray-700">{UserName}</span>
                    )}
                </div>
                <Link to={`/post/${$id}`} className="block">
                    <h2 className="line-clamp-2 text-lg font-bold text-gray-900 hover:text-blue-600">{Title}</h2>
                </Link>
                <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                    <span aria-label={`${likesCount} likes`}>♥ {likesCount}</span>
                    <span aria-label={`${commentsCount} comments`}>◌ {commentsCount}</span>
                    <span aria-label={`${views} views`}>◉ {views}</span>
                </div>
            </div>
        </article>
    );
}

export default PostCard;
