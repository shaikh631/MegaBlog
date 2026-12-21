import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import parse from "html-react-parser";
import postsService from "../services/posts.js";
import { Button, Container } from "../components";
import PostEngagement from "../components/PostEngagement.jsx";

function Post() {
    const [postState, setPostState] = useState({ slug: "", post: null, error: "" });
    const [imgError, setImgError] = useState(false);
    const [showFullImage, setShowFullImage] = useState(false);
    const [actionError, setActionError] = useState("");
    const [deleting, setDeleting] = useState(false);
    const { slug } = useParams();
    const navigate = useNavigate();
    const userData = useSelector((state) => state.auth.userData);
    const post = postState.slug === slug ? postState.post : null;
    const error = postState.slug === slug ? postState.error : "";
    const isAuthor = post && userData ? post.UserId === userData._id : false;
    const placeholderImg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect fill='%23ddd' width='600' height='400'/%3E%3Ctext x='50%25' y='50%25' font-size='24' fill='%23999' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";

    useEffect(() => {
        let isCurrent = true;
        if (!slug) {
            navigate("/");
            return undefined;
        }

        postsService.getPost(slug)
            .then((loadedPost) => {
                if (isCurrent) setPostState({ slug, post: loadedPost, error: "" });
            })
            .catch((requestError) => {
                if (isCurrent) setPostState({ slug, post: null, error: requestError.message });
            });

        return () => {
            isCurrent = false;
        };
    }, [slug, navigate]);

    const updatePost = useCallback((updates) => {
        setPostState((current) => current.slug === slug && current.post
            ? { ...current, post: { ...current.post, ...updates } }
            : current);
    }, [slug]);

    const deletePost = async () => {
        setDeleting(true);
        setActionError("");
        try {
            await postsService.deletePost(post.$id);
            navigate("/");
        } catch (requestError) {
            setActionError(requestError.message);
            setDeleting(false);
        }
    };

    if (error && !post) {
        return <p className="py-12 text-center text-red-600" role="alert">{error}</p>;
    }

    if (!post) {
        return <p className="py-12 text-center text-gray-600">Loading post...</p>;
    }

    return (
        <div className="min-h-screen w-full bg-gray-50 py-8 sm:py-12">
            <Container>
                <article className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-white shadow-lg">
                    <div className="relative bg-black">
                        {post.FeaturedImage ? (
                            <img
                                src={imgError ? placeholderImg : postsService.getFilePreview(post.FeaturedImage)}
                                alt={post.Title}
                                className="max-h-[70vh] w-full cursor-pointer object-contain"
                                onError={() => setImgError(true)}
                                onClick={() => setShowFullImage(true)}
                            />
                        ) : post.videoUrl ? (
                            <video
                                controls
                                playsInline
                                preload="metadata"
                                src={post.videoUrl}
                                className="aspect-video max-h-[75vh] w-full"
                            />
                        ) : (
                            <div className="flex h-80 items-center justify-center bg-gray-200 text-gray-500">No media</div>
                        )}
                        {isAuthor && (
                            <div className="absolute right-4 top-4 flex gap-2">
                                <Link to={`/edit-post/${post.$id}`}>
                                    <Button bgColor="bg-green-500" className="shadow">Edit</Button>
                                </Link>
                                <Button
                                    bgColor="bg-red-500"
                                    className="shadow"
                                    onClick={deletePost}
                                    disabled={deleting}
                                >
                                    {deleting ? "Deleting..." : "Delete"}
                                </Button>
                            </div>
                        )}
                    </div>

                    <div className="p-5 sm:p-8">
                        {actionError && <p className="mb-4 text-red-600" role="alert">{actionError}</p>}
                        <h1 className="mb-4 text-3xl font-extrabold text-gray-900 sm:text-4xl">{post.Title}</h1>
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                {post.owner?.username ? (
                                    <Link to={`/user/${post.owner.username}`} className="flex items-center gap-3">
                                        <img
                                            src={post.owner.avatar}
                                            alt=""
                                            className="h-11 w-11 rounded-full bg-gray-200 object-cover"
                                        />
                                        <span>
                                            <span className="block font-semibold text-gray-900 hover:text-blue-600">
                                                {post.owner.fullName || post.UserName}
                                            </span>
                                            <span className="text-sm text-gray-500">@{post.owner.username}</span>
                                        </span>
                                    </Link>
                                ) : (
                                    <span className="font-semibold text-gray-800">By {post.UserName}</span>
                                )}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-500">
                                <time>{post.$createdAt ? new Date(post.$createdAt).toLocaleDateString() : ""}</time>
                                <span aria-label={`${post.views ?? 0} views`}>· {post.views ?? 0} views</span>
                            </div>
                        </div>

                        <div className="prose max-w-none break-words text-gray-800">{parse(post.Context)}</div>
                        {post.FeaturedImage && post.videoUrl && (
                            <video
                                controls
                                playsInline
                                preload="metadata"
                                src={post.videoUrl}
                                className="mt-8 aspect-video w-full rounded-xl bg-black"
                            />
                        )}
                        <PostEngagement post={post} onPostUpdate={updatePost} />
                    </div>
                </article>
                {showFullImage && post.FeaturedImage && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                        onClick={() => setShowFullImage(false)}
                        role="presentation"
                    >
                        <img
                            src={imgError ? placeholderImg : postsService.getFilePreview(post.FeaturedImage)}
                            alt={post.Title}
                            className="max-h-full max-w-full rounded-lg shadow-2xl"
                        />
                    </div>
                )}
            </Container>
        </div>
    );
}

export default Post;
