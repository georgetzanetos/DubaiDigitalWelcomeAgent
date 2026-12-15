import { Shell } from "@/v2/Shell_AD";
import { FORGOTTEN_SCRIPT } from "@/v2/forgotten_AD";
import "@/v2/v2_AD.css";

// The /v2 copy of Dubai Welcome (see web/README_AD.md). It brings its own
// frame; every route outside /v2 keeps the original app as it is.
export default function V2Layout({ children }: LayoutProps<"/v2">) {
  return (
    <div className="v2">
      <script dangerouslySetInnerHTML={{ __html: FORGOTTEN_SCRIPT }} />
      <Shell>{children}</Shell>
    </div>
  );
}
