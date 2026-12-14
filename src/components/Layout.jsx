import { Link, Outlet, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { Image } from "@/components/ui/image";
import { LOGO_ICON } from "@/lib/brandAssets";
import BrandLoader from "@/components/BrandLoader";
import { usePreview } from "@/lib/PreviewContext";
import ClientLayout from "@/components/client/ClientLayout";
import { useAutoBuild } from "@/lib/AutoBuildContext";

// Xtreme Builder shell — deliberately one thing: the auto builder pipeline.
// A slim bar with the brand and sign-out, then the page. No navigation tree.
export default function Layout() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { previewAsClient, clearPreview } = usePreview();
  const autoBuild = useAutoBuild();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const logout = async () => {
    clearPreview();
    await base44.auth.logout();
    navigate("/login");
  };

  if (user === null) return <BrandLoader />;

  const isAdmin = user?.role === "admin";
  const isEmployee = user?.role === "employee";

  if (autoBuild.isActive) return <ClientLayout user={user} />;
  if ((!isAdmin && !isEmployee) || previewAsClient) return <ClientLayout user={user} />;

  return (
    <div className="flex h-screen flex-col bg-white text-black">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-black/10 px-4">
        <Link to="/operator" className="flex items-center gap-2">
          <Image src={LOGO_ICON} alt="Xtreme Builder" fittingType="fit" className="h-8 w-8" />
          <span className="text-[15px] font-extrabold tracking-tight text-black">Xtreme Builder</span>
        </Link>
        <span className="hidden rounded-full border border-black/10 bg-black/[0.03] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-black/45 sm:inline">
          Auto builder
        </span>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-[11px] text-black/40 md:inline">{user?.email || ""}</span>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-lg border border-black/15 px-2.5 py-1.5 text-[11px] font-semibold text-black/60 transition-colors hover:border-black hover:text-black"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto bg-white p-3 sm:p-5">
        <Outlet />
      </main>
    </div>
  );
}