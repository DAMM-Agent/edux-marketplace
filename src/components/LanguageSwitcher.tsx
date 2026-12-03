import { Languages } from "lucide-react";
import { useTranslation } from "../i18n";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslation();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          type="button"
          aria-label={t("Language")}
          className="language-switcher-trigger"
        >
          <Languages size={16} aria-hidden="true" />
          <span>{locale === "zh-CN" ? "中文" : "EN"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label={t("Language")}>
        <DropdownMenuCheckboxItem
          checked={locale === "zh-CN"}
          onCheckedChange={() => setLocale("zh-CN")}
          lang="zh-CN"
        >
          简体中文
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={locale === "en"}
          onCheckedChange={() => setLocale("en")}
          lang="en"
        >
          English
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
