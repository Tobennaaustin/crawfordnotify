import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { Topbar } from "./Topbar";
import { usePushRegistration } from "../../features/notifications/usePushRegistration";

/**
 * The responsive frame: a sticky Sidebar on desktop, a fixed BottomNav on
 * mobile, and a slim Topbar across both. The content column is width-capped
 * for comfortable reading like a focused feed.
 */
export const AppShell = () => {
  // Prompts for notification permission and registers the FCM device token.
  usePushRegistration();

  return (
    <div className="mx-auto flex min-h-full max-w-6xl">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-4 pb-28 pt-4 md:px-6 md:pb-10">
          <div className="mx-auto w-full max-w-2xl">
            <Outlet />
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
};
