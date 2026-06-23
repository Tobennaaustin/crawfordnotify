import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { ProtectedRoute } from "./ProtectedRoute";
import { SenderRoute } from "./SenderRoute";
import { AdminRoute } from "./AdminRoute";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import { FeedPage } from "../features/feed/FeedPage";
import { BookmarksPage } from "../features/feed/BookmarksPage";
import { SearchPage } from "../features/search/SearchPage";
import { ComposePage } from "../features/announcements/ComposePage";
import { NotificationsPage } from "../features/notifications/NotificationsPage";
import { ProfilePage } from "../features/profile/ProfilePage";
import { AdminPage } from "../features/admin/AdminPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: "/", element: <FeedPage /> },
          { path: "/search", element: <SearchPage /> },
          { path: "/bookmarks", element: <BookmarksPage /> },
          { path: "/notifications", element: <NotificationsPage /> },
          { path: "/profile", element: <ProfilePage /> },
          {
            element: <SenderRoute />,
            children: [{ path: "/compose", element: <ComposePage /> }],
          },
          {
            element: <AdminRoute />,
            children: [{ path: "/admin", element: <AdminPage /> }],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: (
      <Navigate
        to="/"
        replace
      />
    ),
  },
]);
