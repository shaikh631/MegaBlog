import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Container } from "../components";
import VideoCard from "../components/VideoCard.jsx";
import videosService from "../services/videos.js";

function getId(value) {
    return typeof value === "string" ? value : value?._id?.toString();
}

function Playlists() {
    const { playlistId } = useParams();
    const [playlists, setPlaylists] = useState([]);
    const [videosState, setVideosState] = useState({ playlistId: "", videos: null, error: "" });
    const [playlistName, setPlaylistName] = useState("");
    const [description, setDescription] = useState("");
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [loadingPlaylists, setLoadingPlaylists] = useState(true);
    const [formError, setFormError] = useState("");
    const [playlistError, setPlaylistError] = useState("");
    const [status, setStatus] = useState("");
    const currentVideosState = videosState.playlistId === playlistId ? videosState : null;
    const videos = currentVideosState?.videos || [];
    const error = currentVideosState?.error || "";
    const loadingVideos = Boolean(playlistId && !currentVideosState);

    useEffect(() => {
        let isCurrent = true;
        videosService.getPlaylists()
            .then((result) => {
                if (isCurrent) setPlaylists(result);
            })
            .catch((requestError) => {
                if (isCurrent) setPlaylistError(requestError.message);
            })
            .finally(() => {
                if (isCurrent) setLoadingPlaylists(false);
            });
        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        if (!playlistId) return undefined;

        let isCurrent = true;
        videosService.getPlaylistVideos(playlistId)
            .then((result) => {
                if (isCurrent) setVideosState({ playlistId, videos: result, error: "" });
            })
            .catch((requestError) => {
                if (isCurrent) setVideosState({ playlistId, videos: null, error: requestError.message });
            });
        return () => {
            isCurrent = false;
        };
    }, [playlistId]);

    const createPlaylist = async (event) => {
        event.preventDefault();
        setCreating(true);
        setFormError("");
        setStatus("");
        try {
            const playlist = await videosService.createPlaylist({ playlistName, description });
            setPlaylists((current) => [playlist, ...current]);
            setPlaylistName("");
            setDescription("");
            setShowCreateForm(false);
            setStatus("Playlist created.");
        } catch (requestError) {
            setFormError(requestError.message);
        } finally {
            setCreating(false);
        }
    };

    const addToPlaylist = async (targetPlaylistId, video) => {
        await videosService.addVideoToPlaylist(targetPlaylistId, getId(video));
        setPlaylists((current) => current.map((playlist) => getId(playlist) === targetPlaylistId
            ? { ...playlist, videos: [...(playlist.videos || []), video] }
            : playlist));
    };

    const removeFromPlaylist = async (currentPlaylistId, video) => {
        await videosService.removeVideoFromPlaylist(currentPlaylistId, getId(video));
        setVideosState((current) => current.playlistId === currentPlaylistId
            ? { ...current, videos: current.videos.filter((item) => getId(item) !== getId(video)) }
            : current);
        setPlaylists((current) => current.map((playlist) => getId(playlist) === currentPlaylistId
            ? {
                ...playlist,
                videos: (playlist.videos || []).filter((item) => getId(item) !== getId(video)),
            }
            : playlist));
        setStatus("Video removed from playlist.");
    };

    const playlist = playlists.find((item) => getId(item) === playlistId);

    if (!playlistId) {
        return (
            <Container>
                <div className="mx-auto max-w-7xl py-8 sm:py-10">
                    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Your videos</p>
                            <h1 className="mt-2 text-3xl font-bold text-neutral-950">Playlists</h1>
                            <p className="mt-2 text-neutral-600">Create a playlist and organize videos you want to watch.</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setFormError("");
                                setShowCreateForm((current) => !current);
                            }}
                            className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700"
                        >
                            {showCreateForm ? "Cancel" : "Create playlist"}
                        </button>
                    </header>
                    {formError && <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{formError}</p>}
                    {playlistError && <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{playlistError}</p>}
                    {status && <p className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700" role="status">{status}</p>}
                    {showCreateForm && (
                        <form onSubmit={createPlaylist} className="mb-7 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
                            <h2 className="text-lg font-semibold text-neutral-900">New playlist</h2>
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <label className="block text-sm font-medium text-neutral-800">
                                    Playlist name
                                    <input
                                        value={playlistName}
                                        onChange={(event) => setPlaylistName(event.target.value)}
                                        maxLength={100}
                                        required
                                        className="mt-2 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-neutral-800"
                                    />
                                </label>
                                <label className="block text-sm font-medium text-neutral-800">
                                    Description
                                    <textarea
                                        value={description}
                                        onChange={(event) => setDescription(event.target.value)}
                                        maxLength={1000}
                                        rows={2}
                                        required
                                        className="mt-2 w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none focus:border-neutral-800"
                                    />
                                </label>
                            </div>
                            <button
                                type="submit"
                                disabled={creating}
                                className="mt-4 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                            >
                                {creating ? "Creating..." : "Save playlist"}
                            </button>
                        </form>
                    )}
                    {loadingPlaylists ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading playlists">
                            {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-36 animate-pulse rounded-2xl bg-neutral-200" />)}
                        </div>
                    ) : playlists.length ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {playlists.map((item) => (
                                <Link
                                    key={getId(item)}
                                    to={`/videos/playlists/${getId(item)}`}
                                    className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                >
                                    <h2 className="text-lg font-semibold text-neutral-900">{item.playlistName}</h2>
                                    <p className="mt-2 line-clamp-3 text-sm text-neutral-600">{item.description}</p>
                                    <p className="mt-4 text-sm font-medium text-neutral-500">{(item.videos || []).length} videos</p>
                                </Link>
                            ))}
                        </div>
                    ) : !playlistError ? (
                        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
                            <h2 className="text-lg font-semibold text-neutral-900">No playlists yet</h2>
                            <p className="mt-2 text-sm text-neutral-600">Create your first playlist to collect videos.</p>
                        </div>
                    ) : null}
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <div className="mx-auto max-w-7xl py-8 sm:py-10">
                <Link to="/videos/playlists" className="text-sm font-semibold text-neutral-600 hover:text-neutral-950">← All playlists</Link>
                <header className="mb-7 mt-4">
                    <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Playlist</p>
                    <h1 className="mt-2 text-3xl font-bold text-neutral-950">{playlist?.playlistName || "Playlist videos"}</h1>
                    {playlist?.description && <p className="mt-2 text-neutral-600">{playlist.description}</p>}
                </header>
                {error && <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
                {status && <p className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700" role="status">{status}</p>}
                {loadingVideos || loadingPlaylists ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading playlist">
                        {Array.from({ length: 3 }, (_, index) => <div key={index} className="aspect-video animate-pulse rounded-2xl bg-neutral-200" />)}
                    </div>
                ) : videos.length ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {videos.map((video) => (
                            <VideoCard
                                key={getId(video)}
                                video={video}
                                playlists={playlists}
                                currentPlaylistId={playlistId}
                                onAddToPlaylist={addToPlaylist}
                                onRemoveFromPlaylist={removeFromPlaylist}
                            />
                        ))}
                    </div>
                ) : !error ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
                        <h2 className="text-lg font-semibold text-neutral-900">This playlist is empty</h2>
                        <p className="mt-2 text-sm text-neutral-600">Add videos from Home, Explore, or your watch history.</p>
                    </div>
                ) : null}
            </div>
        </Container>
    );
}

export default Playlists;
