import { apiRequest } from "./api.js";
import { toFrontendPost } from "./postNormalization.js";

function toFormData({ title, slug, content, status, image, video, removeImage, removeVideo }) {
    const formData = new FormData();
    formData.set("title", title.trim());
    formData.set("slug", slug.trim().toLowerCase());
    formData.set("content", content);
    formData.set("status", status);
    if (image?.[0]) {
        formData.set("featuredImage", image[0]);
    }
    if (video?.[0]) {
        formData.set("video", video[0]);
    }
    if (removeImage) {
        formData.set("removeImage", "true");
    }
    if (removeVideo) {
        formData.set("removeVideo", "true");
    }
    return formData;
}

function toPostPage(result) {
    if (Array.isArray(result)) {
        return { items: result.map(toFrontendPost), pagination: null };
    }

    return {
        ...result,
        items: (result.items ?? []).map(toFrontendPost),
    };
}

class PostsService {
    async getPosts(page = 1, limit = 12) {
        const result = await apiRequest(`/posts?page=${page}&limit=${limit}`);
        return toPostPage(result);
    }

    async getMyPosts(page = 1, limit = 12) {
        const result = await apiRequest(`/posts/mine?page=${page}&limit=${limit}`);
        return toPostPage(result);
    }

    async getPost(slug) {
        const post = await apiRequest(`/posts/${encodeURIComponent(slug)}`);
        return toFrontendPost(post);
    }

    async getPostForEdit(slug) {
        const post = await apiRequest(`/posts/manage/${encodeURIComponent(slug)}`);
        return toFrontendPost(post);
    }

    async createPost(data) {
        const post = await apiRequest("/posts", {
            method: "POST",
            body: toFormData(data),
        });
        return toFrontendPost(post);
    }

    async updatePost(slug, data) {
        const post = await apiRequest(`/posts/${encodeURIComponent(slug)}`, {
            method: "PATCH",
            body: toFormData(data),
        });
        return toFrontendPost(post);
    }

    async deletePost(slug) {
        return apiRequest(`/posts/${encodeURIComponent(slug)}`, { method: "DELETE" });
    }

    async likePost(slug) {
        return apiRequest(`/posts/${encodeURIComponent(slug)}/like`, { method: "PUT" });
    }

    async unlikePost(slug) {
        return apiRequest(`/posts/${encodeURIComponent(slug)}/like`, { method: "DELETE" });
    }

    async getComments(slug, page = 1, limit = 20) {
        return apiRequest(`/posts/${encodeURIComponent(slug)}/comments?page=${page}&limit=${limit}`);
    }

    async createComment(slug, content) {
        return apiRequest(`/posts/${encodeURIComponent(slug)}/comments`, {
            method: "POST",
            body: { content },
        });
    }

    async updateComment(commentId, content) {
        return apiRequest(`/posts/comments/${encodeURIComponent(commentId)}`, {
            method: "PATCH",
            body: { content },
        });
    }

    async deleteComment(commentId) {
        return apiRequest(`/posts/comments/${encodeURIComponent(commentId)}`, { method: "DELETE" });
    }

    getFilePreview(imageUrl) {
        return imageUrl;
    }

    getVideoPreview(videoUrl) {
        if (!videoUrl) return "";

        const uploadMarker = "/video/upload/";
        if (videoUrl.includes(uploadMarker)) {
            return videoUrl.replace(
                uploadMarker,
                `${uploadMarker}c_fill,w_400,h_300,q_auto,f_jpg,so_0/`
            );
        }

        return videoUrl;
    }
}

const postsService = new PostsService();

export default postsService;
