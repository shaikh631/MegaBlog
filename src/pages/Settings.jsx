import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container } from "../components";
import authService from "../services/auth.js";
import { login } from "../store/authSlice.js";

function Settings() {
    const dispatch = useDispatch();
    const userData = useSelector((state) => state.auth.userData);
    const [email, setEmail] = useState(userData?.email || "");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState("");
    const [feedback, setFeedback] = useState({ type: "", message: "" });

    const saveEmail = async (event) => {
        event.preventDefault();
        setSaving("email");
        setFeedback({ type: "", message: "" });

        try {
            const updatedUser = await authService.updateEmail(email);
            dispatch(login({ userData: updatedUser }));
            setEmail(updatedUser.email);
            setFeedback({ type: "success", message: "Your email address has been updated." });
        } catch (error) {
            setFeedback({ type: "error", message: error.message });
        } finally {
            setSaving("");
        }
    };

    const savePassword = async (event) => {
        event.preventDefault();
        if (newPassword !== confirmPassword) {
            setFeedback({ type: "error", message: "New password and confirmation do not match." });
            return;
        }

        setSaving("password");
        setFeedback({ type: "", message: "" });

        try {
            await authService.changePassword({ currentPassword, newPassword, confirmPassword });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setFeedback({ type: "success", message: "Your password has been changed." });
        } catch (error) {
            setFeedback({ type: "error", message: error.message });
        } finally {
            setSaving("");
        }
    };

    const fieldClass = "mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10";

    return (
        <Container>
            <div className="mx-auto max-w-3xl py-10 sm:py-14">
                <header className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Account</p>
                    <h1 className="mt-2 text-3xl font-bold text-neutral-900">Settings</h1>
                    <p className="mt-2 text-neutral-600">Manage your sign-in email and password.</p>
                </header>

                {feedback.message && (
                    <p
                        className={`mb-6 rounded-xl px-4 py-3 text-sm ${
                            feedback.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
                        }`}
                        role={feedback.type === "error" ? "alert" : "status"}
                    >
                        {feedback.message}
                    </p>
                )}

                <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
                    <h2 className="text-lg font-semibold text-neutral-900">Email address</h2>
                    <p className="mt-1 text-sm text-neutral-600">Use an address you can access to sign in.</p>
                    <form onSubmit={saveEmail} className="mt-5">
                        <label htmlFor="settings-email" className="block text-sm font-medium text-neutral-800">
                            Email
                        </label>
                        <input
                            id="settings-email"
                            type="email"
                            autoComplete="email"
                            required
                            maxLength={254}
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className={fieldClass}
                        />
                        <button
                            type="submit"
                            disabled={Boolean(saving) || email.trim().toLowerCase() === userData?.email?.toLowerCase()}
                            className="mt-4 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving === "email" ? "Saving..." : "Update email"}
                        </button>
                    </form>
                </section>

                <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
                    <h2 className="text-lg font-semibold text-neutral-900">Change password</h2>
                    <p className="mt-1 text-sm text-neutral-600">Enter your current password, then choose a new one.</p>
                    <form onSubmit={savePassword} className="mt-5 space-y-4">
                        <label htmlFor="current-password" className="block text-sm font-medium text-neutral-800">
                            Current password
                            <input
                                id="current-password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={currentPassword}
                                onChange={(event) => setCurrentPassword(event.target.value)}
                                className={fieldClass}
                            />
                        </label>
                        <label htmlFor="new-password" className="block text-sm font-medium text-neutral-800">
                            New password
                            <input
                                id="new-password"
                                type="password"
                                autoComplete="new-password"
                                minLength={6}
                                required
                                value={newPassword}
                                onChange={(event) => setNewPassword(event.target.value)}
                                className={fieldClass}
                            />
                        </label>
                        <label htmlFor="confirm-password" className="block text-sm font-medium text-neutral-800">
                            Confirm new password
                            <input
                                id="confirm-password"
                                type="password"
                                autoComplete="new-password"
                                minLength={6}
                                required
                                value={confirmPassword}
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                className={fieldClass}
                            />
                        </label>
                        <button
                            type="submit"
                            disabled={Boolean(saving)}
                            className="rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving === "password" ? "Saving..." : "Change password"}
                        </button>
                    </form>
                </section>
            </div>
        </Container>
    );
}

export default Settings;
