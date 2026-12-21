import { useEffect, useState } from "react";
import { Container, PostCard } from "../components";
import Pagination from "../components/Pagination.jsx";
import postsService from "../services/posts.js";

function AllPosts() {
    const [postPage, setPostPage] = useState(null);
    const [page, setPage] = useState(1);
    const [loadError, setLoadError] = useState(null);

    useEffect(() => {
        let isCurrent = true;
        postsService.getMyPosts(page)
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

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100 py-12">
            <Container>
                <div className="mb-8">
                    <h1 className="mb-2 text-4xl font-bold text-gray-900">All Posts</h1>
                    <p className="text-gray-600">Manage your published stories and drafts</p>
                </div>
                {error && <p className="mb-6 text-red-600" role="alert">{error}</p>}
                {loading && !error ? (
                    <p className="py-12 text-center text-gray-600">Loading posts...</p>
                ) : (postPage?.items.length ?? 0) === 0 ? (
                    <div className="py-12 text-center">
                        <p className="text-lg text-gray-500">No posts found. Check back soon!</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {postPage.items.map((post) => <PostCard key={post.$id} {...post} />)}
                        </div>
                        <Pagination pagination={postPage.pagination} onPageChange={setPage} />
                    </>
                )}
            </Container>
        </div>
    );
}

export default AllPosts;
