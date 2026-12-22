import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import postsService from "../services/posts.js";
import PostCard from "../components/PostCard.jsx";

const getColumnCount = () => {
    const width = window.innerWidth;
    return width >= 1536 ? 6 : width >= 1280 ? 5 : width >= 1024 ? 4 : width >= 640 ? 3 : 2;
};

const onResize = (callback) => {
    window.addEventListener("resize", callback);
    return () => window.removeEventListener("resize", callback);
};

function Home() {
    const [feed, setFeed] = useState({ items: [], page: 0, totalPages: 1 });
    const [page, setPage] = useState(1);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const bottomRef = useRef(null);
    const columnCount = useSyncExternalStore(onResize, getColumnCount);

    const loading = !error && feed.page < page;
    const hasMore = feed.page < feed.totalPages;

    // Fetch one page and add it to the posts already on screen.
    useEffect(() => {
        let isCurrent = true;
        postsService.getPosts(page)
            .then((result) => {
                if (!isCurrent) return;
                setFeed((current) => {
                    const seen = new Set(current.items.map((post) => post.$id));
                    return {
                        items: [...current.items, ...result.items.filter((post) => !seen.has(post.$id))],
                        page,
                        totalPages: result.pagination?.totalPages ?? page,
                    };
                });
            })
            .catch((requestError) => {
                if (isCurrent) setError(requestError.message);
            });

        return () => {
            isCurrent = false;
        };
    }, [page, attempt]);

    // Ask for the next page shortly before the bottom comes into view.
    useEffect(() => {
        const bottom = bottomRef.current;
        if (!bottom || loading || error || !hasMore) return undefined;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) setPage(feed.page + 1);
        }, { rootMargin: "800px" });
        observer.observe(bottom);
        return () => observer.disconnect();
    }, [feed.page, hasMore, loading, error]);

    const retry = () => {
        setError("");
        setAttempt((count) => count + 1);
    };

    // Each post keeps its column, so pins don't jump when more arrive.
    const columns = Array.from({ length: columnCount }, (_, column) =>
        feed.items.filter((_post, index) => index % columnCount === column));

    return (
        <div className="min-h-screen w-full bg-white px-3 py-4 text-neutral-900 sm:px-6">
            <h1 className="sr-only">Discover</h1>

            <div className="flex items-start gap-3 sm:gap-4">
                {columns.map((posts, column) => (
                    <div key={column} className="min-w-0 flex-1">
                        {posts.map((post) => <PostCard key={post.$id} {...post} />)}
                    </div>
                ))}
            </div>

            <div ref={bottomRef} className="py-8 text-center text-sm text-neutral-500">
                {loading && <p role="status">Loading more posts...</p>}
                {error && (
                    <div role="alert">
                        <p className="mb-3 text-red-600">{error}</p>
                        <button type="button" onClick={retry} className="rounded-full bg-black px-5 py-2 font-semibold text-white">Try again</button>
                    </div>
                )}
                {!loading && !error && !hasMore && <p>{feed.items.length ? "You've reached the end." : "No posts yet."}</p>}
            </div>
        </div>
    );
}

export default Home;