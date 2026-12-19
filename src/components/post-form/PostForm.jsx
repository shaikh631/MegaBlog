import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Input, RTE, Select } from "..";
import postsService from "../../services/posts.js";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function PostForm({ post }) {
    const navigate = useNavigate();
    const isLoggedIn = useSelector((state) => state.auth.status);
    const [error, setError] = useState("");

    const { register, handleSubmit, setValue, control, getValues, formState: { isSubmitting, errors } } = useForm({
        defaultValues: {
            title: post?.Title || "",
            slug: post?.$id || "",
            content: post?.Context || "",
            status: post?.status || "active",
            removeImage: false,
            removeVideo: false,
        },
    });

    const submit = async (data) => {
        setError("");
        const hasImage = data.image?.[0] || (post?.FeaturedImage && !data.removeImage);
        const hasVideo = data.video?.[0] || (post?.videoUrl && !data.removeVideo);
        if (!hasImage && !hasVideo) {
            setError("Attach at least a photo or a video.");
            return;
        }

        try {
            const savedPost = post
                ? await postsService.updatePost(post.$id, data)
                : await postsService.createPost(data);
            navigate(`/post/${savedPost.$id}`);
        } catch (requestError) {
            setError(requestError.message);
        }
    };

    const slugTransform = useCallback((value) => {
        if (value && typeof value === "string") {
            return value
                .trim()
                .toLowerCase()
                .replace(/[^a-zA-Z\d\s]+/g, "-")
                .replace(/\s/g, "-");
        }
        return "";
    }, []);

    const titleInput = register("title", { required: "A title is required" });

    if (!isLoggedIn) {
        return (
            <div className="w-full min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h1>
                    <p className="text-gray-600 mb-8">Please log in to create posts.</p>
                    <button 
                        onClick={() => navigate("/login")}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition-shadow"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(submit)} className="w-full bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">{post ? "Edit Post" : "Create New Post"}</h2>
            {error && <p className="mb-6 text-red-600" role="alert">{error}</p>}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main content area */}
                <div className="lg:col-span-2 space-y-6">
                    <div>
                        <Input
                            label="Title"
                            placeholder="Enter post title"
                            className="mb-0"
                            {...titleInput}
                            onChange={(event) => {
                                titleInput.onChange(event);
                                setValue("slug", slugTransform(event.currentTarget.value), { shouldValidate: true });
                            }}
                        />
                        {errors.title && <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>}
                    </div>
                    
                    <div>
                        <Input
                            label="Slug"
                            placeholder="auto-generated-slug"
                            className="mb-0"
                            {...register("slug", { required: "A URL slug is required" })}
                            onInput={(e) => {
                                setValue("slug", slugTransform(e.currentTarget.value), { shouldValidate: true });
                            }}
                        />
                        {errors.slug && <p className="mt-2 text-sm text-red-600">{errors.slug.message}</p>}
                        <p className="text-xs text-gray-500 mt-2">URL-friendly slug (auto-generated from title)</p>
                    </div>
                    
                    <div>
                        <RTE
                            label="Content"
                            name="content"
                            control={control}
                            defaultValue={getValues("content")}
                            rules={{ required: "Content is required" }}
                        />
                        {errors.content && <p className="text-sm text-red-600">{errors.content.message}</p>}
                    </div>
                </div>
                
                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-gray-50 rounded-lg p-6">
                        <p className="mb-6 text-sm text-gray-600">Add a photo, a video, or both.</p>
                        <div className="mb-6">
                            <Input
                                label="Photo"
                                type="file"
                                className="mb-0"
                                accept="image/png, image/jpg, image/jpeg, image/gif"
                                {...register("image", {
                                    validate: (files) =>
                                        !files?.[0] || files[0].size <= 5 * 1024 * 1024 || "Image must be 5 MB or smaller",
                                })}
                            />
                            {errors.image && <p className="mt-2 text-sm text-red-600">{errors.image.message}</p>}
                            <p className="text-xs text-gray-500 mt-2">JPG, PNG or GIF (max 5 MB)</p>
                        </div>

                        <div className="mb-6">
                            <Input
                                label="Video"
                                type="file"
                                accept="video/*"
                                className="mb-0"
                                {...register("video", {
                                    validate: (files) =>
                                        !files?.[0] || files[0].size <= 100 * 1024 * 1024 || "Video must be 100 MB or smaller",
                                })}
                            />
                            {errors.video && <p className="mt-2 text-sm text-red-600">{errors.video.message}</p>}
                            <p className="text-xs text-gray-500 mt-2">Optional video (max 100 MB)</p>
                        </div>

                        {post?.FeaturedImage && (
                            <div className="mb-6">
                                <p className="text-sm font-semibold text-gray-700 mb-3">Current Photo</p>
                                <img
                                    src={postsService.getFilePreview(post.FeaturedImage)}
                                    alt={post.Title}
                                    className="rounded-lg w-full object-cover h-40"
                                />
                                <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" {...register("removeImage")} />
                                    Remove current photo
                                </label>
                            </div>
                        )}

                        {post?.videoUrl && (
                            <div className="mb-6">
                                <p className="text-sm font-semibold text-gray-700 mb-3">Current Video</p>
                                <video
                                    controls
                                    preload="metadata"
                                    src={post.videoUrl}
                                    className="w-full rounded-lg"
                                />
                                <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" {...register("removeVideo")} />
                                    Remove current video
                                </label>
                            </div>
                        )}
                        
                        <div className="mb-6">
                            <Select
                                options={["active", "inactive"]}
                                label="Status"
                                className="mb-0"
                                {...register("status", { required: true })}
                            />
                        </div>
                        
                        <Button 
                            type="submit" 
                            disabled={isSubmitting}
                            bgColor={post ? "bg-green-500 hover:bg-green-600" : "bg-blue-600 hover:bg-blue-700"} 
                            className="w-full text-white font-semibold py-3 rounded-lg transition-colors"
                        >
                            {isSubmitting ? "Saving..." : post ? "Update Post" : "Publish Post"}
                        </Button>
                    </div>
                </div>
            </div>
        </form>
    );
}
