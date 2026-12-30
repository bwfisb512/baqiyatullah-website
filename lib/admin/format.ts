// Tareekh aur status dikhane ke chhote madadgar (browser aur server dono)
const dateTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const formatDate = (iso: string) => dateTime.format(new Date(iso));

export const statuses = ["Pending", "Waiting", "Approved", "Rejected"] as const;
export type Status = (typeof statuses)[number];
export const statusLabels: Record<Status, string> = { Pending: "New", Waiting: "Waiting list", Approved: "Approved", Rejected: "Rejected" };
export const statusLabel = (s: string) => statusLabels[s as Status] ?? s;

export const pageSize = 25;
