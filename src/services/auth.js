import { ApiClientError, apiRequest } from "./api.js";

class AuthService {
    async createAccount({ name, username, email, password, avatar }) {
        const formData = new FormData();
        formData.set("fullName", name.trim());
        formData.set("username", username.trim().toLowerCase());
        formData.set("email", email.trim().toLowerCase());
        formData.set("password", password);
        formData.set("avatar", avatar[0]);

        return apiRequest("/users/register", { method: "POST", body: formData });
    }

    async login({ email, password }) {
        return apiRequest("/users/login", {
            method: "POST",
            body: { email: email.trim().toLowerCase(), password },
        });
    }

    async getCurrentUser() {
        try {
            return await apiRequest("/users/current-user");
        } catch (error) {
            if (error instanceof ApiClientError && error.status === 401) {
                return null;
            }
            throw error;
        }
    }

    async logout() {
        return apiRequest("/users/logout", { method: "POST" });
    }

    async updateEmail(email) {
        return apiRequest("/users/update-account", {
            method: "PATCH",
            body: { email: email.trim().toLowerCase() },
        });
    }

    async changePassword({ currentPassword, newPassword, confirmPassword }) {
        return apiRequest("/users/change-password", {
            method: "POST",
            body: {
                OldPassword: currentPassword,
                NewPassword: newPassword,
                ConfirmPassword: confirmPassword,
            },
        });
    }

    async deleteAccount() {
        return apiRequest("/users/delete-account", { method: "DELETE" });
    }
}

const authService = new AuthService();

export default authService;
