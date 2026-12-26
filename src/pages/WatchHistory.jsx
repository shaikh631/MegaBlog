import { useEffect, useState } from "react";
import { Container } from "../components";
import VideoCard from "../components/VideoCard.jsx";
import videosService from "../services/videos.js";

function WatchHistory() {
    const [videos, setVideos] = useState([]);
    const [playlists, setPlaylists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [clearing, setClearing] = useState(false);
    const [error, setError] = useState("");
    const [playlistError, setPlaylistError] = useState("");
    const [status, setStatus] = useState("");

    useEffect(() => {
        let isCurrent = true;
        videosService.getWatchHistory()
            .then((result) => {
                if (isCurrent) setVideos(result);
            })
            .catch((requestError) => {
                if (isCurrent) setError(requestError.message);
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });
        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        let isCurrent = true;
        videosService.getPlaylists()
            .then((result) => {
                if (isCurrent) setPlaylists(result);
            })
            .catch((requestError) => {
                if (isCurrent) setPlaylistError(requestError.message);
            });
        return () => {
            isCurrent = false;
        };
    }, []);

    const clearHistory = async () => {
        setClearing(true);
        setError("");
        setStatus("");
        try {
            await videosService.clearWatchHistory();
            setVideos([]);
            setStatus("Watch history cleared.");
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setClearing(false);
        }
    };

    const addToPlaylist = async (playlistId, video) => {
        await videosService.addVideoToPlaylist(playlistId, video._id);
        setPlaylists((current) => current.map((playlist) => playlist._id === playlistId
            ? { ...playlist, videos: [...(playlist.videos || []), video] }
            : playlist));
    };

    return (
        <Container>
            <div className="mx-auto max-w-7xl py-8 sm:py-10">
                <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Your videos</p>
                        <h1 className="mt-2 text-3xl font-bold text-neutral-950">Watch history</h1>
                        <p className="mt-2 text-neutral-600">Videos you have watched recently.</p>
                    </div>
                    <button
                        type="button"
                        onClick={clearHistory}
                        disabled={loading || clearing || videos.length === 0}
                        className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {clearing ? "Clearing..." : "Clear history"}
                    </button>
                </header>
                {error && <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
                {playlistError && <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800" role="alert">Playlist actions are unavailable: {playlistError}</p>}
                {status && <p className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700" role="status">{status}</p>}
                {loading ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading watch history">
                        {Array.from({ length: 3 }, (_, index) => <div key={index} className="aspect-video animate-pulse rounded-2xl bg-neutral-200" />)}
                    </div>
                ) : videos.length ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {videos.map((video) => (
                            <VideoCard
                                key={video._id}
                                video={video}
                                playlists={playlists}
                                onAddToPlaylist={addToPlaylist}
                            />
                        ))}
                    </div>
                ) : !error ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
                        <h2 className="text-lg font-semibold text-neutral-900">Your watch history is empty</h2>
                        <p className="mt-2 text-sm text-neutral-600">Videos you play will appear here.</p>
                    </div>
                ) : null}
            </div>
        </Container>
    );
}

export default WatchHistory;
