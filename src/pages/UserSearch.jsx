import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Container } from "../components";
import Pagination from "../components/Pagination.jsx";
import socialService from "../services/social.js";

function UserSearch() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get("q")?.trim() ?? "";
    const [pageState, setPageState] = useState({ query: "", page: 1 });
    const [resultState, setResultState] = useState(null);
    const [errorState, setErrorState] = useState(null);
    const page = pageState.query === query ? pageState.page : 1;
    const result = resultState?.query === query && resultState.page === page
        ? resultState.data
        : null;
    const error = errorState?.query === query && errorState.page === page
        ? errorState.message
        : "";
    const loading = query.length >= 2 && !result && !error;

    useEffect(() => {
        if (query.length < 2) return undefined;
        let isCurrent = true;
        socialService.searchUsers(query, page)
            .then((data) => {
                if (isCurrent) {
                    setResultState({ query, page, data });
                    setErrorState(null);
                }
            })
            .catch((requestError) => {
                if (isCurrent) {
                    setErrorState({ query, page, message: requestError.message });
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [query, page]);

    return (
        <div className="min-h-screen bg-gray-50 py-10">
            <Container>
                <section className="mx-auto max-w-2xl rounded-2xl bg-white p-5 shadow sm:p-8">
                    <h1 className="text-2xl font-bold text-gray-900">Find people</h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Search by username or name. Demo accounts are marked in their profile.
                    </p>
                    {query.length < 2 ? (
                        <p className="py-8 text-center text-gray-500">Enter at least two characters to search.</p>
                    ) : (
                        <>
                            <h2 className="mt-6 text-sm font-medium text-gray-700">
                                Results for &ldquo;{query}&rdquo;
                            </h2>
                            {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
                            {loading && <p className="py-8 text-center text-gray-500">Searching...</p>}
                            {!loading && !error && result?.items.length === 0 && (
                                <p className="py-8 text-center text-gray-500">No users found.</p>
                            )}
                            <ul className="mt-3 divide-y divide-gray-100">
                                {result?.items.map((user) => (
                                    <li key={user._id} className="flex items-center gap-3 py-4">
                                        <Link to={`/user/${user.username}`}>
                                            <img
                                                src={user.avatar}
                                                alt=""
                                                className="h-12 w-12 rounded-full bg-gray-200 object-cover"
                                            />
                                        </Link>
                                        <Link to={`/user/${user.username}`} className="min-w-0 flex-1">
                                            <span className="block truncate font-semibold text-gray-900 hover:text-blue-600">
                                                {user.fullName}
                                            </span>
                                            <span className="block truncate text-sm text-gray-500">
                                                @{user.username}
                                                {user.isDemo && " · Demo account"}
                                            </span>
                                            <span className="mt-1 block truncate text-sm text-gray-600">
                                                {user.bio}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            <Pagination
                                pagination={result?.pagination}
                                onPageChange={(nextPage) => setPageState({ query, page: nextPage })}
                            />
                        </>
                    )}
                </section>
            </Container>
        </div>
    );
}

export default UserSearch;
