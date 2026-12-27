import { getPublicSiteData } from "@/lib/site-data";
import { PublicHubClient } from "@/components/PublicHubClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { settings, announcements, socialLinks } = await getPublicSiteData();

  return (
    <PublicHubClient
      settings={settings}
      announcements={announcements}
      socialLinks={socialLinks}
    />
  );
}
