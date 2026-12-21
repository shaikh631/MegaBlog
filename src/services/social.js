import { apiRequest } from "./api.js";
import { toFrontendPost } from "./postNormalization.js";

class SocialService {
    async getProfile(username) {
        return apiRequest(`/users/c/${encodeURIComponent(username)}`);
    }

    async getProfilePosts(username, page = 1, limit = 12) {
        const result = await apiRequest(
            `/users/c/${encodeURIComponent(username)}/posts?page=${page}&limit=${limit}`
        );
        return { ...result, items: result.items.map(toFrontendPost) };
    }

    async getFollowers(username, page = 1, limit = 20) {
        return apiRequest(`/users/c/${encodeURIComponent(username)}/followers?page=${page}&limit=${limit}`);
    }

    async getFollowing(username, page = 1, limit = 20) {
        return apiRequest(`/users/c/${encodeURIComponent(username)}/following?page=${page}&limit=${limit}`);
    }

    async searchUsers(query, page = 1, limit = 20) {
        return apiRequest(
            `/users/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
        );
    }

    async follow(username) {
        return apiRequest(`/users/c/${encodeURIComponent(username)}/follow`, { method: "PUT" });
    }

    async unfollow(username) {
        return apiRequest(`/users/c/${encodeURIComponent(username)}/follow`, { method: "DELETE" });
    }

    async updateProfile({ fullName, bio }) {
        return apiRequest("/users/update-account", {
            method: "PATCH",
            body: { fullName, bio },
        });
    }

    async updateAvatar(file) {
        const formData = new FormData();
        formData.set("avatar", file);
        return apiRequest("/users/update-avatar", { method: "PATCH", body: formData });
    }

    async updateCoverImage(file) {
        const formData = new FormData();
        formData.set("coverImage", file);
        return apiRequest("/users/update-coverImage", { method: "PATCH", body: formData });
    }
}

const socialService = new SocialService();

export default socialService;
