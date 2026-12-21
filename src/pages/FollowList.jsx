import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Container } from "../components";
import Pagination from "../components/Pagination.jsx";
import socialService from "../services/social.js";

function FollowList({ type }) {
    const { username } = useParams();
    const [listState, setListState] = useState(null);
    const [page, setPage] = useState(1);
    const [requestError, setRequestError] = useState(null);
    const result = listState?.username === username && listState.type === type && listState.page === page
        ? listState.data
        : null;
    const error = requestError?.username === username &&
        requestError.type === type &&
        requestError.page === page
        ? requestError.message
        : "";
    const loading = !result && !error;
    const title = type === "followers" ? "Followers" : "Following";

    useEffect(() => {
        let isCurrent = true;
        const loadList = type === "followers"
            ? socialService.getFollowers(username, page)
            : socialService.getFollowing(username, page);
        loadList
            .then((data) => {
                if (isCurrent) {
                    setListState({ username, type, page, data });
                    setRequestError(null);
                }
            })
            .catch((requestError) => {
                if (isCurrent) setRequestError({ username, type, page, message: requestError.message });
            });

        return () => {
            isCurrent = false;
        };
    }, [username, type, page]);

    return (
        <div className="min-h-screen bg-gray-50 py-10">
            <Container>
                <section className="mx-auto max-w-2xl rounded-2xl bg-white p-5 shadow sm:p-8">
                    <Link to={`/user/${username}`} className="text-sm font-medium text-blue-600 hover:underline">
                        ← Back to profile
                    </Link>
                    <h1 className="mt-4 text-2xl font-bold text-gray-900">{username}&apos;s {title}</h1>
                    {error && <p className="mt-4 text-red-600" role="alert">{error}</p>}
                    {loading && !result && <p className="py-8 text-center text-gray-500">Loading {title.toLowerCase()}...</p>}
                    {!loading && result?.items.length === 0 && (
                        <p className="py-8 text-center text-gray-500">No {title.toLowerCase()} yet.</p>
                    )}
                    <ul className="mt-5 divide-y divide-gray-100">
                        {result?.items.map((user) => (
                            <li key={user._id} className="flex items-center gap-3 py-4">
                                <Link to={`/user/${user.username}`}>
                                    <img src={user.avatar} alt="" className="h-12 w-12 rounded-full bg-gray-200 object-cover" />
                                </Link>
                                <Link to={`/user/${user.username}`} className="min-w-0 flex-1">
                                    <span className="block truncate font-semibold text-gray-900 hover:text-blue-600">{user.fullName}</span>
                                    <span className="block truncate text-sm text-gray-500">@{user.username}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <Pagination pagination={result?.pagination} onPageChange={setPage} />
                </section>
            </Container>
        </div>
    );
}

export default FollowList;
