import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import postsService from "../services/posts.js";
import { Button, Container } from "../components";
import parse from "html-react-parser";
import { useSelector } from "react-redux";

function Post() {
      const [post, setPost] = useState(null);
      const [imgError, setImgError] = useState(false);
      const [showFullImage, setShowFullImage] = useState(false);
      const [authorName, setAuthorName] = useState('Unknown Author');
      const [error, setError] = useState("");
      const [deleting, setDeleting] = useState(false);
    const { slug } = useParams();
    const navigate = useNavigate();
    const placeholderImg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="400"%3E%3Crect fill="%23ddd" width="600" height="400"/%3E%3Ctext x="50%25" y="50%25" font-size="24" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';

    const userData = useSelector((state) => state.auth.userData);

    const isAuthor = post && userData ? post.UserId === userData._id : false;

    useEffect(() => {
        if (slug) {
            postsService.getPost(slug)
                .then((loadedPost) => {
                    setPost(loadedPost);
                    setAuthorName(loadedPost.UserName);
                    setError("");
                })
                .catch((requestError) => {
                    setError(requestError.message);
                });
        } else navigate("/");
    }, [slug, navigate]);

    const deletePost = async () => {
        setDeleting(true);
        setError("");
        try {
            await postsService.deletePost(post.$id);
            navigate("/");
        } catch (requestError) {
            setError(requestError.message);
            setDeleting(false);
        }
    };

    if (error && !post) {
        return <p className="py-12 text-center text-red-600" role="alert">{error}</p>
    }

    if (!post) {
        return <p className="py-12 text-center text-gray-600">Loading post...</p>
    }

    return (
        <div className="w-full bg-gray-50 min-h-screen py-12">
            <Container>
                <article className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="relative">
                        {post.FeaturedImage ? (
                            <img
                                src={imgError ? placeholderImg : postsService.getFilePreview(post.FeaturedImage)}
                                alt={post.Title}
                                className="w-full h-80 object-cover cursor-pointer transition-transform duration-300 hover:scale-[1.01]"
                                onError={() => setImgError(true)}
                                onClick={() => setShowFullImage(true)}
                            />
                        ) : post.videoUrl ? (
                            <video
                                controls
                                preload="metadata"
                                src={post.videoUrl}
                                className="w-full max-h-[32rem] bg-black"
                            />
                        ) : (
                            <div className="flex h-80 items-center justify-center bg-gray-200 text-gray-500">No media</div>
                        )}
                        {isAuthor && (
                            <div className="absolute right-4 top-4 flex gap-2">
                                <Link to={`/edit-post/${post.$id}`}>
                                    <Button bgColor="bg-green-500" className="shadow">Edit</Button>
                                </Link>
                                <Button bgColor="bg-red-500" className="shadow" onClick={deletePost} disabled={deleting}>
                                    {deleting ? "Deleting..." : "Delete"}
                                </Button>
                            </div>
                        )}
                    </div>

                    <div className="p-8">
                        {error && <p className="mb-4 text-red-600" role="alert">{error}</p>}
                        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{post.Title}</h1>
                        <div className="flex items-center text-sm text-gray-500 gap-4 mb-6">
                            <span>By {authorName}</span>
                            <span>•</span>
                            <span>{post.$createdAt ? new Date(post.$createdAt).toLocaleDateString() : ""}</span>
                        </div>

                        <div className="prose max-w-none text-gray-800">{parse(post.Context)}</div>
                        {post.FeaturedImage && post.videoUrl && (
                            <video
                                controls
                                preload="metadata"
                                src={post.videoUrl}
                                className="mt-8 w-full rounded-lg bg-black"
                            />
                        )}
                    </div>
                </article>
                {showFullImage && post.FeaturedImage && (
                    <div
                        className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowFullImage(false)}
                    >
                        <img
                            src={imgError || !post.FeaturedImage ? placeholderImg : postsService.getFilePreview(post.FeaturedImage)}
                            alt={post.Title}
                            className="max-w-full max-h-full rounded-lg shadow-2xl"
                        />
                    </div>
                )}
            </Container>
        </div>
    )
}

export default Post