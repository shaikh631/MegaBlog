import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Container } from "../components";
import VideoPlayer from "../components/VideoPlayer.jsx";
import videosService from "../services/videos.js";

function VideoWatch() {
    const { videoId } = useParams();
    const [videoState, setVideoState] = useState({ id: "", video: null, error: "" });
    const video = videoState.id === videoId ? videoState.video : null;
    const error = videoState.id === videoId ? videoState.error : "";
    const onWatched = () => {
        setVideoState((current) => current.id === videoId && current.video
            ? { ...current, video: { ...current.video, views: (current.video.views || 0) + 1 } }
            : current);
    };

    useEffect(() => {
        let isCurrent = true;
        videosService.getVideo(videoId)
            .then((data) => {
                if (isCurrent) setVideoState({ id: videoId, video: data, error: "" });
            })
            .catch((requestError) => {
                if (isCurrent) setVideoState({ id: videoId, video: null, error: requestError.message });
            });
        return () => {
            isCurrent = false;
        };
    }, [videoId]);

    return (
        <Container>
            <div className="mx-auto max-w-7xl py-6 sm:py-9">
                <Link to="/videos/explore" className="mb-5 inline-block text-sm font-semibold text-neutral-600 hover:text-neutral-950">
                    ← Browse videos
                </Link>
                {error ? (
                    <div className="rounded-2xl bg-red-50 p-6 text-center text-red-700" role="alert">{error}</div>
                ) : video ? (
                    <VideoPlayer key={video._id} video={video} onWatched={onWatched} />
                ) : (
                    <div className="space-y-4" aria-label="Loading video">
                        <div className="aspect-video animate-pulse rounded-2xl bg-neutral-200" />
                        <div className="h-6 w-2/3 animate-pulse rounded bg-neutral-200" />
                        <div className="h-20 animate-pulse rounded-2xl bg-neutral-200" />
                    </div>
                )}
            </div>
        </Container>
    );
}

export default VideoWatch;
