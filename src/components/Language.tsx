import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { resources } from "@/i18n/config";
import { useTheme } from "@/contexts/ThemeContext";

const labels: Record<string, string> = { en: "EN", "pt-BR": "PT", "zh-CN": "中文" };

const languages = Object.entries(resources).flatMap(([code, resource]) =>
  "name" in resource ? [{ code, name: resource.name }] : [],
);

export default function LanguageSwitch() {
  const { i18n, t } = useTranslation();
  const { setLanguage } = useTheme();
  const base = (i18n.resolvedLanguage ?? i18n.language).slice(0, 2);
  const selected = languages.find(({ code }) => code.startsWith(base))?.code ?? "en";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1 px-2 font-mono" aria-label={t("orbita.language")}>
          <span lang={selected}>{labels[selected]}</span>
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={selected} onValueChange={setLanguage}>
          {languages.map(({ code, name }) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code} aria-label={name}>
              {labels[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
