"use client";

import { useI18n } from "@/admin/I18nProvider";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  Input,
} from "@/admin/ui";
import { ArrowRight, Command as CommandIcon, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminLoginPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/check-auth")
      .then((response) => (response.ok ? response.json() : { authenticated: false }))
      .then((payload) => {
        if (payload.authenticated) {
          router.replace("/admin");
        } else {
          setChecking(false);
        }
      })
      .catch(() => setChecking(false));
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(undefined);

    const response = await fetch("/api/authenticate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        setError(payload?.message ?? "Too many login attempts. Please try again later.");
      } else {
        setError(t("login.invalid"));
      }
      setLoading(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  };

  return (
    <div className="sa-auth-shell">
      <div className="sa-auth-container">
        <Link
          href="/"
          className="sa-row"
          style={{ justifyContent: "center", gap: 10, fontWeight: 500, fontSize: 18 }}
        >
          <span className="sa-brand-mark">
            <CommandIcon size={16} />
          </span>
          <span>Portofolio</span>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle style={{ fontSize: 18 }}>{t("login.title")}</CardTitle>
            <CardDescription>{t("login.subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            {checking ? (
              <div
                className="sa-row sa-muted sa-text-sm"
                style={{ justifyContent: "center", padding: "24px 0" }}
              >
                <Loader2 size={16} className="sa-spin" />
                <span>{t("login.checking")}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="sa-stack">
                <Field id="password" label={t("login.password")} error={error}>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    suffixAction={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </Button>
                    }
                  />
                </Field>
                <Button type="submit" size="lg" loading={loading} style={{ width: "100%" }}>
                  {t("login.submit")}
                  {!loading && <ArrowRight />}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
