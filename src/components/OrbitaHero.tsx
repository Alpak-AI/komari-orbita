"use client";

import { ArrowDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useMounted } from "@/hooks/useMounted";
import OrbitalScene from "./OrbitalScene";

export default function OrbitaHero() {
  const mounted = useMounted();
  const { t } = useTranslation(undefined, { lng: mounted ? undefined : "en" });

  return (
    <section className="orbita-hero" aria-labelledby="orbita-title">
      <div className="orbita-hero-copy">
        <p className="orbita-kicker"><span aria-hidden="true" /> Komari Monitor</p>
        <h1 id="orbita-title">{t("orbita.title")} <strong>{t("orbita.highlight")}</strong></h1>
        <p className="orbita-description">{t("orbita.description")}</p>
        <a href="#monitor" className="orbita-jump">
          {t("orbita.openDashboard")} <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
      <OrbitalScene />
    </section>
  );
}
