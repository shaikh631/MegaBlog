import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Container } from "../components";
import Pagination from "../components/Pagination.jsx";
import postsService from "../services/posts.js";
import socialService from "../services/social.js";
import { login } from "../store/authSlice.js";

function Profile() {
    const { username } = useParams();
    const dispatch = useDispatch();
    const userData = useSelector((state) => state.auth.userData);
    const [profileState, setProfileState] = useState(null);
    const [postPageState, setPostPageState] = useState(null);
    const [page, setPage] = useState(1);
    const [following, setFollowing] = useState(false);
    const [followBusy, setFollowBusy] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [uploadingMedia, setUploadingMedia] = useState("");
    const [editing, setEditing] = useState(false);
    const [fullName, setFullName] = useState("");
    const [bio, setBio] = useState("");
    const [profileError, setProfileError] = useState(null);
    const [postsError, setPostsError] = useState(null);
    const [actionError, setActionError] = useState("");
    const isOwnProfile = userData?.username?.toLowerCase() === username?.toLowerCase();
    const profile = profileState?.username === username ? profileState.data : null;
    const postPage = postPageState?.username === username && postPageState.page === page
        ? postPageState.data
        : null;
    const profileErrorMessage = profileError?.username === username ? profileError.message : "";
    const postsErrorMessage = postsError?.username === username && postsError.page === page
        ? postsError.message
        : "";
    const error = actionError || profileErrorMessage || postsErrorMessage;
    const loadingProfile = !profile && !profileErrorMessage;
    const loadingPosts = !postPage && !postsErrorMessage;

    useEffect(() => {
        let isCurrent = true;
        socialService.getProfile(username)
            .then((result) => {
                if (!isCurrent) return;
                setProfileState({ username, data: result });
                setProfileError(null);
                setFollowing(result.isFollowing);
                setFullName(result.fullName || "");
                setBio(result.bio || "");
            })
            .catch((requestError) => {
                if (isCurrent) setProfileError({ username, message: requestError.message });
            });

        return () => {
            isCurrent = false;
        };
    }, [username]);

    useEffect(() => {
        let isCurrent = true;
        socialService.getProfilePosts(username, page)
            .then((result) => {
                if (isCurrent) {
                    setPostPageState({ username, page, data: result });
                    setPostsError(null);
                }
            })
            .catch((requestError) => {
                if (isCurrent) setPostsError({ username, page, message: requestError.message });
            });

        return () => {
            isCurrent = false;
        };
    }, [username, page]);

    const toggleFollow = async () => {
        setFollowBusy(true);
        setActionError("");
        try {
            const result = following
                ? await socialService.unfollow(username)
                : await socialService.follow(username);
            setFollowing(result.isFollowing);
            setProfileState((current) => current?.username === username
                ? {
                    ...current,
                    data: {
                        ...current.data,
                        isFollowing: result.isFollowing,
                        subscribersCount: result.followersCount,
                        followersCount: result.followersCount,
                    },
                }
                : current);
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setFollowBusy(false);
        }
    };

    const saveProfile = async (event) => {
        event.preventDefault();
        setSavingProfile(true);
        setActionError("");
        try {
            const updatedUser = await socialService.updateProfile({ fullName, bio });
            setProfileState((current) => current?.username === username
                ? { ...current, data: { ...current.data, fullName: updatedUser.fullName, bio: updatedUser.bio } }
                : current);
            dispatch(login({ userData: updatedUser }));
            setEditing(false);
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setSavingProfile(false);
        }
    };

    const uploadProfileMedia = async (event, mediaType) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (!file) return;

        setUploadingMedia(mediaType);
        setActionError("");
        try {
            const updatedUser = mediaType === "avatar"
                ? await socialService.updateAvatar(file)
                : await socialService.updateCoverImage(file);
            setProfileState((current) => current?.username === username
                ? { ...current, data: { ...current.data, avatar: updatedUser.avatar, coverImage: updatedUser.coverImage } }
                : current);
            dispatch(login({ userData: updatedUser }));
        } catch (requestError) {
            setActionError(requestError.message);
        } finally {
            setUploadingMedia("");
        }
    };

    if (loadingProfile && !profile) {
        return <p className="py-16 text-center text-gray-600">Loading profile...</p>;
    }

    if (error && !profile) {
        return <p className="py-16 text-center text-red-600" role="alert">{error}</p>;
    }

    if (!profile) return null;

    const posts = postPage?.items ?? [];
    const pagination = postPage?.pagination;

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            <div className="relative h-48 overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 sm:h-64">
                {profile.coverImage && (
                    <img src={profile.coverImage} alt="" className="h-full w-full object-cover" />
                )}
                {isOwnProfile && (
                    <label className="absolute bottom-4 right-4 cursor-pointer rounded-full bg-black/60 px-4 py-2 text-sm font-medium text-white transition hover:bg-black/75">
                        {uploadingMedia === "cover" ? "Uploading..." : "Change cover"}
                        <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            disabled={Boolean(uploadingMedia)}
                            onChange={(event) => uploadProfileMedia(event, "cover")}
                        />
                    </label>
                )}
            </div>
            <Container>
                <section className="relative mx-auto -mt-14 max-w-5xl rounded-2xl bg-white p-5 shadow-lg sm:-mt-16 sm:p-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                        <div className="relative h-28 w-28 shrink-0">
                            <img
                                src={profile.avatar}
                                alt={`${profile.fullName}'s profile`}
                                className="h-28 w-28 rounded-full border-4 border-white bg-gray-100 object-cover shadow"
                            />
                            {isOwnProfile && (
                                <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-blue-600 px-2 py-1 text-xs font-semibold text-white shadow hover:bg-blue-700">
                                    {uploadingMedia === "avatar" ? "..." : "Edit"}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="sr-only"
                                        disabled={Boolean(uploadingMedia)}
                                        onChange={(event) => uploadProfileMedia(event, "avatar")}
                                    />
                                </label>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h1 className="text-2xl font-bold text-gray-900">{profile.fullName}</h1>
                            <p className="text-sm text-gray-500">@{profile.username}</p>
                            <p className="mt-3 whitespace-pre-wrap text-sm text-gray-700">
                                {profile.bio || "No bio yet."}
                            </p>
                        </div>
                        {!isOwnProfile && userData && (
                            <button
                                type="button"
                                onClick={toggleFollow}
                                disabled={followBusy}
                                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition ${
                                    following
                                        ? "border border-gray-300 text-gray-700 hover:bg-gray-100"
                                        : "bg-blue-600 text-white hover:bg-blue-700"
                                }`}
                            >
                                {followBusy ? "Saving..." : following ? "Following" : "Follow"}
                            </button>
                        )}
                        {!isOwnProfile && !userData && (
                            <Link to="/login" className="rounded-full bg-blue-600 px-6 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-700">
                                Sign in to follow
                            </Link>
                        )}
                    </div>

                    <div className="mt-7 flex flex-wrap gap-6 border-t border-gray-100 pt-5 text-sm">
                        <span><strong className="text-gray-900">{profile.postsCount}</strong> posts</span>
                        <Link to={`/user/${profile.username}/followers`} className="hover:text-blue-600">
                            <strong className="text-gray-900">{profile.followersCount}</strong> followers
                        </Link>
                        <Link to={`/user/${profile.username}/following`} className="hover:text-blue-600">
                            <strong className="text-gray-900">{profile.followingCount}</strong> following
                        </Link>
                    </div>

                    {isOwnProfile && (
                        <div className="mt-5">
                            {editing ? (
                                <form onSubmit={saveProfile} className="space-y-3 rounded-xl bg-gray-50 p-4">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Full name
                                        <input
                                            value={fullName}
                                            onChange={(event) => setFullName(event.target.value)}
                                            required
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                                        />
                                    </label>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Bio
                                        <textarea
                                            value={bio}
                                            onChange={(event) => setBio(event.target.value)}
                                            rows={3}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                                        />
                                    </label>
                                    <div className="flex gap-3">
                                        <button type="submit" disabled={savingProfile} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                                            {savingProfile ? "Saving..." : "Save profile"}
                                        </button>
                                        <button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setEditing(true)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Edit profile
                                </button>
                            )}
                        </div>
                    )}
                    {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
                </section>

                <section className="mx-auto mt-8 max-w-5xl">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">Posts</h2>
                        {loadingPosts && <span className="text-sm text-gray-500">Loading...</span>}
                    </div>
                    {posts.length > 0 ? (
                        <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                            {posts.map((post) => {
                                const media = post.FeaturedImage
                                    ? postsService.getFilePreview(post.FeaturedImage)
                                    : postsService.getVideoPreview(post.videoUrl);
                                return (
                                    <Link
                                        key={post.$id}
                                        to={`/post/${post.$id}`}
                                        className="group relative aspect-square overflow-hidden rounded-md bg-gray-200"
                                    >
                                        <img src={media} alt={post.Title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                                        <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/0 text-sm font-semibold text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                                            <span>♥ {post.likesCount ?? 0}</span>
                                            <span>◌ {post.commentsCount ?? 0}</span>
                                        </div>
                                        {post.videoUrl && (
                                            <span className="absolute right-2 top-2 text-lg text-white drop-shadow" aria-label="Video">▶</span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ) : !loadingPosts ? (
                        <div className="rounded-xl bg-white py-12 text-center text-gray-500">No posts yet.</div>
                    ) : null}
                    <Pagination pagination={pagination} onPageChange={setPage} />
                </section>
            </Container>
        </div>
    );
}

export default Profile;
