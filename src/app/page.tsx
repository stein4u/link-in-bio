import { LinkInBioPage } from "@/components/link-in-bio/LinkInBioPage";
import { ThemeProvider } from "@/components/link-in-bio/ThemeProvider";

export default function Home() {
  return (
    <ThemeProvider>
      <LinkInBioPage />
    </ThemeProvider>
  );
}
