import { PublicRegistryPaths } from "./publicRegistry";

/**
 * Shared navigation configuration for desktop and mobile headers.
 */

interface NavItemBase {
  /** Visible link text */
  label: string;
  /** Additional path prefixes that should also highlight this nav item (e.g. /skill for /skills) */
  activePathPrefixes?: string[];
}

interface RouteNavItem extends NavItemBase {
  /** Route path passed to `<Link to>` */
  to: string;
  href?: never;
  /** Optional search params object passed to `<Link search>` */
  search?: Record<string, unknown>;
}

interface ExternalNavItem extends NavItemBase {
  /** URL rendered as a normal anchor, including external and static app paths. */
  href: string;
  to?: never;
  search?: never;
}

type NavItem = RouteNavItem | ExternalNavItem;

// ---------------------------------------------------------------------------
// Search-param shapes shared by desktop and mobile navigation
// ---------------------------------------------------------------------------

const SKILLS_SEARCH = {
  q: undefined,
  sort: undefined,
  dir: undefined,
  highlighted: undefined,
  view: undefined,
  focus: undefined,
} as const;

// ---------------------------------------------------------------------------
// Primary nav items (desktop tabs row + mobile dropdown top section)
// These map to the content-type tabs: Skills | Plugins
// ---------------------------------------------------------------------------

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: "Skills",
    to: PublicRegistryPaths.skills,
    search: SKILLS_SEARCH,
    activePathPrefixes: ["/skill/"],
  },
  {
    label: "Plugins",
    to: PublicRegistryPaths.plugins,
    activePathPrefixes: ["/plugin/"],
  },
];

// ---------------------------------------------------------------------------
// Secondary nav items (desktop secondary tabs + mobile dropdown section)
// ---------------------------------------------------------------------------

export const OPENCLAW_SUPPORT_URL = "https://community.openclaw.ai/";

export const SECONDARY_NAV_ITEMS: NavItem[] = [];

/** Compact mark for stack avatars (not the full wordmark). */
export const OPENCLAW_LOGO_URL = "https://openclaw.ai/favicon.svg";
