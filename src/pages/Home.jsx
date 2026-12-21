import { useEffect, useState } from "react";
import postsService from "../services/posts.js";
import { Container, PostCard } from "../components";
import Pagination from "../components/Pagination.jsx";

function Home() {
    const [postPage, setPostPage] = useState(null);
    const [page, setPage] = useState(1);
    const [loadError, setLoadError] = useState(null);

    useEffect(() => {
        let isCurrent = true;
        postsService.getPosts(page)
            .then((result) => {
                if (isCurrent) {
                    setPostPage(result);
                    setLoadError(null);
                }
            })
            .catch((requestError) => {
                if (isCurrent) setLoadError({ page, message: requestError.message });
            });

        return () => {
            isCurrent = false;
        };
    }, [page]);

    const error = loadError?.page === page ? loadError.message : "";
    const loading = !postPage || postPage.pagination?.page !== page;

    if (loading && !error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="loader mx-auto mb-4" />
                    <p className="text-lg text-gray-600">Loading amazing posts...</p>
                </div>
            </div>
        );
    }

    if (error && loading) {
        return <p className="flex min-h-screen items-center justify-center text-red-600" role="alert">{error}</p>;
    }

    const posts = postPage?.items ?? [];
    const total = postPage?.pagination?.total ?? posts.length;

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100">
            <Container>
                <div className="py-12">
                    <div className="mb-10">
                        <h1 className="mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-5xl font-bold text-transparent">
                            Discover
                        </h1>
                        <p className="text-lg text-gray-600">Stories, photos, and videos from the MegaBlog community</p>
                    </div>
                    {error && <p className="mb-4 text-red-600" role="alert">{error}</p>}
                    {total === 0 ? (
                        <div className="py-24 text-center">
                            <h2 className="mb-4 text-3xl font-bold text-gray-900">No Posts Yet</h2>
                            <p className="text-gray-600">Be the first to share a story with the community.</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {posts.map((post) => <PostCard key={post.$id} {...post} />)}
                            </div>
                            <Pagination pagination={postPage?.pagination} onPageChange={setPage} />
                        </>
                    )}
                    {loading && <p className="mt-4 text-center text-sm text-gray-500">Loading page...</p>}
                </div>
            </Container>
        </div>
    );
}

export default Home;
