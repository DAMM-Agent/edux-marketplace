import { createFileRoute } from "@tanstack/react-router";
import { Container } from "../../components/layout/Container";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { useTranslation } from "../../i18n";

export const Route = createFileRoute("/cli/auth")({
  component: CliAuth,
});

export function CliAuth() {
  const { t } = useTranslation();

  return (
    <main className="py-10">
      <Container size="narrow">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{t("CLI login has moved")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-[color:var(--ink-soft)]">
              <p>
                {t(
                  "Browser callback login is no longer supported because it can hand API tokens to loopback redirects.",
                )}
              </p>
              <p>
                {t("Run ")}
                <code>clawhub login</code> {t("again to use device-code login.")}
              </p>
            </div>
          </CardContent>
        </Card>
      </Container>
    </main>
  );
}
