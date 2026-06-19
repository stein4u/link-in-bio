export type SocialLink = {
  id: string;
  label: string;
  href: string;
  icon: "home" | "blog" | "github" | "linkedin" | "mail" | "portfolio";
};

export type Interest = {
  id: string;
  title: string;
  description: string;
};

export type Project = {
  id: string;
  company: string;
  description: string;
};

export const profile = {
  name: "Stein Park",
  title: "Programmer",
  tagline: "Let me help you innovate the right moves for your interests",
  bio:
    "I am eager to collaborate and share my extensive experience with you, drawing on three decades of hands-on involvement in the computer and IT industry. Over the past 30 years, I have developed a wide range of computer and mobile devices, and gained valuable insights through collaborations with leading global companies such as APPLE, META, and GOOGLE.",
  avatarInitials: "SP",
  email: "csteinpark@gmail.com",
  homeUrl: "https://steinpark.my.canva.site/",
  blogUrl: "https://notion-blog-setup.vercel.app",
  githubUrl: "https://github.com/stein4u",
  linkedinUrl: "https://www.linkedin.com/in/hyung-seok-park-58436761/",
};

export const interests: Interest[] = [
  {
    id: "agentic-ai",
    title: "Agentic AI",
    description: "Autonomous artificial intelligence for the goal",
  },
  {
    id: "frontier-computing",
    title: "New Frontier Computing",
    description:
      "A quantum and neuromorphic next-generation computing paradigm",
  },
  {
    id: "human-machine",
    title: "Human-Machine Synergy",
    description: "Technology to collaborate and expand their capabilities",
  },
];

export const projects: Project[] = [
  {
    id: "samsung",
    company: "SAMSUNG",
    description:
      "Silicon validation and improvement for Flash Storage, Mobile Projects, Automotive, Slim modem",
  },
  {
    id: "apple",
    company: "APPLE",
    description:
      "Development and validation for iPod Shuffle, Nano, Touch, Phone: L, M, H early chipsets",
  },
  {
    id: "google",
    company: "GOOGLE",
    description:
      "DVFS table creation and power optimization for Pixel chipset series",
  },
];

export const socialLinks: SocialLink[] = [
  {
    id: "home",
    label: "My Home",
    href: profile.homeUrl,
    icon: "home",
  },
  {
    id: "blog",
    label: "Blog",
    href: profile.blogUrl,
    icon: "blog",
  },
  {
    id: "github",
    label: "GitHub",
    href: profile.githubUrl,
    icon: "github",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: profile.linkedinUrl,
    icon: "linkedin",
  },
  {
    id: "email",
    label: "Email",
    href: `mailto:${profile.email}`,
    icon: "mail",
  },
];
