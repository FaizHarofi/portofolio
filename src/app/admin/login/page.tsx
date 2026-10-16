"use client";

import { useI18n } from "@/admin/I18nProvider";
import {
  Background,
  Button,
  Column,
  Heading,
  HoloFx,
  Particle,
  PasswordInput,
  Row,
  Text,
} from "@once-ui-system/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminLoginPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [password, setPassword] = useState("");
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
      setError(t("login.invalid"));
      setLoading(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  };

  return (
    <Row fill padding="8" style={{ minHeight: "100svh" }}>
      <Row fill radius="xl" overflow="hidden">
        <Particle
          opacity={100}
          position="absolute"
          top="0"
          left="0"
          fill
          interactive
          speed={4}
          size="1"
          density={200}
          intensity={40}
          pointerEvents="none"
        />
        <HoloFx
          fill
          top="0"
          left="0"
          position="absolute"
          texture={{
            opacity: 0,
          }}
        >
          <Background
            position="absolute"
            top="0"
            left="0"
            gradient={{
              display: true,
              x: 0,
              y: 125,
              colorStart: "accent-solid-strong",
              colorEnd: "static-transparent",
            }}
          />
          <Background
            gradient={{
              display: true,
              x: 125,
              y: 100,
              width: 150,
              height: 150,
              colorStart: "brand-background-strong",
              colorEnd: "static-transparent",
            }}
          />
        </HoloFx>

        <Column fill center padding="16">
          <Column
            as="form"
            onSubmit={handleSubmit}
            center
            gap="16"
            padding="40"
            maxWidth={32}
            radius="xl"
            background="surface"
          >
            <Link href="/">
              <Text variant="heading-strong-l" align="center">
                Portofolio
              </Text>
            </Link>

            <Heading marginTop="24" variant="display-strong-xs" align="center">
              {t("login.title")}
            </Heading>

            <Text
              onBackground="neutral-medium"
              marginBottom="24"
              variant="body-default-s"
              align="center"
            >
              {t("login.subtitle")}
            </Text>

            {!checking && (
              <Column fillWidth gap="12">
                <PasswordInput
                  id="password"
                  label={t("login.password")}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  errorMessage={error}
                />
                <Button
                  type="submit"
                  label={t("login.submit")}
                  arrowIcon
                  fillWidth
                  size="l"
                  loading={loading}
                  disabled={loading}
                />
              </Column>
            )}

            {checking && (
              <Row fillWidth horizontal="center" paddingY="16">
                <Text variant="body-default-s" onBackground="neutral-weak">
                  {t("login.checking")}
                </Text>
              </Row>
            )}
          </Column>
        </Column>
      </Row>
    </Row>
  );
}
