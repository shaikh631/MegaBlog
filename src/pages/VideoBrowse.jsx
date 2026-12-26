import { useEffect, useState } from "react";
import { Container } from "../components";
import VideoCard from "../components/VideoCard.jsx";
import videosService from "../services/videos.js";

function VideoBrowse({ mode = "home" }) {
    const [page, setPage] = useState(1);
    const [query, setQuery] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [resultState, setResultState] = useState({ key: "", data: null, error: "" });
    const [playlists, setPlaylists] = useState([]);
    const [playlistError, setPlaylistError] = useState("");
    const isLikedVideos = mode === "liked";
    const isExplore = mode === "explore";
    const requestKey = `${mode}:${page}:${query}`;
    const isCurrentResult = resultState.key === requestKey;
    const result = isCurrentResult ? resultState.data : null;
    const loading = !isCurrentResult;
    const error = isCurrentResult ? resultState.error : "";

    useEffect(() => {
        let isCurrent = true;
        const request = isLikedVideos
            ? videosService.getLikedVideos(page)
            : isExplore
                ? videosService.exploreVideos(query, page)
                : videosService.getVideos(page);

        request
            .then((data) => {
                if (isCurrent) setResultState({ key: requestKey, data, error: "" });
            })
            .catch((requestError) => {
                if (isCurrent) setResultState({ key: requestKey, data: null, error: requestError.message });
            });
        return () => {
            isCurrent = false;
        };
    }, [isExplore, isLikedVideos, mode, page, query, requestKey]);

    useEffect(() => {
        let isCurrent = true;
        videosService.getPlaylists()
            .then((data) => {
                if (isCurrent) setPlaylists(data);
            })
            .catch((requestError) => {
                if (isCurrent) setPlaylistError(requestError.message);
            });
        return () => {
            isCurrent = false;
        };
    }, []);

    const addToPlaylist = async (playlistId, video) => {
        await videosService.addVideoToPlaylist(playlistId, video._id);
        setPlaylists((current) => current.map((playlist) => playlist._id === playlistId
            ? { ...playlist, videos: [...(playlist.videos || []), video] }
            : playlist));
    };

    const submitSearch = (event) => {
        event.preventDefault();
        setPage(1);
        setQuery(searchInput.trim());
    };

    const title = isLikedVideos ? "Liked videos" : isExplore ? "Explore videos" : "Videos";
    const description = isLikedVideos
        ? "Videos you have liked."
        : isExplore
            ? "Search and discover videos."
            : "Recently published videos from the MegaBlog community.";

    return (
        <Container>
            <div className="mx-auto max-w-7xl py-8 sm:py-10">
                <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">MegaBlog video</p>
                        <h1 className="mt-2 text-3xl font-bold text-neutral-950">{title}</h1>
                        <p className="mt-2 text-neutral-600">{description}</p>
                    </div>
                    {isExplore && (
                        <form onSubmit={submitSearch} role="search" className="flex w-full gap-2 sm:w-auto">
                            <label htmlFor="video-search" className="sr-only">Search videos</label>
                            <input
                                id="video-search"
                                type="search"
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                                maxLength={100}
                                placeholder="Search videos"
                                className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-neutral-800 sm:w-72"
                            />
                            <button type="submit" className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700">
                                Search
                            </button>
                        </form>
                    )}
                </header>

                {error && <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
                {playlistError && <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800" role="alert">Playlist actions are unavailable: {playlistError}</p>}

                {loading ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {Array.from({ length: 6 }, (_, index) => (
                            <div key={index} className="animate-pulse overflow-hidden rounded-2xl bg-white">
                                <div className="aspect-video bg-neutral-200" />
                                <div className="space-y-2 p-4">
                                    <div className="h-4 w-3/4 rounded bg-neutral-200" />
                                    <div className="h-3 w-1/2 rounded bg-neutral-200" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : result?.items?.length ? (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {result.items.map((video) => (
                                <VideoCard
                                    key={video._id}
                                    video={video}
                                    playlists={playlists}
                                    onAddToPlaylist={addToPlaylist}
                                />
                            ))}
                        </div>
                        {result.pagination?.totalPages > 1 && (
                            <nav aria-label="Video pages" className="mt-8 flex items-center justify-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => current - 1)}
                                    disabled={page <= 1}
                                    className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-neutral-600">Page {page} of {result.pagination.totalPages}</span>
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => current + 1)}
                                    disabled={page >= result.pagination.totalPages}
                                    className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </nav>
                        )}
                    </>
                ) : !error ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
                        <h2 className="text-lg font-semibold text-neutral-900">
                            {isLikedVideos ? "No liked videos yet" : "No videos found"}
                        </h2>
                        <p className="mt-2 text-sm text-neutral-600">
                            {isLikedVideos ? "Videos you like will appear here." : "Try another search or check back later."}
                        </p>
                    </div>
                ) : null}
            </div>
        </Container>
    );
}

export default VideoBrowse;
