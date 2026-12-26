import { Link } from "react-router-dom";
import { useState } from "react";

function getId(value) {
    return typeof value === "string" ? value : value?._id?.toString();
}

function formatDuration(seconds) {
    if (!Number.isFinite(Number(seconds))) return "";
    const total = Math.max(0, Math.floor(Number(seconds)));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function VideoCard({ video, playlists = [], currentPlaylistId = "", onAddToPlaylist, onRemoveFromPlaylist }) {
    const videoId = getId(video);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const availablePlaylists = playlists.filter((playlist) =>
        getId(playlist) !== currentPlaylistId &&
        !(playlist.videos || []).some((item) => getId(item) === videoId)
    );

    const addToPlaylist = async () => {
        if (!selectedPlaylistId || !onAddToPlaylist) return;
        setBusy(true);
        setError("");
        setStatus("");
        try {
            await onAddToPlaylist(selectedPlaylistId, video);
            setStatus("Added to playlist.");
            setSelectedPlaylistId("");
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    };

    const removeFromPlaylist = async () => {
        if (!currentPlaylistId || !onRemoveFromPlaylist) return;
        setBusy(true);
        setError("");
        setStatus("");
        try {
            await onRemoveFromPlaylist(currentPlaylistId, video);
        } catch (requestError) {
            setError(requestError.message);
            setBusy(false);
        }
    };

    return (
        <article className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
            <Link to={`/videos/${videoId}`} aria-label={`Watch ${video.title || "video"}`} className="group block">
                <div className="relative aspect-video bg-neutral-100">
                    {video.thumbnail ? (
                        <img src={video.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:brightness-90" />
                    ) : (
                        <div className="flex h-full items-center justify-center text-sm text-neutral-500">No thumbnail</div>
                    )}
                    {formatDuration(video.duration) && (
                        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs text-white">
                            {formatDuration(video.duration)}
                        </span>
                    )}
                </div>
                <div className="p-4 pb-2">
                    <h2 className="line-clamp-2 font-semibold text-neutral-900 group-hover:text-neutral-700">
                        {video.title || "Untitled video"}
                    </h2>
                    {video.owner?.fullName && <p className="mt-1 text-sm text-neutral-600">{video.owner.fullName}</p>}
                    <p className="mt-1 text-xs text-neutral-500">
                        {Number(video.views || 0).toLocaleString()} views
                        {video.createdAt ? ` · ${new Date(video.createdAt).toLocaleDateString()}` : ""}
                    </p>
                </div>
            </Link>

            {(availablePlaylists.length > 0 || currentPlaylistId) && (
                <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
                    {currentPlaylistId ? (
                        <button
                            type="button"
                            onClick={removeFromPlaylist}
                            disabled={busy}
                            className="rounded-full border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                            {busy ? "Removing..." : "Remove from playlist"}
                        </button>
                    ) : null}
                    {availablePlaylists.length > 0 && (
                        <>
                            <label htmlFor={`playlist-${videoId}`} className="sr-only">Choose a playlist</label>
                            <select
                                id={`playlist-${videoId}`}
                                value={selectedPlaylistId}
                                onChange={(event) => setSelectedPlaylistId(event.target.value)}
                                className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-3 py-2 text-xs"
                            >
                                <option value="">Add to playlist...</option>
                                {availablePlaylists.map((playlist) => (
                                    <option key={getId(playlist)} value={getId(playlist)}>
                                        {playlist.playlistName}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={addToPlaylist}
                                disabled={!selectedPlaylistId || busy}
                                className="rounded-full bg-neutral-900 px-3 py-2 text-xs font-semibold text-white hover:bg-neutral-700 disabled:opacity-50"
                            >
                                {busy ? "Saving..." : "Add"}
                            </button>
                        </>
                    )}
                    {status && <p className="w-full text-xs text-green-700" role="status">{status}</p>}
                    {error && <p className="w-full text-xs text-red-700" role="alert">{error}</p>}
                </div>
            )}
        </article>
    );
}

export default VideoCard;
