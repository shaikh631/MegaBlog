import './index.css'
import { Provider } from 'react-redux'
import store from './store/store.js'
import App from './App.jsx'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import Home from './pages/Home.jsx'
import { AuthLayout } from './components/index.js'

import AddPost from "./pages/AddPost";
import Signup from './pages/Signup';
import Login from './pages/Login.jsx'
import EditPost from "./pages/EditPost";
import React from 'react'

import Post from "./pages/Post";

import AllPosts from "./pages/AllPosts";
import Profile from "./pages/Profile";
import FollowList from "./pages/FollowList";
import UserSearch from "./pages/UserSearch";
import Settings from "./pages/Settings";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
        {
            path: "/",
            element: <Home />,
        },
        {
            path: "/login",
            element: (
                <AuthLayout authentication={false}>
                    <Login />
                </AuthLayout>
            ),
        },
        {
            path: "/signup",
            element: (
                <AuthLayout authentication={false}>
                    <Signup />
                </AuthLayout>
            ),
        },
        {
            path: "/all-posts",
            element: (
                <AuthLayout authentication>
                    {" "}
                    <AllPosts />
                </AuthLayout>
            ),
        },
        {
            path: "/add-post",
            element: (
                <AuthLayout authentication>
                    {" "}
                    <AddPost />
                </AuthLayout>
            ),
        },
        {
            path: "/edit-post/:slug",
            element: (
                <AuthLayout authentication>
                    {" "}
                    <EditPost />
                </AuthLayout>
            ),
        },
        {
            path: "/post/:slug",
            element: <Post />,
        },
        {
            path: "/user/:username",
            element: <Profile />,
        },
        {
            path: "/user/:username/followers",
            element: <FollowList type="followers" />,
        },
        {
            path: "/user/:username/following",
            element: <FollowList type="following" />,
        },
        {
            path: "/search",
            element: <UserSearch />,
        },
        {
            path: "/settings",
            element: (
                <AuthLayout authentication>
                    <Settings />
                </AuthLayout>
            ),
        },
    ],
},
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
    <RouterProvider router={router}/>
    </Provider>
  </React.StrictMode>,
)