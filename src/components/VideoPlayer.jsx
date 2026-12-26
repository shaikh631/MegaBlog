import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import videosService from "../services/videos.js";

function VideoPlayer({ video, onWatched }) {
    const userData = useSelector((state) => state.auth.userData);
    const videoId = video._id || video.id;
    const [likeState, setLikeState] = useState({
        likesCount: video.likesCount || 0,
        likedByViewer: Boolean(video.likedByViewer),
    });
    const [commentsState, setCommentsState] = useState({ videoId: "", data: null, error: "" });
    const [commentText, setCommentText] = useState("");
    const [busy, setBusy] = useState("");
    const [actionError, setActionError] = useState("");
    const [status, setStatus] = useState("");
    const historyRecorded = useRef(false);
    const currentCommentsState = commentsState.videoId === videoId ? commentsState : null;
    const commentsData = currentCommentsState?.data;
    const comments = commentsData?.items || [];
    const pagination = commentsData?.pagination || null;
    const loadingComments = !commentsData && !currentCommentsState?.error;
    const error = actionError || currentCommentsState?.error || "";

    useEffect(() => {
        let isCurrent = true;
        historyRecorded.current = false;
        videosService.getComments(videoId)
            .then((result) => {
                if (!isCurrent) return;
                setCommentsState({ videoId, data: result, error: "" });
            })
            .catch((requestError) => {
                if (isCurrent) setCommentsState({ videoId, data: null, error: requestError.message });
            });
        return () => {
            isCurrent = false;
        };
    }, [videoId]);

    const recordPlay = async () => {
        if (historyRecorded.current) return;
        historyRecorded.current = true;
        try {
            await videosService.recordWatchHistory(videoId);
            onWatched?.();
        } catch (requestError) {
            historyRecorded.current = false;
            setActionError(requestError.message);
        }
    };

    const toggleVideoLike = async () => {
        setBusy("video-like");
        setActionError("");
        try {
            const updated = likeState.likedByViewer
                ? await videosService.unlikeVideo(videoId)
                : await videosService.likeVideo(videoId);
            setLikeState(updated);
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setBusy("");
        }
    };

    const submitComment = async (event) => {
        event.preventDefault();
        const content = commentText.trim();
        if (!content) return;

        setBusy("comment");
        setActionError("");
        setStatus("");
        try {
            const result = await videosService.createComment(videoId, content);
            setCommentsState((current) => current.videoId === videoId && current.data
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        items: [result.comment, ...current.data.items],
                        pagination: {
                            ...current.data.pagination,
                            total: result.commentsCount,
                            totalPages: Math.ceil(result.commentsCount / current.data.pagination.limit),
                        },
                    },
                }
                : {
                    videoId,
                    error: "",
                    data: {
                        items: [result.comment],
                        pagination: {
                            page: 1,
                            limit: 20,
                            total: result.commentsCount,
                            totalPages: Math.ceil(result.commentsCount / 20),
                        },
                    },
                }
            );
            setCommentText("");
            setStatus("Comment added.");
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setBusy("");
        }
    };

    const removeComment = async (commentId) => {
        setBusy(`delete-${commentId}`);
        setActionError("");
        setStatus("");
        try {
            const result = await videosService.deleteComment(commentId);
            setCommentsState((current) => current.videoId === videoId && current.data
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        items: current.data.items.filter((comment) => comment._id !== commentId),
                        pagination: {
                            ...current.data.pagination,
                            total: result.commentsCount,
                            totalPages: Math.ceil(result.commentsCount / current.data.pagination.limit),
                        },
                    },
                }
                : current);
            setStatus("Comment deleted.");
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setBusy("");
        }
    };

    const toggleCommentLike = async (comment) => {
        setBusy(`like-${comment._id}`);
        setActionError("");
        try {
            const updated = comment.likedByViewer
                ? await videosService.unlikeComment(comment._id)
                : await videosService.likeComment(comment._id);
            setCommentsState((current) => current.videoId === videoId && current.data
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        items: current.data.items.map((item) => item._id === comment._id
                            ? { ...item, ...updated }
                            : item),
                    },
                }
                : current);
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setBusy("");
        }
    };

    const loadMoreComments = async () => {
        if (!pagination || pagination.page >= pagination.totalPages) return;
        setBusy("comments");
        setActionError("");
        try {
            const result = await videosService.getComments(videoId, pagination.page + 1);
            setCommentsState((current) => current.videoId === videoId && current.data
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        items: [...current.data.items, ...result.items],
                        pagination: result.pagination,
                    },
                }
                : current);
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setBusy("");
        }
    };

    return (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0">
                <div className="overflow-hidden rounded-2xl bg-black">
                    <video
                        controls
                        playsInline
                        preload="metadata"
                        poster={video.thumbnail || undefined}
                        src={video.videoFile}
                        onPlay={recordPlay}
                        className="aspect-video max-h-[75vh] w-full"
                    />
                </div>
                <h1 className="mt-5 text-2xl font-bold text-neutral-950 sm:text-3xl">{video.title}</h1>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-neutral-600">
                        {Number(video.views || 0).toLocaleString()} views
                        {video.createdAt ? ` · ${new Date(video.createdAt).toLocaleDateString()}` : ""}
                    </div>
                    <button
                        type="button"
                        onClick={toggleVideoLike}
                        disabled={Boolean(busy)}
                        aria-pressed={likeState.likedByViewer}
                        className={`rounded-full px-4 py-2 text-sm font-semibold ${
                            likeState.likedByViewer
                                ? "bg-neutral-900 text-white"
                                : "bg-neutral-200 text-neutral-900 hover:bg-neutral-300"
                        } disabled:opacity-50`}
                    >
                        {likeState.likedByViewer ? "Unlike" : "Like"} · {likeState.likesCount}
                    </button>
                </div>
                <div className="mt-4 rounded-2xl bg-neutral-100 p-4">
                    {video.owner?.username && (
                        <Link to={`/user/${video.owner.username}`} className="font-semibold text-neutral-900 hover:underline">
                            {video.owner.fullName || video.owner.username}
                        </Link>
                    )}
                    {video.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-neutral-700">{video.description}</p>}
                </div>

                <section className="mt-7">
                    <h2 className="text-lg font-bold text-neutral-900">
                        Comments{pagination ? ` (${pagination.total})` : ""}
                    </h2>
                    {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                    {status && <p role="status" className="mt-3 text-sm text-green-700">{status}</p>}
                    <form onSubmit={submitComment} className="mt-4 flex gap-2">
                        <label htmlFor="video-comment" className="sr-only">Write a comment</label>
                        <textarea
                            id="video-comment"
                            value={commentText}
                            onChange={(event) => setCommentText(event.target.value)}
                            maxLength={2000}
                            rows={2}
                            required
                            placeholder="Add a comment..."
                            className="min-w-0 flex-1 resize-y rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-800"
                        />
                        <button
                            type="submit"
                            disabled={Boolean(busy) || !commentText.trim()}
                            className="self-center rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-50"
                        >
                            {busy === "comment" ? "Posting..." : "Comment"}
                        </button>
                    </form>
                    {loadingComments ? (
                        <div className="mt-5 space-y-4" aria-label="Loading comments">
                            <div className="h-16 animate-pulse rounded-xl bg-neutral-200" />
                            <div className="h-16 animate-pulse rounded-xl bg-neutral-200" />
                        </div>
                    ) : comments.length ? (
                        <ul className="mt-4 divide-y divide-neutral-200">
                            {comments.map((comment) => (
                                <li key={comment._id} className="py-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-neutral-900">
                                                {comment.owner?.fullName || comment.owner?.username || "User"}
                                            </p>
                                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-neutral-700">{comment.content}</p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => toggleCommentLike(comment)}
                                                disabled={Boolean(busy)}
                                                aria-pressed={comment.likedByViewer}
                                                className="text-xs font-medium text-neutral-600 hover:text-black disabled:opacity-50"
                                            >
                                                {comment.likedByViewer ? "Unlike" : "Like"} · {comment.likesCount}
                                            </button>
                                            {userData?._id && userData._id === comment.owner?._id && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeComment(comment._id)}
                                                    disabled={Boolean(busy)}
                                                    className="text-xs font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                                                >
                                                    {busy === `delete-${comment._id}` ? "Deleting..." : "Delete"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : commentsData ? (
                        <p className="py-8 text-center text-sm text-neutral-500">No comments yet. Start the conversation.</p>
                    ) : null}
                    {pagination && pagination.page < pagination.totalPages && (
                        <button
                            type="button"
                            onClick={loadMoreComments}
                            disabled={Boolean(busy)}
                            className="mt-2 rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold hover:bg-neutral-50 disabled:opacity-50"
                        >
                            {busy === "comments" ? "Loading..." : "Load more comments"}
                        </button>
                    )}
                </section>
            </div>
            <aside className="rounded-2xl border border-neutral-200 bg-white p-4 xl:sticky xl:top-24 xl:h-fit">
                <h2 className="font-semibold text-neutral-900">About this video</h2>
                <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-3"><dt className="text-neutral-500">Views</dt><dd className="font-medium">{Number(video.views || 0).toLocaleString()}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-neutral-500">Likes</dt><dd className="font-medium">{likeState.likesCount}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-neutral-500">Comments</dt><dd className="font-medium">{pagination?.total ?? video.commentsCount ?? 0}</dd></div>
                </dl>
            </aside>
        </div>
    );
}

export default VideoPlayer;
