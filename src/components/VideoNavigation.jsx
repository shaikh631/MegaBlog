import { NavLink } from "react-router-dom";

const VIDEO_LINKS = [
    { label: "Home", to: "/videos", icon: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" },
    { label: "Explore", to: "/videos/explore", icon: "M12 3a9 9 0 100 18 9 9 0 000-18zm3.8 5.2-2.4 5.2-5.2 2.4 2.4-5.2z" },
    { label: "Watch History", to: "/videos/watch-history", icon: "M3 12a9 9 0 109-9 9 9 0 00-9 9zm9-5v5l3 2" },
    { label: "Playlists", to: "/videos/playlists", icon: "M4 5h16M4 10h16M4 15h10M4 20h10M19 15v6m-3-3h6" },
    { label: "Liked Videos", to: "/videos/liked-videos", icon: "M12 21s-8-4.8-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6.2-8 11-8 11z" },
    { label: "My videos", to: "/videos/my-videos", icon: "M4 5h16v14H4zM8 9h8M8 13h8M8 17h5" },
    { label: "Upload video", to: "/videos/upload", icon: "M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4" },
];

function VideoNavigation() {
    const links = (vertical) => VIDEO_LINKS.map(({ label, to, icon }) => (
        <NavLink
            key={to}
            to={to}
            end={to === "/videos"}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                isActive ? "bg-neutral-200 text-neutral-950" : "text-neutral-700 hover:bg-neutral-100"
            } ${vertical ? "w-full" : "shrink-0"}`}
        >
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <path d={icon} />
            </svg>
            <span>{label}</span>
        </NavLink>
    ));

    return (
        <>
            <nav aria-label="Video" className="flex gap-2 overflow-x-auto border-b border-neutral-200 bg-white px-3 py-2 lg:hidden">
                {links(false)}
            </nav>
            <aside className="fixed bottom-0 left-20 top-16 hidden w-56 overflow-y-auto border-r border-neutral-200 bg-white px-3 py-5 lg:block">
                <p className="px-3 pb-3 text-xs font-bold uppercase tracking-wider text-neutral-400">Videos</p>
                <nav aria-label="Video" className="space-y-1">
                    {links(true)}
                </nav>
            </aside>
        </>
    );
}

export default VideoNavigation;
