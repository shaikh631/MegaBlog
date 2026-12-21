import { apiRequest } from "./api.js";

function toFrontendPost(post) {
    return {
        ...post,
        $id: post.slug,
        Title: post.title,
        Context: post.content,
        FeaturedImage: post.featuredImage,
        videoUrl: post.videoUrl,
        UserId: post.owner?._id ?? post.owner,
        UserName: post.owner?.fullName ?? "Unknown Author",
        $createdAt: post.createdAt,
    };
}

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

class PostsService {
    async getPosts() {
        const posts = await apiRequest("/posts");
        return posts.map(toFrontendPost);
    }

    async getMyPosts() {
        const posts = await apiRequest("/posts/mine");
        return posts.map(toFrontendPost);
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
