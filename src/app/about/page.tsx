import TableOfContents from "@/components/about/TableOfContents";
import styles from "@/components/about/about.module.scss";
import { TechIcon } from "@/components/TechIcon";
import { getAbout, getFullName, getPageTitle, getPerson } from "@/lib/data/content";
import { getSiteLanguage } from "@/lib/data/settings";
import { baseURL, copy } from "@/resources";
import type { SiteLanguage } from "@/types/db.types";
import { stackIconName, techIconKey } from "@/utils/techIcons";
import {
  Avatar,
  Button,
  Column,
  Heading,
  Icon,
  IconButton,
  Media,
  Meta,
  Row,
  Schema,
  SmartLink,
  Tag,
  Text,
} from "@once-ui-system/core";
import React from "react";

function formatMonth(value: string | undefined, language: SiteLanguage) {
  if (!value) return "";
  const parts = value.split("-").map(Number);
  const locale = language === "id" ? "id-ID" : "en-US";
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  const [year, month] = parts;
  return year && month
    ? new Date(year, month - 1).toLocaleDateString(locale, { month: "short", year: "numeric" })
    : value;
}

function timeframeValue(
  item: { timeframe?: string; startMonth?: string; endMonth?: string; current?: boolean },
  language: SiteLanguage,
  presentLabel: string,
) {
  return item.startMonth || item.endMonth || item.current
    ? [
        formatMonth(item.startMonth, language),
        item.current ? presentLabel : formatMonth(item.endMonth, language),
      ]
        .filter(Boolean)
        .join(" – ")
    : item.timeframe;
}

export async function generateMetadata() {
  const c = copy[await getSiteLanguage()];
  const about = await getAbout();
  const title = await getPageTitle(c.aboutTitle);

  return Meta.generate({
    title,
    description: about.description,
    baseURL: baseURL,
    image: `/api/og/generate?title=${encodeURIComponent(title)}`,
    path: about.path,
  });
}

export default async function About() {
  const language = await getSiteLanguage();
  const c = copy[language];
  const [about, person] = await Promise.all([getAbout(), getPerson()]);
  const title = await getPageTitle(c.aboutTitle);
  // An unset flag keeps the About default: the link is shown.
  const aboutSocial = about.socials.filter((item) => item.link && item.essential !== false);

  const structure = [
    {
      title: c.introSection,
      display: about.intro.display,
      items: [],
    },
    {
      title: c.workSection,
      display: about.work.display && about.work.experiences.length > 0,
      items: about.work.experiences.map((experience) => experience.company),
    },
    {
      title: c.studiesSection,
      display: about.studies.display && about.studies.institutions.length > 0,
      items: about.studies.institutions.map((institution) => institution.name),
    },
    {
      title: c.achievementsSection,
      display: Boolean(about.achievements?.display && about.achievements.items.length > 0),
      items: (about.achievements?.items ?? []).map((item) => item.title),
    },
    {
      title: c.skillsSection,
      display: about.technical.display && about.technical.skills.length > 0,
      items: about.technical.skills.map((skill) => skill.title),
    },
  ];

  const hasContent = structure.some((section) => section.display);

  return (
    <Column maxWidth="m">
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={title}
        description={about.description}
        path={about.path}
        image={`/api/og/generate?title=${encodeURIComponent(title)}`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      {about.tableOfContent.display && hasContent && (
        <Column
          left="0"
          style={{ top: "50%", transform: "translateY(-50%)" }}
          position="fixed"
          paddingLeft="24"
          gap="32"
          s={{ hide: true }}
        >
          <TableOfContents structure={structure} about={about} />
        </Column>
      )}
      <Row fillWidth s={{ direction: "column" }} horizontal="center">
        {about.avatar.display && (
          <Column
            className={styles.avatar}
            top="64"
            fitHeight
            position="sticky"
            s={{ position: "relative", style: { top: "auto" } }}
            xs={{ style: { top: "auto" } }}
            minWidth="160"
            paddingX="l"
            paddingBottom="xl"
            gap="m"
            flex={3}
            horizontal="center"
          >
            <Avatar src={person.avatar} size="xl" />
            <Row gap="8" vertical="center">
              <Icon onBackground="accent-weak" name="globe" />
              {person.city ?? person.location}
            </Row>
            {person.languages && person.languages.length > 0 && (
              <Row wrap gap="8">
                {person.languages.map((language, index) => (
                  <Tag key={index} size="l">
                    {language}
                  </Tag>
                ))}
              </Row>
            )}
          </Column>
        )}
        <Column className={styles.blockAlign} flex={9} maxWidth={40}>
          <Column id={c.introSection} fillWidth minHeight="160" vertical="center" marginBottom="32">
            {about.calendar.display && (
              <Row
                fitWidth
                border="brand-alpha-medium"
                background="brand-alpha-weak"
                radius="full"
                padding="4"
                gap="8"
                marginBottom="m"
                vertical="center"
                className={styles.blockAlign}
                style={{
                  backdropFilter: "blur(var(--static-space-1))",
                }}
              >
                <Icon paddingLeft="12" name="calendar" onBackground="brand-weak" />
                <Row paddingX="8">{c.scheduleCall}</Row>
                <IconButton
                  href={about.calendar.link}
                  data-border="rounded"
                  variant="secondary"
                  icon="chevronRight"
                />
              </Row>
            )}
            <Heading className={styles.textAlign} variant="display-strong-xl">
              {getFullName(person)}
            </Heading>
            {person.role && (
              <Text
                className={styles.textAlign}
                variant="display-default-xs"
                onBackground="neutral-weak"
              >
                {person.role}
              </Text>
            )}
            {aboutSocial.length > 0 && (
              <Row
                className={styles.blockAlign}
                paddingTop="20"
                paddingBottom="8"
                gap="8"
                wrap
                horizontal="center"
                fitWidth
                data-border="rounded"
              >
                {aboutSocial.map((item) => (
                  <React.Fragment key={item.name}>
                    <Row s={{ hide: true }}>
                      <Button
                        key={item.name}
                        href={item.link}
                        prefixIcon={item.icon}
                        label={item.name}
                        size="s"
                        weight="default"
                        variant="secondary"
                      />
                    </Row>
                    <Row hide s={{ hide: false }}>
                      <IconButton
                        size="l"
                        key={`${item.name}-icon`}
                        href={item.link}
                        icon={item.icon}
                        variant="secondary"
                      />
                    </Row>
                  </React.Fragment>
                ))}
              </Row>
            )}
          </Column>

          {about.intro.display && (
            <Column textVariant="body-default-l" fillWidth gap="m" marginBottom="xl">
              {about.intro.description}
            </Column>
          )}

          {about.work.display && about.work.experiences.length > 0 && (
            <>
              <Heading as="h2" id={c.workSection} variant="display-strong-s" marginBottom="m">
                {c.workSection}
              </Heading>
              <Column fillWidth gap="l" marginBottom="40">
                {about.work.experiences.map((experience, index) => (
                  <Column key={`${experience.company}-${experience.role}-${index}`} fillWidth>
                    <Row fillWidth horizontal="between" vertical="end" marginBottom="4">
                      <Text id={experience.company} variant="heading-strong-l">
                        {experience.company}
                      </Text>
                      {timeframeValue(experience, language, c.present) && (
                        <Text variant="heading-default-xs" onBackground="neutral-weak">
                          {timeframeValue(experience, language, c.present)}
                        </Text>
                      )}
                    </Row>
                    <Text variant="body-default-s" onBackground="brand-weak" marginBottom="m">
                      {experience.role}
                    </Text>
                    <Column as="ul" gap="16">
                      {experience.achievements.map(
                        (achievement: React.ReactNode, index: number) => (
                          <Text
                            as="li"
                            variant="body-default-m"
                            key={`${experience.company}-${index}`}
                          >
                            {achievement}
                          </Text>
                        ),
                      )}
                    </Column>
                    {experience.images && experience.images.length > 0 && (
                      <Row fillWidth paddingTop="m" paddingLeft="40" gap="12" wrap>
                        {experience.images.map((image, index) => (
                          <Row
                            key={index}
                            border="neutral-medium"
                            radius="m"
                            minWidth={image.width}
                            height={image.height}
                          >
                            <Media
                              enlarge
                              radius="m"
                              sizes={image.width.toString()}
                              alt={image.alt}
                              src={image.src}
                            />
                          </Row>
                        ))}
                      </Row>
                    )}
                  </Column>
                ))}
              </Column>
            </>
          )}

          {about.studies.display && about.studies.institutions.length > 0 && (
            <>
              <Heading as="h2" id={c.studiesSection} variant="display-strong-s" marginBottom="m">
                {c.studiesSection}
              </Heading>
              <Column fillWidth gap="l" marginBottom="40">
                {about.studies.institutions.map((institution, index) => (
                  <Column key={`${institution.name}-${index}`} fillWidth gap="4">
                    <Row fillWidth horizontal="between" vertical="end" marginBottom="4">
                      <Text id={institution.name} variant="heading-strong-l">
                        {institution.name}
                      </Text>
                      {timeframeValue(institution, language, c.present) && (
                        <Text variant="heading-default-xs" onBackground="neutral-weak">
                          {timeframeValue(institution, language, c.present)}
                        </Text>
                      )}
                    </Row>
                    <Text variant="heading-default-xs" onBackground="neutral-weak">
                      {institution.description}
                    </Text>
                  </Column>
                ))}
              </Column>
            </>
          )}

          {about.achievements?.display && about.achievements.items.length > 0 && (
            <>
              <Heading
                as="h2"
                id={c.achievementsSection}
                variant="display-strong-s"
                marginBottom="m"
              >
                {c.achievementsSection}
              </Heading>
              <Column fillWidth gap="l" marginBottom="40">
                {about.achievements.items.map((item, index) => (
                  <Column key={`${item.title}-${index}`} fillWidth gap="4">
                    <Row fillWidth horizontal="between" vertical="end" marginBottom="4" gap="12" wrap>
                      <Text id={item.title} variant="heading-strong-l">
                        {item.title}
                      </Text>
                      {item.date && (
                        <Text variant="heading-default-xs" onBackground="neutral-weak">
                          {formatMonth(item.date, language)}
                        </Text>
                      )}
                    </Row>
                    {item.issuer && (
                      <Text variant="body-default-s" onBackground="brand-weak" marginBottom="4">
                        {item.issuer}
                      </Text>
                    )}
                    {item.description && (
                      <Text variant="body-default-m" onBackground="neutral-weak">
                        {item.description}
                      </Text>
                    )}
                    {item.link && (
                      <Row paddingTop="4">
                        <SmartLink
                          href={item.link}
                          suffixIcon="arrowUpRightFromSquare"
                          style={{ margin: "0", width: "fit-content" }}
                        >
                          <Text variant="body-default-s">{c.viewCredential}</Text>
                        </SmartLink>
                      </Row>
                    )}
                    {item.image && (
                      <Row fillWidth paddingTop="12">
                        <Row
                          border="neutral-medium"
                          radius="m"
                          style={{ width: "100%", maxWidth: "24rem", overflow: "hidden" }}
                        >
                          <Media
                            enlarge
                            radius="m"
                            aspectRatio="16 / 9"
                            sizes="(max-width: 640px) 100vw, 384px"
                            alt={item.title}
                            src={item.image}
                          />
                        </Row>
                      </Row>
                    )}
                    {item.items && item.items.length > 0 && (
                      <Column
                        fillWidth
                        gap="m"
                        style={{
                          borderLeft: "2px solid var(--neutral-alpha-medium)",
                          paddingLeft: "1.25rem",
                          marginTop: "0.75rem",
                        }}
                      >
                        {item.items.map((sub, si) => (
                          <Column key={`${sub.title}-${si}`} fillWidth gap="4">
                            <Row fillWidth horizontal="between" vertical="end" gap="12" wrap>
                              <Text variant="heading-strong-s">{sub.title}</Text>
                              {sub.date && (
                                <Text variant="body-default-xs" onBackground="neutral-weak">
                                  {formatMonth(sub.date, language)}
                                </Text>
                              )}
                            </Row>
                            {sub.description && (
                              <Text variant="body-default-s" onBackground="neutral-weak">
                                {sub.description}
                              </Text>
                            )}
                            {sub.link && (
                              <Row paddingTop="2">
                                <SmartLink
                                  href={sub.link}
                                  suffixIcon="arrowUpRightFromSquare"
                                  style={{ margin: "0", width: "fit-content" }}
                                >
                                  <Text variant="body-default-xs">{c.viewCredential}</Text>
                                </SmartLink>
                              </Row>
                            )}
                            {sub.image && (
                              <Row fillWidth paddingTop="8">
                                <Row
                                  border="neutral-medium"
                                  radius="m"
                                  style={{ width: "100%", maxWidth: "20rem", overflow: "hidden" }}
                                >
                                  <Media
                                    enlarge
                                    radius="m"
                                    aspectRatio="16 / 9"
                                    sizes="(max-width: 640px) 100vw, 320px"
                                    alt={sub.title}
                                    src={sub.image}
                                  />
                                </Row>
                              </Row>
                            )}
                          </Column>
                        ))}
                      </Column>
                    )}
                  </Column>
                ))}
              </Column>
            </>
          )}

          {about.technical.display && about.technical.skills.length > 0 && (
            <>
              <Heading as="h2" id={c.skillsSection} variant="display-strong-s" marginBottom="m">
                {c.skillsSection}
              </Heading>
              <Row wrap gap="20" fillWidth vertical="center">
                {about.technical.skills.flatMap((skill, index) => {
                  const entries = skill.tags?.length
                    ? skill.tags.map((tag) => ({
                        key: tag.icon ?? tag.name,
                        label: tag.name,
                      }))
                    : skill.title
                      ? [{ key: skill.title, label: skill.title }]
                      : [];

                  return entries
                    .filter((entry) => Boolean(stackIconName(entry.key) || techIconKey(entry.key)))
                    .map((entry, ei) => (
                      <span
                        key={`${entry.key}-${index}-${ei}`}
                        className={styles.skillTile}
                        title={entry.label}
                        aria-label={entry.label}
                      >
                        <TechIcon name={entry.key} label={entry.label} size={32} />
                      </span>
                    ));
                })}
              </Row>
            </>
          )}
        </Column>
      </Row>
    </Column>
  );
}
