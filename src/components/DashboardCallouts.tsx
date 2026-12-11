"use client";

import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useLiveData } from "@/contexts/LiveDataContext";
import { useMounted } from "@/hooks/useMounted";

export function Callouts() {
  const mounted = useMounted();
  const { t } = useTranslation();
  const { showCallout } = useLiveData();

  if (!mounted || showCallout) {
    return null;
  }

  return (
    <Alert variant="destructive">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>{t("warn_websocket")}</AlertTitle>
      <AlertDescription>
        {t("warn_websocket_desc", "WebSocket connection failed.")}
      </AlertDescription>
    </Alert>
  );
}
