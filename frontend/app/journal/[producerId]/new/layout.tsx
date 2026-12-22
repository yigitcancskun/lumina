import { redirect } from "next/navigation";
import { isDemo } from "../../../lib/isDemo";

// Nothing can be saved in demo mode, so visitors go to the journal instead.
export default function Layout({ children }: { children: React.ReactNode }) {
  if (isDemo) redirect("/journal");
  return children;
}
