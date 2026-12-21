import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import postsService from "../services/posts.js";

function PostEngagement({ post, onPostUpdate }) {
    const postSlug = post.$id;
    const userData = useSelector((state) => state.auth.userData);
    const [commentPage, setCommentPage] = useState(null);
    const [commentText, setCommentText] = useState("");
    const [editingId, setEditingId] = useState("");
    const [editText, setEditText] = useState("");
    const [loadingMore, setLoadingMore] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [deletingId, setDeletingId] = useState("");
    const [liking, setLiking] = useState(false);
    const [loadError, setLoadError] = useState(null);
    const [actionError, setActionError] = useState("");
    const comments = commentPage?.slug === postSlug ? commentPage.data.items : [];
    const pagination = commentPage?.slug === postSlug ? commentPage.data.pagination : null;
    const loadingComments = commentPage?.slug !== postSlug && loadError?.slug !== postSlug;
    const error = actionError || (loadError?.slug === postSlug ? loadError.message : "");

    useEffect(() => {
        let isCurrent = true;
        postsService.getComments(postSlug)
            .then((result) => {
                if (!isCurrent) return;
                setCommentPage({ slug: postSlug, data: result });
                setLoadError(null);
            })
            .catch((requestError) => {
                if (isCurrent) setLoadError({ slug: postSlug, message: requestError.message });
            });

        return () => {
            isCurrent = false;
        };
    }, [postSlug]);

    const toggleLike = async () => {
        if (!userData) {
            setActionError("Sign in to like posts.");
            return;
        }

        setLiking(true);
        setActionError("");
        try {
            const result = post.likedByViewer
                ? await postsService.unlikePost(post.$id)
                : await postsService.likePost(post.$id);
            onPostUpdate({ ...post, ...result });
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setLiking(false);
        }
    };

    const submitComment = async (event) => {
        event.preventDefault();
        if (!userData) {
            setActionError("Sign in to comment.");
            return;
        }

        setSubmitting(true);
        setActionError("");
        try {
            const result = await postsService.createComment(post.$id, commentText);
            setCommentPage((current) => {
                const data = current?.slug === postSlug
                    ? current.data
                    : { items: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
                return {
                    slug: postSlug,
                    data: {
                        items: [result.comment, ...data.items],
                        pagination: {
                            ...data.pagination,
                            total: result.commentsCount,
                            totalPages: Math.ceil(result.commentsCount / data.pagination.limit),
                        },
                    },
                };
            });
            setCommentText("");
            onPostUpdate({ ...post, commentsCount: result.commentsCount });
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    };

    const loadMoreComments = async () => {
        if (!pagination || pagination.page >= pagination.totalPages) return;
        setLoadingMore(true);
        setActionError("");
        try {
            const result = await postsService.getComments(post.$id, pagination.page + 1, pagination.limit);
            setCommentPage((current) => current?.slug === postSlug
                ? { ...current, data: { ...result, items: [...current.data.items, ...result.items] } }
                : current);
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setLoadingMore(false);
        }
    };

    const saveComment = async (commentId) => {
        setUpdating(true);
        setActionError("");
        try {
            const updated = await postsService.updateComment(commentId, editText);
            setCommentPage((current) => current?.slug === postSlug
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        items: current.data.items.map((comment) => (
                            comment._id === commentId ? updated : comment
                        )),
                    },
                }
                : current);
            setEditingId("");
            setEditText("");
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setUpdating(false);
        }
    };

    const removeComment = async (commentId) => {
        setDeletingId(commentId);
        setActionError("");
        try {
            const result = await postsService.deleteComment(commentId);
            setCommentPage((current) => {
                if (current?.slug !== postSlug) return current;
                const pagination = current.data.pagination;
                return {
                    ...current,
                    data: {
                        ...current.data,
                        items: current.data.items.filter((comment) => comment._id !== commentId),
                        pagination: {
                            ...pagination,
                            total: result.commentsCount,
                            totalPages: Math.ceil(result.commentsCount / pagination.limit),
                        },
                    },
                };
            });
            onPostUpdate({ ...post, commentsCount: result.commentsCount });
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setDeletingId("");
        }
    };

    return (
        <section className="mt-8 border-t border-gray-200 pt-6" aria-label="Post engagement">
            {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}
            <div className="mb-6 flex items-center gap-4">
                <button
                    type="button"
                    onClick={toggleLike}
                    disabled={liking}
                    aria-pressed={Boolean(post.likedByViewer)}
                    className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                        post.likedByViewer
                            ? "bg-pink-100 text-pink-700 hover:bg-pink-200"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    } disabled:opacity-60`}
                >
                    {liking ? "Saving..." : post.likedByViewer ? "♥ Liked" : "♡ Like"}
                </button>
                <span className="text-sm text-gray-600">{post.likesCount ?? 0} likes</span>
                <span className="text-sm text-gray-600">{post.commentsCount ?? 0} comments</span>
            </div>

            {userData ? (
                <form onSubmit={submitComment} className="mb-6 flex gap-3">
                    <input
                        type="text"
                        value={commentText}
                        onChange={(event) => setCommentText(event.target.value)}
                        placeholder="Write a comment..."
                        aria-label="Write a comment"
                        className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <button
                        type="submit"
                        disabled={submitting || loadingComments || !commentText.trim()}
                        className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                    >
                        {submitting ? "Posting..." : "Comment"}
                    </button>
                </form>
            ) : (
                <p className="mb-6 text-sm text-gray-600">
                    <Link to="/login" className="font-semibold text-blue-600 hover:underline">Sign in</Link> to join the conversation.
                </p>
            )}

            <div className="space-y-5">
                {loadingComments && comments.length === 0 && (
                    <p className="text-sm text-gray-500">Loading comments...</p>
                )}
                {!loadingComments && comments.length === 0 && (
                    <p className="text-sm text-gray-500">No comments yet. Start the conversation.</p>
                )}
                {comments.map((comment) => {
                    const isCommentOwner = userData?._id === comment.owner?._id;
                    return (
                        <article key={comment._id} className="flex gap-3">
                            <Link to={`/user/${comment.owner?.username ?? ""}`} className="shrink-0">
                                <img
                                    src={comment.owner?.avatar || ""}
                                    alt=""
                                    className="h-9 w-9 rounded-full bg-gray-200 object-cover"
                                />
                            </Link>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2">
                                    <Link
                                        to={`/user/${comment.owner?.username ?? ""}`}
                                        className="text-sm font-semibold text-gray-900 hover:text-blue-600"
                                    >
                                        {comment.owner?.fullName || comment.owner?.username || "User"}
                                    </Link>
                                    <time className="text-xs text-gray-500">
                                        {new Date(comment.createdAt).toLocaleDateString()}
                                    </time>
                                </div>
                                {editingId === comment._id ? (
                                    <div className="mt-2 flex gap-2">
                                        <input
                                            value={editText}
                                            onChange={(event) => setEditText(event.target.value)}
                                            aria-label="Edit comment"
                                            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                        />
                                        <button
                                            type="button"
                                            disabled={updating || !editText.trim()}
                                            onClick={() => saveComment(comment._id)}
                                            className="text-sm font-semibold text-blue-600 disabled:opacity-50"
                                        >
                                            Save
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setEditingId("")}
                                            className="text-sm text-gray-500"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-700">{comment.content}</p>
                                )}
                                {isCommentOwner && editingId !== comment._id && (
                                    <div className="mt-2 flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingId(comment._id);
                                                setEditText(comment.content);
                                            }}
                                            className="text-xs font-medium text-gray-500 hover:text-blue-600"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            disabled={deletingId === comment._id}
                                            onClick={() => removeComment(comment._id)}
                                            className="text-xs font-medium text-gray-500 hover:text-red-600 disabled:opacity-50"
                                        >
                                            {deletingId === comment._id ? "Deleting..." : "Delete"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>

            {pagination && pagination.page < pagination.totalPages && (
                <button
                    type="button"
                    onClick={loadMoreComments}
                    disabled={loadingMore}
                    className="mt-5 text-sm font-semibold text-blue-600 hover:underline disabled:opacity-50"
                >
                    {loadingMore ? "Loading..." : "Load more comments"}
                </button>
            )}
        </section>
    );
}

export default PostEngagement;
