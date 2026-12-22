import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, Input, RTE, Select } from "..";
import postsService from "../../services/posts.js";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const FIELD = "!rounded-2xl focus:!ring-2 focus:!ring-black";

// The file input covers the whole box, so clicking and dropping both work natively.
function MediaBox({ label, hint, type, accept, control, field, current }) {
    const file = useWatch({ control, name: field.name })?.[0];
    const preview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
    const src = preview || current;

    return (
        <div>
            <label className="relative flex min-h-48 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 text-center hover:border-black focus-within:border-black">
                {!src ? (
                    <span className="p-4">
                        <span className="block font-semibold">{label}</span>
                        <span className="text-xs text-neutral-500">{hint}</span>
                    </span>
                ) : type === "image" ? (
                    <img src={src} alt="Selected photo" className="max-h-72 w-full object-contain" />
                ) : (
                    <video src={src} muted className="max-h-72 w-full" />
                )}
                <input type="file" accept={accept} aria-label={label} className="absolute inset-0 cursor-pointer opacity-0" {...field} />
            </label>
            {file && <p className="mt-1 truncate text-xs text-neutral-500">{file.name}</p>}
        </div>
    );
}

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
            return value.trim().toLowerCase().replace(/[^a-zA-Z\d\s]+/g, "-").replace(/\s/g, "-");
        }
        return "";
    }, []);

    const titleInput = register("title", { required: "A title is required" });

    if (!isLoggedIn) {
        return (
            <div className="py-24 text-center">
                <p className="mb-6 text-neutral-600">Please log in to create posts.</p>
                <button type="button" onClick={() => navigate("/login")} className="rounded-full bg-black px-6 py-3 font-semibold text-white">Log in</button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(submit)} className="w-full rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-8">
            <h1 className="mb-6 text-2xl font-bold">{post ? "Edit post" : "Create a post"}</h1>
            {error && <p className="mb-6 text-red-600" role="alert">{error}</p>}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                <div className="space-y-4 lg:col-span-2">
                    <MediaBox label="Add a photo" hint="Click or drop a JPG, PNG or GIF" type="image" accept="image/png, image/jpg, image/jpeg, image/gif" control={control} field={register("image")} current={post?.FeaturedImage ? postsService.getFilePreview(post.FeaturedImage) : ""} />
                    {post?.FeaturedImage && (
                        <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("removeImage")} />Remove current photo</label>
                    )}
                    <MediaBox label="Add a video" hint="Optional if you add a photo" type="video" accept="video/*" control={control} field={register("video")} current={post?.videoUrl} />
                    {post?.videoUrl && (
                        <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("removeVideo")} />Remove current video</label>
                    )}
                </div>

                <div className="space-y-5 lg:col-span-3">
                    <div>
                        <Input
                            label="Title"
                            placeholder="Give your post a title"
                            className={FIELD}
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
                            placeholder="Filled in from the title"
                            className={FIELD}
                            {...register("slug", { required: "A URL slug is required" })}
                            onInput={(e) => setValue("slug", slugTransform(e.currentTarget.value), { shouldValidate: true })}
                        />
                        {errors.slug && <p className="mt-2 text-sm text-red-600">{errors.slug.message}</p>}
                    </div>
                    <div>
                        <RTE label="Content" name="content" control={control} defaultValue={getValues("content")} rules={{ required: "Content is required" }} />
                        {errors.content && <p className="text-sm text-red-600">{errors.content.message}</p>}
                    </div>
                    <Select options={["active", "inactive"]} label="Status" className={FIELD} {...register("status", { required: true })} />
                    <Button type="submit" disabled={isSubmitting} bgColor="bg-black hover:bg-neutral-800" className="w-full !rounded-full py-3 font-semibold text-white disabled:opacity-50">
                        {isSubmitting ? "Saving..." : post ? "Update post" : "Publish post"}
                    </Button>
                </div>
            </div>
        </form>
    );
}