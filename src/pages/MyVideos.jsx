import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container } from "../components";
import videosService from "../services/videos.js";

function MyVideos() {
    const [page, setPage] = useState(1);
    const [attempt, setAttempt] = useState(0);
    const [resultState, setResultState] = useState({ page: 0, attempt: -1, data: null, error: "" });
    const [editingId, setEditingId] = useState("");
    const [savingVideoId, setSavingVideoId] = useState("");
    const [updateError, setUpdateError] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [status, setStatus] = useState({ message: "", warning: false });
    const isCurrent = resultState.page === page && resultState.attempt === attempt;
    const videos = isCurrent ? resultState.data?.items || [] : [];
    const pagination = isCurrent ? resultState.data?.pagination : null;
    const error = isCurrent ? resultState.error : "";
    const loading = !isCurrent;

    useEffect(() => {
        let isMounted = true;
        videosService.getMyVideos(page)
            .then((data) => {
                if (isMounted) setResultState({ page, attempt, data, error: "" });
            })
            .catch((requestError) => {
                if (isMounted) setResultState({ page, attempt, data: null, error: requestError.message });
            });
        return () => {
            isMounted = false;
        };
    }, [page, attempt]);

    const updateVideo = async (videoId, changes) => {
        setSavingVideoId(videoId);
        setUpdateError("");
        setStatus({ message: "", warning: false });
        try {
            const updatedVideo = await videosService.updateVideo(videoId, changes);
            setResultState((current) => current.page === page && current.attempt === attempt && current.data
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        items: current.data.items.map((video) =>
                            video._id === videoId ? updatedVideo : video
                        ),
                    },
                }
                : current);
            setEditingId("");
            setStatus({ message: "Video details updated.", warning: false });
        } catch (requestError) {
            setUpdateError(requestError.message);
        } finally {
            setSavingVideoId("");
        }
    };

    const removeVideo = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError("");
        setStatus({ message: "", warning: false });
        try {
            const result = await videosService.deleteVideo(deleteTarget._id);
            setResultState((current) => current.page === page && current.attempt === attempt && current.data
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        items: current.data.items.filter((video) => video._id !== deleteTarget._id),
                        pagination: {
                            ...current.data.pagination,
                            total: Math.max(0, current.data.pagination.total - 1),
                            totalPages: Math.max(1, current.data.pagination.totalPages - (current.data.items.length === 1 ? 1 : 0)),
                        },
                    },
                }
                : current);
            if (result.mediaCleanupWarning) {
                setStatus({
                    message: "Video deleted, but some stored media could not be removed. Contact support if the issue continues.",
                    warning: true,
                });
            } else {
                setStatus({ message: "Video permanently deleted.", warning: false });
            }
            setDeleteTarget(null);
            if (videos.length === 1 && page > 1) setPage((current) => current - 1);
        } catch (requestError) {
            setDeleteError(requestError.message);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Container>
            <div className="mx-auto max-w-7xl py-8 sm:py-10">
                <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Your videos</p>
                        <h1 className="mt-2 text-3xl font-bold text-neutral-950">My videos</h1>
                        <p className="mt-2 text-neutral-600">Edit details or permanently delete videos you uploaded.</p>
                    </div>
                    <Link
                        to="/videos/upload"
                        className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700"
                    >
                        Upload video
                    </Link>
                </header>

                {error && (
                    <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={() => setAttempt((current) => current + 1)} className="mt-2 font-semibold underline">
                            Retry
                        </button>
                    </div>
                )}
                {status.message && (
                    <p
                        className={`mb-5 rounded-xl p-4 text-sm ${status.warning ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-700"}`}
                        role={status.warning ? "alert" : "status"}
                    >
                        {status.message}
                    </p>
                )}

                {loading ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading your videos">
                        {Array.from({ length: 3 }, (_, index) => (
                            <div key={index} className="animate-pulse overflow-hidden rounded-2xl bg-white">
                                <div className="aspect-video bg-neutral-200" />
                                <div className="space-y-2 p-4">
                                    <div className="h-4 w-3/4 rounded bg-neutral-200" />
                                    <div className="h-3 w-1/2 rounded bg-neutral-200" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : videos.length ? (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {videos.map((video) => (
                                <article key={video._id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                                    <Link to={`/videos/${video._id}`} aria-label={`Watch ${video.title}`}>
                                        {video.thumbnail ? (
                                            <img
                                                src={video.thumbnail}
                                                alt=""
                                                loading="lazy"
                                                className="aspect-video w-full bg-neutral-100 object-cover"
                                            />
                                        ) : (
                                            <div className="flex aspect-video w-full items-center justify-center bg-neutral-100 text-sm text-neutral-500">
                                                No thumbnail
                                            </div>
                                        )}
                                    </Link>
                                    <div className="p-4">
                                        {editingId === video._id ? (
                                            <form
                                                onSubmit={async (event) => {
                                                    event.preventDefault();
                                                    const formData = new FormData(event.currentTarget);
                                                    await updateVideo(video._id, {
                                                        title: formData.get("title"),
                                                        description: formData.get("description"),
                                                    });
                                                }}
                                                className="space-y-3"
                                            >
                                                {updateError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{updateError}</p>}
                                                <label className="block text-sm font-medium text-neutral-800">
                                                    Title
                                                    <input
                                                        name="title"
                                                        defaultValue={video.title}
                                                        maxLength={200}
                                                        required
                                                        className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                                                    />
                                                </label>
                                                <label className="block text-sm font-medium text-neutral-800">
                                                    Description
                                                    <textarea
                                                        name="description"
                                                        defaultValue={video.description}
                                                        maxLength={5000}
                                                        rows={4}
                                                        required
                                                        className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                                                    />
                                                </label>
                                                <div className="flex gap-2">
                                                    <button type="submit" disabled={savingVideoId === video._id} className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-50">
                                                        {savingVideoId === video._id ? "Saving..." : "Save changes"}
                                                    </button>
                                                    <button type="button" onClick={() => setEditingId("")} disabled={savingVideoId === video._id} className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 disabled:opacity-50">
                                                        Cancel
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <>
                                                <Link to={`/videos/${video._id}`} className="font-semibold text-neutral-900 hover:underline">
                                                    {video.title}
                                                </Link>
                                                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-neutral-600">{video.description}</p>
                                                <p className="mt-3 text-xs text-neutral-500">
                                                    {Number(video.views || 0).toLocaleString()} views
                                                    {video.createdAt ? ` · ${new Date(video.createdAt).toLocaleDateString()}` : ""}
                                                </p>
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setStatus({ message: "", warning: false });
                                                            setUpdateError("");
                                                            setEditingId(video._id);
                                                        }}
                                                        className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                                                    >
                                                        Edit details
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setDeleteError("");
                                                            setDeleteTarget(video);
                                                        }}
                                                        className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                        {pagination?.totalPages > 1 && (
                            <nav aria-label="My video pages" className="mt-8 flex items-center justify-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => current - 1)}
                                    disabled={page <= 1}
                                    className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-neutral-600">Page {page} of {pagination.totalPages}</span>
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => current + 1)}
                                    disabled={page >= pagination.totalPages}
                                    className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </nav>
                        )}
                    </>
                ) : !error ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
                        <h2 className="text-lg font-semibold text-neutral-900">You haven’t uploaded any videos yet</h2>
                        <p className="mt-2 text-sm text-neutral-600">Your standalone videos will appear here after you upload them.</p>
                        <Link to="/videos/upload" className="mt-5 inline-block rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white">
                            Upload your first video
                        </Link>
                    </div>
                ) : null}
            </div>

            {deleteTarget && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-video-title"
                        aria-describedby="delete-video-description"
                        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
                    >
                        <h2 id="delete-video-title" className="text-xl font-bold text-neutral-900">Permanently delete this video?</h2>
                        <p id="delete-video-description" className="mt-3 text-sm leading-6 text-neutral-600">
                            “{deleteTarget.title}” and its comments, likes, playlist entries, and watch-history entries will be deleted. This cannot be undone.
                        </p>
                        {deleteError && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{deleteError}</p>}
                        <div className="mt-7 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                disabled={deleting}
                                className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={removeVideo}
                                disabled={deleting}
                                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Permanently delete"}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </Container>
    );
}

export default MyVideos;
