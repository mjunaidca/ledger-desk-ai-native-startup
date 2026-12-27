import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { AcceptInvitation } from "./pages/accept-invitation";
import { BillingPage } from "./pages/billing";
import { LessonsPage } from "./pages/lessons";
import { SkillsPage } from "./pages/skills";
import { OperationsPage } from "./pages/operations";
import { ConnectAllow, ConnectFirm } from "./pages/connect";
import { FirmSignIn } from "./pages/firm-sign-in";
import { Home } from "./pages/home";
import { Link } from "./pages/link";
import { Passkey } from "./pages/passkey";
import { QuickbooksPage } from "./pages/quickbooks";
import { UnsettledPage } from "./pages/unsettled";
import { Start } from "./pages/start";
import { SignIn } from "./pages/sign-in";

// The screens, chosen by the address. The approval and signing pages are served by the Worker itself (/approve, /resume).
const pages: Record<string, () => React.JSX.Element> = { "/": Home, "/sign-in": SignIn, "/passkey": Passkey, "/link": Link, "/start": Start, "/billing": BillingPage, "/skills": SkillsPage, "/lessons": LessonsPage, "/operations": OperationsPage, "/firm-sign-in": FirmSignIn, "/accept-invitation": AcceptInvitation, "/connect/firm": ConnectFirm, "/connect/allow": ConnectAllow, "/connect/quickbooks": QuickbooksPage, "/unsettled": UnsettledPage };
const Page = pages[location.pathname.replace(/\/$/, "") || "/"] ?? (() => { location.replace("/"); return <></>; });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
