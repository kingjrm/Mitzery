import { PrismaClient, SocialPlatform } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const VERIFIED_SOCIAL_LINKS: Array<{
  platform: SocialPlatform;
  label: string;
  handle: string;
  description: string;
  url: string;
  sortOrder: number;
}> = [
  {
    platform: SocialPlatform.TIKTOK,
    label: "TikTok",
    handle: "@mitzuki.exe",
    description: "Late-night storytelling, spooky threads, and cozy chaos.",
    url: "https://www.tiktok.com/@mitzuki.exe",
    sortOrder: 1,
  },
  {
    platform: SocialPlatform.INSTAGRAM,
    label: "Instagram",
    handle: "@mitzuki.exe",
    description: "Cosplay frames, behind-the-scenes sketches, and midnight snapshots.",
    url: "https://instagram.com/mitzuki.exe",
    sortOrder: 2,
  },
  {
    platform: SocialPlatform.DISCORD,
    label: "Discord Server",
    handle: "Dango Community",
    description: "Our cozy lounge for watch nights, stories, and quiet company.",
    url: "https://discord.gg/yTuGHmDNgC",
    sortOrder: 3,
  },
  {
    platform: SocialPlatform.TIP_BOX,
    label: "Dango Tip Box",
    handle: "Support Mitzuki",
    description: "Leave a little treat for the late-night lantern keeper.",
    url: "https://forms.gle/g6FuEm6uRUvTcEeR9",
    sortOrder: 4,
  },
  {
    platform: SocialPlatform.FORM,
    label: "Mitztery Form Archive",
    handle: "Original Google Form",
    description: "The original anonymous submission slip where our threads began.",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdjCPt04cSzBC0FZWNAfTo5U9qi82qiCbxIMuMP9s62yktM-w/viewform?usp=header",
    sortOrder: 5,
  },
];

async function main() {
  let ownerId: string | undefined;

  const rawEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const rawPassword = process.env.OWNER_PASSWORD;
  const ownerName = process.env.OWNER_NAME?.trim() || "Mitzuki";

  if (rawEmail && rawPassword) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      throw new Error("OWNER_EMAIL must be a valid email address.");
    }
    if (rawPassword.length < 12) {
      throw new Error("OWNER_PASSWORD must be at least 12 characters long.");
    }

    const passwordHash = await bcrypt.hash(rawPassword, 12);

    const existingOwner = await prisma.owner.findUnique({
      where: { email: rawEmail },
      select: { id: true },
    });

    if (existingOwner) {
      const updated = await prisma.owner.update({
        where: { email: rawEmail },
        data: {
          displayName: ownerName,
          passwordHash,
          role: "OWNER",
        },
        select: { id: true, email: true },
      });
      ownerId = updated.id;
      console.log(`Updated owner account: ${updated.email}`);
    } else {
      const ownerCount = await prisma.owner.count();
      if (ownerCount > 0) {
        console.warn(
          "An owner account already exists with a different email. Skipping new owner creation to preserve single-owner security."
        );
      } else {
        const created = await prisma.owner.create({
          data: {
            email: rawEmail,
            displayName: ownerName,
            passwordHash,
            role: "OWNER",
          },
          select: { id: true, email: true },
        });
        ownerId = created.id;
        console.log(`Initialized owner account: ${created.email}`);
      }
    }
  } else {
    console.warn(
      "OWNER_EMAIL or OWNER_PASSWORD is not set. Skipping owner account initialization."
    );
  }

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      submissionsEnabled: true,
      submissionsPausedMessage:
        "The midnight mailbox is resting right now. Check back soon or drop by Discord, lovely dangos.",
      heroGreeting: "Hi, lovely dangos!",
      bannerMessage: null,
      maxStoryLength: 5000,
      updatedById: ownerId,
    },
  });

  for (const link of VERIFIED_SOCIAL_LINKS) {
    await prisma.socialLink.upsert({
      where: {
        platform_url: {
          platform: link.platform,
          url: link.url,
        },
      },
      update: {},
      create: {
        ...link,
        isVisible: true,
        updatedById: ownerId,
      },
    });
  }

  console.log("Seed completed: site settings and verified social links are ready.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
