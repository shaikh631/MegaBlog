import { Outlet } from "react-router-dom";
import VideoNavigation from "./VideoNavigation.jsx";

function VideoExperienceLayout() {
    return (
        <div className="min-h-screen bg-neutral-50">
            <VideoNavigation />
            <div className="lg:pl-56">
                <Outlet />
            </div>
        </div>
    );
}

export default VideoExperienceLayout;
