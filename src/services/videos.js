import { apiRequest } from "./api.js";

const videoIdPath = (videoId) => encodeURIComponent(videoId);

class VideosService {
    async getVideos(page = 1, limit = 12) {
        return apiRequest(`/videos?page=${page}&limit=${limit}`);
    }

    async exploreVideos(query = "", page = 1, limit = 12) {
        return apiRequest(
            `/videos/explore?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
        );
    }

    async getVideo(videoId) {
        return apiRequest(`/videos/${videoIdPath(videoId)}`);
    }

    async getMyVideos(page = 1, limit = 12) {
        return apiRequest(`/videos/mine?page=${page}&limit=${limit}`);
    }

    async updateVideo(videoId, { title, description }) {
        return apiRequest(`/videos/${videoIdPath(videoId)}`, {
            method: "PATCH",
            body: { title, description },
        });
    }

    async deleteVideo(videoId) {
        return apiRequest(`/videos/${videoIdPath(videoId)}`, { method: "DELETE" });
    }

    async uploadVideo({ title, description, video, thumbnail }) {
        const formData = new FormData();
        formData.set("title", title.trim());
        formData.set("description", description.trim());
        formData.set("video", video);
        if (thumbnail) formData.set("thumbnail", thumbnail);
        return apiRequest("/videos/upload", { method: "POST", body: formData });
    }

    async getLikedVideos(page = 1, limit = 12) {
        return apiRequest(`/videos/liked-videos?page=${page}&limit=${limit}`);
    }

    async getWatchHistory() {
        return apiRequest("/videos/watch-history");
    }

    async recordWatchHistory(videoId) {
        return apiRequest(`/videos/watch-history/${videoIdPath(videoId)}`, { method: "PUT" });
    }

    async clearWatchHistory() {
        return apiRequest("/videos/watch-history", { method: "DELETE" });
    }

    async getPlaylists() {
        return apiRequest("/videos/playlists");
    }

    async createPlaylist({ playlistName, description }) {
        return apiRequest("/videos/playlists", {
            method: "POST",
            body: { playlistName, description },
        });
    }

    async getPlaylistVideos(playlistId) {
        return apiRequest(`/videos/playlists/${encodeURIComponent(playlistId)}/videos`);
    }

    async addVideoToPlaylist(playlistId, videoId) {
        return apiRequest(
            `/videos/playlists/${encodeURIComponent(playlistId)}/videos/${videoIdPath(videoId)}`,
            { method: "POST" }
        );
    }

    async removeVideoFromPlaylist(playlistId, videoId) {
        return apiRequest(
            `/videos/playlists/${encodeURIComponent(playlistId)}/videos/${videoIdPath(videoId)}`,
            { method: "DELETE" }
        );
    }

    async likeVideo(videoId) {
        return apiRequest(`/videos/videos/${videoIdPath(videoId)}/like`, { method: "PUT" });
    }

    async unlikeVideo(videoId) {
        return apiRequest(`/videos/videos/${videoIdPath(videoId)}/like`, { method: "DELETE" });
    }

    async getComments(videoId, page = 1, limit = 20) {
        return apiRequest(`/videos/${videoIdPath(videoId)}/comments?page=${page}&limit=${limit}`);
    }

    async createComment(videoId, content) {
        return apiRequest(`/videos/${videoIdPath(videoId)}/comments`, {
            method: "POST",
            body: { content },
        });
    }

    async deleteComment(commentId) {
        return apiRequest(`/videos/comments/${encodeURIComponent(commentId)}`, { method: "DELETE" });
    }

    async likeComment(commentId) {
        return apiRequest(`/videos/comments/${encodeURIComponent(commentId)}/like`, { method: "PUT" });
    }

    async unlikeComment(commentId) {
        return apiRequest(`/videos/comments/${encodeURIComponent(commentId)}/like`, { method: "DELETE" });
    }
}

const videosService = new VideosService();

export default videosService;
