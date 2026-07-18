import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export default function AppLayout() {
  const location = useLocation();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[286px_1fr]">
      <Sidebar />
      <main className="relative min-w-0 overflow-hidden px-4 py-5 md:px-7 lg:px-8">
        <div className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full bg-red-300/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-blue-300/10 blur-3xl" />
        <Topbar />
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .32, ease: "easeOut" }}
          className="relative z-10"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
