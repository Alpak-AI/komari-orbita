"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Github, Orbit } from "lucide-react";
import { useRPC2Call } from "@/contexts/RPC2Context";
import { useMounted } from "@/hooks/useMounted";
import themeMetadata from "../../komari-theme.json";

export default function Footer() {
  const mounted = useMounted();
  const { t } = useTranslation(undefined, { lng: mounted ? undefined : "en" });
  const [version, setVersion] = useState<{ hash?: string; version?: string }>();
  const { call } = useRPC2Call();

  useEffect(() => {
    let active = true;
    call("common:getVersion")
      .then((data) => {
        if (active && data) setVersion(data);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [call]);

  return (
    <footer className="border-t bg-background/80">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-3">
          <Orbit className="size-5 text-primary" aria-hidden="true" />
          <span className="font-medium text-foreground">Órbita</span>
          <span className="font-mono">v{themeMetadata.version}</span>
        </div>
        {version?.version && (
          <span className="font-mono text-xs">
            Komari {version.version}{version.hash ? ` · ${version.hash.slice(0, 7)}` : ""}
          </span>
        )}
        <a
          href="https://github.com/tonyliuzj/komari-next"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 hover:text-primary"
        >
          <Github className="size-4" aria-hidden="true" />
          {t("orbita.basedOn")} Komari Next
        </a>
      </div>
    </footer>
  );
}
