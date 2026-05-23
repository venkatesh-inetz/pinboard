import React from "react";
import { createBrowserRouter } from "react-router-dom";

import { AppLayout } from "./ui/AppLayout.jsx";
import { HomePage } from "./views/HomePage.jsx";
import { LoginPage } from "./views/LoginPage.jsx";
import { RegisterPage } from "./views/RegisterPage.jsx";
import { PostPage } from "./views/PostPage.jsx";
import { ProfilePage } from "./views/ProfilePage.jsx";
import { UploadPage } from "./views/UploadPage.jsx";
import { SearchPage } from "./views/SearchPage.jsx";
import { EditPostPage } from "./views/EditPostPage.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "search", element: <SearchPage /> },
      { path: "post/:id", element: <PostPage /> },
      { path: "edit/:id", element: <EditPostPage /> },
      { path: "u/:id", element: <ProfilePage /> },
      { path: "upload", element: <UploadPage /> },
    ],
  },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
]);
