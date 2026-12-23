import type { ReactNode } from "react";
import { SuperadminShell } from "../../components/common/superadmin-shell";

export default function SuperadminLayout({ children }: { children: ReactNode }) {
    return <SuperadminShell>{children}</SuperadminShell>;
}
