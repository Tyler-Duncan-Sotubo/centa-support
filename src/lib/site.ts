export const SITE_URL = "https://support.centahr.com";
export const SITE_NAME = "CentaHR Help Centre";
export const APP_LOGIN_URL = "https://app.centahr.com/login";

/** Read by the CentaHR team. */
export const SUPPORT_EMAIL = "support@centahr.com";

/**
 * The picture a shared link shows. Apps keep a picture by its address, so a
 * redrawn one needs a new file name.
 */
export const SHARE_PICTURE = {
  url: "/img/share-picture.jpg",
  width: 1200,
  height: 630,
  alt: "CentaHR Help centre: short guides and videos",
};

/** Shown above the search on the home page. */
export const POPULAR_GUIDES = [
  { label: "Set up Performance", href: "/performance/setup/general-settings" },
  { label: "Clock in and out", href: "/attendance/employee-clock-in-out" },
  { label: "Fix an expired reset link", href: "/troubleshooting/password-reset-token-expired" },
];

/** "2026-11-26" as "26 November 2026". */
export function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
