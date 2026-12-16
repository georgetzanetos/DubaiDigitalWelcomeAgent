import { Shell } from "@/v3/Shell";
import { FORGOTTEN_SCRIPT } from "@/v3/forgotten";
import "@/v3/v3.css";

// The /v3 copy of Dubai Welcome (see web/README_v3.md). It brings its own
// frame; every route outside /v3 keeps the original app as it is.
export default function V3Layout({ children }: LayoutProps<"/v3">) {
  return (
    <div className="v3">
      <script dangerouslySetInnerHTML={{ __html: FORGOTTEN_SCRIPT }} />
      <Shell>{children}</Shell>
    </div>
  );
}
