import 'server-only';
import { createClient } from '@vercel/edge-config';
import { safeContentHref } from './contentUrls';

export type ProjectTone = "light" | "dark";
export type ProjectAction = "link" | "copy-current-url";
export type ProjectActionIcon = "download" | "open" | "link";

export interface ProjectLink {
  label: string;
  url: string;
  primary?: boolean;
  icon?: "github" | "open" | "download";
}

export interface Project {
  title: string;
  thumbnail: string;
  description: string;
  tags?: string[];
  links?: ProjectLink[];
  bodyUrl?: string;
  actionUrl?: string;
  icon?: string;
  tone: ProjectTone;
  action: ProjectAction;
  actionIcon: ProjectActionIcon;
}

// Offline/outage fallback only. The Edge Config `projects` array is authoritative,
// including its order and an intentionally empty list.
export const DEFAULT_PROJECTS: Project[] = [
  {
    title: "The Collection",
    thumbnail: "/images/home/projects/twidget-card.png",
    icon: "/images/home/projects/blur-widget-icon.png",
    description:
      "A black/white catalog and marketplace for your shoe and clothes collection, with customer accounts, a saved basket and wishlist, delivery addresses, order tracking, seller tools, an active shipper delivery network, and a password-protected admin panel.",
    tags: ["Website"],
    bodyUrl: "https://github.com/Burnomus14/website",
    actionUrl: "https://website-2r4b.onrender.com/",
    links: [
      {
        label: "Preview",
        url: "https://website-2r4b.onrender.com/",
        primary: true,
        icon: "open",
      },
    ],
    tone: "light",
    action: "link",
    actionIcon: "open",
  },
  {
    title: "Equalizer314 Setup",
    thumbnail: "/images/home/projects/blur-widget-card.png",
    icon: "/images/home/projects/twidget-icon.png",
    description:
      "156 EQ presets, a restore backup and 169 virtual surround files for Equalizer314, plus a beginner guide and a one-click download portal.",
    tags: ["Android", "Audio", "EQ"],
    bodyUrl: "https://github.com/Burnomus14/Equalizer314-Setup",
    links: [
      {
        label: "Download portal",
        url: "https://burnomus14.github.io/Equalizer314-Setup/",
        primary: true,
        icon: "download",
      },
      {
        label: "Get the app",
        url: "https://github.com/bearinmindcat/Equalizer314/releases",
        icon: "github",
      },
    ],
    tone: "dark",
    action: "link",
    actionIcon: "download",
    actionUrl: "https://burnomus14.github.io/Equalizer314-Setup/",
  },
  {
    title: "ISP Installation Management",
    thumbnail: "https://res.cloudinary.com/wh0fhd8h/image/upload/v1795649334/images/home/projects/twidget-card.png",
    description: "A management demo for planning, tracking, and organizing ISP installations.",
    tags: ["Website", "Management"],
    bodyUrl: "https://github.com/Burnomus14/ISP-INSTALLATION-MANAGEMENT-DEMO",
    actionUrl: "https://burnomus14.github.io/ISP-INSTALLATION-MANAGEMENT-DEMO/",
    links: [
      {
        label: "Preview",
        url: "https://burnomus14.github.io/ISP-INSTALLATION-MANAGEMENT-DEMO/",
        primary: true,
        icon: "open",
      },
      {
        label: "GitHub",
        url: "https://github.com/Burnomus14/ISP-INSTALLATION-MANAGEMENT-DEMO",
        icon: "github",
      },
    ],
    tone: "dark",
    action: "link",
    actionIcon: "open",
  },
  {
    title: "Farm Machinery Infographics",
    thumbnail: "/images/home/projects/farm-machinery-promo.svg",
    description: "Infographics explaining farm machinery.",
    tags: ["Agriculture", "Education"],
    bodyUrl: "https://github.com/Burnomus14/farm-machinery-infographics",
    actionUrl: "https://github.com/Burnomus14/farm-machinery-infographics",
    links: [
      {
        label: "Preview",
        url: "https://burnomus14.github.io/farm-machinery-infographics/",
        icon: "open",
      },
      {
        label: "GitHub",
        url: "https://github.com/Burnomus14/farm-machinery-infographics",
        icon: "github",
      },
    ],
    tone: "dark",
    action: "link",
    actionIcon: "open",
  },
  {
    title: "This website",
    thumbnail: "/images/home/projects/twidget-card.png",
    description: "The very thing you’re looking at right now.",
    tone: "light",
    action: "copy-current-url",
    actionIcon: "link",
  },
];

function projectFromConfig(value: unknown): Project | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  if (item.enabled === false) return null;
  if (typeof item.title !== 'string' || !item.title.trim() ||
      typeof item.thumbnail !== 'string') return null;

  const thumbnail = safeContentHref(item.thumbnail, true);
  if (!thumbnail || thumbnail.startsWith('#')) return null;
  const isThisWebsite = item.title.trim().toLowerCase() === 'this website';
  const description = item.description ?? item.tag ?? '';
  if (typeof description !== 'string') return null;
  const rawTags = item.tags;
  if (rawTags !== undefined && (!Array.isArray(rawTags) || rawTags.some(tag => typeof tag !== 'string'))) return null;
  const tags = Array.isArray(rawTags) ? rawTags.map(tag => tag.trim()).filter(Boolean) : [];
  const rawLinks = isThisWebsite ? [] : item.links;
  if (rawLinks !== undefined && !Array.isArray(rawLinks)) return null;
  const links: ProjectLink[] = [];
  if (Array.isArray(rawLinks)) {
    for (const value of rawLinks) {
      if (!value || typeof value !== 'object') return null;
      const link = value as Record<string, unknown>;
      const label = typeof link.label === 'string' ? link.label.trim() : '';
      const url = typeof link.url === 'string' ? safeContentHref(link.url) : '';
      if (!label || !url || url.startsWith('#') ||
          (link.primary !== undefined && typeof link.primary !== 'boolean') ||
          (link.icon !== undefined && link.icon !== 'github' && link.icon !== 'open' && link.icon !== 'download')) return null;
      links.push({
        label,
        url,
        ...(typeof link.primary === 'boolean' ? { primary: link.primary } : {}),
        ...(typeof link.icon === 'string' ? { icon: link.icon as "github" | "open" | "download" } : {}),
      });
    }
  }
  if (item.title.trim().toLowerCase() === 'equalizer314 setup') {
    const downloadPortal = links.find(link => link.label === 'Download portal');
    if (downloadPortal) downloadPortal.icon = 'download';
    const getTheApp = links.find(link => link.label === 'Get the app');
    if (getTheApp) getTheApp.icon = 'github';
  }
  const tone = item.tone ?? 'dark';
  const action = isThisWebsite ? 'copy-current-url' : item.action ?? 'link';
  const actionIcon = isThisWebsite ? 'link' : item.actionIcon ?? (action === 'copy-current-url' ? 'link' : 'open');
  if (tone !== 'light' && tone !== 'dark') return null;
  if (action !== 'link' && action !== 'copy-current-url') return null;
  if (actionIcon !== 'download' && actionIcon !== 'open' && actionIcon !== 'link') return null;

  const bodyValue = isThisWebsite ? undefined : item.bodyUrl ?? item.url;
  const actionValue = isThisWebsite ? undefined : item.actionUrl ?? bodyValue;
  const bodyUrl = typeof bodyValue === 'string' ? safeContentHref(bodyValue) : '';
  const actionUrl = typeof actionValue === 'string' ? safeContentHref(actionValue) : '';
  if ((typeof bodyValue === 'string' && bodyValue.trim() && !bodyUrl) ||
      (typeof actionValue === 'string' && actionValue.trim() && !actionUrl)) return null;
  if (action === 'link' && !actionUrl && links.length === 0) return null;
  const icon = typeof item.icon === 'string' ? safeContentHref(item.icon, true) : '';

  return {
    title: item.title.trim(), thumbnail, description, tone, action, actionIcon,
    ...(tags.length ? { tags } : {}),
    ...(links.length ? { links } : {}),
    ...(bodyUrl ? { bodyUrl } : {}),
    ...(actionUrl ? { actionUrl } : {}),
    ...(icon && !icon.startsWith('#') ? { icon } : {}),
  };
}

export async function getProjects(): Promise<Project[]> {
  const connectionString = process.env.EDGE_CONFIG;
  if (!connectionString) return DEFAULT_PROJECTS;

  try {
    // Do not persist this read in Next's Data Cache: edits must work without a deploy.
    const value = await createClient(connectionString, { cache: 'no-store' }).get('projects');
    if (!Array.isArray(value)) return DEFAULT_PROJECTS;
    return value.map(projectFromConfig).filter((project): project is Project => project !== null);
  } catch {
    return DEFAULT_PROJECTS;
  }
}
