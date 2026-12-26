import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container } from "../components";
import videosService from "../services/videos.js";

const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
const MAX_THUMBNAIL_SIZE = 10 * 1024 * 1024;

function VideoUpload() {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [videoFile, setVideoFile] = useState(null);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [videoPreview, setVideoPreview] = useState("");
    const [thumbnailPreview, setThumbnailPreview] = useState("");
    const previewUrls = useRef({ video: "", thumbnail: "" });

    useEffect(() => () => {
        Object.values(previewUrls.current).forEach((url) => {
            if (url) URL.revokeObjectURL(url);
        });
    }, []);

    const updatePreview = (kind, file, setFile, setPreview) => {
        const previousUrl = previewUrls.current[kind];
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        const nextUrl = file ? URL.createObjectURL(file) : "";
        previewUrls.current[kind] = nextUrl;
        setFile(file);
        setPreview(nextUrl);
    };

    const submit = async (event) => {
        event.preventDefault();
        setError("");
        if (!videoFile) {
            setError("Choose a video file.");
            return;
        }
        if (!videoFile.type.startsWith("video/")) {
            setError("Choose a valid video file.");
            return;
        }
        if (thumbnailFile && !["image/jpeg", "image/png", "image/webp"].includes(thumbnailFile.type)) {
            setError("Choose a JPG, PNG, or WebP thumbnail.");
            return;
        }
        if (videoFile.size > MAX_VIDEO_SIZE) {
            setError("The video must be 100 MB or smaller (104,857,600 bytes).");
            return;
        }
        if (thumbnailFile && thumbnailFile.size > MAX_THUMBNAIL_SIZE) {
            setError("The thumbnail must be smaller than 10 MB.");
            return;
        }

        setSaving(true);
        try {
            const video = await videosService.uploadVideo({
                title,
                description,
                video: videoFile,
                thumbnail: thumbnailFile,
            });
            navigate(`/videos/${video._id}`);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    };

    const inputClass = "mt-2 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-neutral-800";

    return (
        <Container>
            <div className="mx-auto max-w-4xl py-8 sm:py-10">
                <header className="mb-7">
                    <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">MegaBlog video</p>
                    <h1 className="mt-2 text-3xl font-bold text-neutral-950">Upload a video</h1>
                    <p className="mt-2 text-neutral-600">Add a title and description. A thumbnail is optional.</p>
                </header>

                <form onSubmit={submit} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8">
                    {error && <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
                    <div className="grid gap-6 lg:grid-cols-2">
                        <label className="block text-sm font-semibold text-neutral-800">
                            Video file
                            <input
                                type="file"
                                accept="video/*"
                                required
                                onChange={(event) => updatePreview("video", event.target.files?.[0] || null, setVideoFile, setVideoPreview)}
                                className={inputClass}
                            />
                            <span className="mt-1 block text-xs font-normal text-neutral-500">Maximum size: 100 MB (104,857,600 bytes).</span>
                            {videoPreview && (
                                <video
                                    src={videoPreview}
                                    controls
                                    preload="metadata"
                                    className="mt-3 aspect-video w-full rounded-xl bg-black"
                                />
                            )}
                        </label>

                        <label className="block text-sm font-semibold text-neutral-800">
                            Thumbnail image (optional)
                            <input
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={(event) => updatePreview("thumbnail", event.target.files?.[0] || null, setThumbnailFile, setThumbnailPreview)}
                                className={inputClass}
                            />
                            <span className="mt-1 block text-xs font-normal text-neutral-500">Optional JPG, PNG, or WebP image; maximum size: 10 MB.</span>
                            {thumbnailPreview && (
                                <img src={thumbnailPreview} alt="Video thumbnail preview" className="mt-3 aspect-video w-full rounded-xl bg-neutral-100 object-cover" />
                            )}
                        </label>
                    </div>

                    <div className="mt-6 grid gap-5">
                        <label className="block text-sm font-semibold text-neutral-800">
                            Title
                            <input
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                maxLength={200}
                                required
                                className={inputClass}
                            />
                        </label>
                        <label className="block text-sm font-semibold text-neutral-800">
                            Description
                            <textarea
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                maxLength={5000}
                                rows={5}
                                required
                                className={inputClass}
                            />
                        </label>
                    </div>

                    <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => navigate("/videos")}
                            disabled={saving}
                            className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-50"
                        >
                            {saving ? "Uploading..." : "Publish video"}
                        </button>
                    </div>
                </form>
            </div>
        </Container>
    );
}

export default VideoUpload;