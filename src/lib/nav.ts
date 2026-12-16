import type { NavItem } from "@/components/Dash";
import type { Order, Member } from "./orders";

export const ownerNav = (o: Pick<Order, "id" | "kind">): NavItem[] =>
  o.kind === "team"
    ? [["Home", `/orders/${o.id}`, "home"], ["Order review & payment", `/orders/${o.id}/review`, "doc", "Review & pay"], ["Production tracker", `/orders/${o.id}/tracker`, "truck", "Tracker"], ["Reviews & incentives", "/reviews", "star", "Rewards"], ["Customer Discovery", "/voh", "chat", "Discovery"]]
    : [["Home", `/orders/${o.id}`, "home"], ["Member roster", `/orders/${o.id}/roster`, "users", "Roster"], ["Production tracker", `/orders/${o.id}/tracker`, "truck", "Tracker"], ["Reviews & incentives", "/reviews", "star", "Rewards"], ["Customer Discovery", "/voh", "chat", "Discovery"]];

export const memberNav = (m: Pick<Member, "id">, o: Pick<Order, "kind">): NavItem[] =>
  o.kind === "team"
    ? [["My dashboard", `/my/${m.id}`, "home", "Home"], ["My sizes", `/my/${m.id}/sizing`, "ruler", "Sizes"], ["Reviews & incentives", "/reviews", "star", "Rewards"], ["Voice of Healthcare", "/voh", "chat", "Discovery"]]
    : [["My dashboard", `/my/${m.id}`, "home", "Home"], ["My order review", `/my/${m.id}/review`, "doc", "My order"], ["Production tracker", `/my/${m.id}/tracker`, "truck", "Tracker"], ["Reviews & incentives", "/reviews", "star", "Rewards"], ["Voice of Healthcare", "/voh", "chat", "Discovery"]];

export const staffNav: NavItem[] = [["Orders & payments", "/staff", "grid", "Orders"], ["Production", "/staff/production", "truck"], ["Customer Discovery", "/staff/discovery", "chat", "Discovery"], ["Requests", "/staff/requests", "bell"], ["Live site", "/", "home", "Site"]];

export const hubNav: NavItem[] = [["My dashboard", "/me", "home", "Home"], ["Reviews & incentives", "/reviews", "star", "Rewards"], ["Voice of Healthcare", "/voh", "chat", "Discovery"]];
