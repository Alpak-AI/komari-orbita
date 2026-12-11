import themeMetadata from "../../komari-theme.json";

export default function Footer() {
  return (
    <footer className="border-t bg-background/80">
      <div className="container mx-auto px-4 py-2 text-right font-mono text-xs text-muted-foreground">
        Órbita v{themeMetadata.version}
      </div>
    </footer>
  );
}
