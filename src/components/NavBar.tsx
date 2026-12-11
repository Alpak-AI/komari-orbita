"use client";

import LanguageSwitch from "./Language";
import LoginDialog from "./Login";
import ThemeSwitcher from "./ThemeSwitcher";
import DarkModeToggle from "./DarkModeToggle";
import SpaLink from "./SpaLink";
import { Calculator } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { usePublicInfo } from "@/contexts/PublicInfoContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { dispatchOpenRemainingValueCalculatorEvent } from "@/lib/remainingValueEvents";

const NavBar = () => {
  const { publicInfo } = usePublicInfo();
  const { guestDisplay } = useTheme();
  const { t } = useTranslation();

  return (
    <nav className="orbita-glass sticky top-0 z-50 w-full border-b transition-colors duration-300">
      <div className="container mx-auto flex h-14 md:h-16 items-center justify-between px-4">
        {/* Logo and Title */}
        <div className="min-w-0">
          <SpaLink href="/" className="flex min-w-0 items-center gap-2.5 hover:opacity-80 transition-opacity">
            <Image
              src="/assets/alpak-alpaca.png"
              alt=""
              width={36}
              height={36}
              className="size-8 shrink-0 object-contain md:size-9"
            />
            <span className="truncate text-base font-semibold tracking-tight md:text-xl">
              {publicInfo?.sitename || "Órbita"}
            </span>
          </SpaLink>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          <DarkModeToggle />
          <ThemeSwitcher />
          {guestDisplay.showPrice && guestDisplay.showExpiredAt && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={dispatchOpenRemainingValueCalculatorEvent}
            >
              <Calculator className="h-4 w-4" />
              <span className="sr-only">
                {t("remainingValue.title", { defaultValue: "Remaining Value Calculator" })}
              </span>
            </Button>
          )}

          {publicInfo?.private_site ? (
            <LoginDialog
              autoOpen={publicInfo?.private_site}
              info={t('common.private_site')}
              onLoginSuccess={() => { window.location.reload(); }}
            />
          ) : (
            <LoginDialog />
          )}
          <LanguageSwitch />
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
