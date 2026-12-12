"use client";

import { TechIcon } from "@/components/TechIcon";
import { stackIconName, techIconKey } from "@/utils/techIcons";
import {
  AvatarGroup,
  Carousel,
  Column,
  Flex,
  Heading,
  Media,
  Row,
  SmartLink,
  Text,
} from "@once-ui-system/core";
import Link from "next/link";
import styles from "./ProjectCard.module.scss";
import { useSiteCopy } from "./SiteDataProvider";

interface ProjectCardProps {
  href: string;
  priority?: boolean;
  compact?: boolean;
  images: string[];
  title: string;
  content: string;
  description: string;
  tech: string[];
  avatars: { src: string }[];
  link: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  href,
  priority,
  compact = false,
  images = [],
  title,
  content,
  description,
  tech = [],
  avatars,
  link,
}) => {
  const c = useSiteCopy();

  const renderTechIcons = () => {
    const items = tech.filter((name) => Boolean(stackIconName(name) || techIconKey(name)));
    if (items.length === 0) return null;

    return (
      <div className={styles.techRow}>
        {items.map((name) => (
          <span
            key={name}
            className={styles.techIconOnly}
            title={name}
            aria-label={name}
          >
            <TechIcon name={name} label={name} size={20} />
          </span>
        ))}
      </div>
    );
  };

  if (compact) {
    return (
      <article className={styles.card}>
        {images.length > 1 ? (
          <Carousel
            priority={priority}
            aspectRatio="16 / 10"
            sizes="(max-width: 960px) 100vw, 480px"
            items={images.map((image) => ({
              slide: image,
              alt: title,
            }))}
          />
        ) : images.length === 1 ? (
          <Link href={href} className={styles.mediaLink}>
            <Media
              priority={priority}
              aspectRatio="16 / 10"
              sizes="(max-width: 960px) 100vw, 480px"
              src={images[0]}
              alt={title}
            />
          </Link>
        ) : null}

        <div className={styles.body}>
          {title && (
            <SmartLink href={href} style={{ width: "fit-content" }}>
              <Heading as="h3" wrap="balance" variant="heading-strong-l">
                {title}
              </Heading>
            </SmartLink>
          )}

          {avatars?.length > 0 && <AvatarGroup avatars={avatars} size="s" reverse />}

          {description?.trim() && (
            <Text className={styles.clamp} variant="body-default-s" onBackground="neutral-weak">
              {description}
            </Text>
          )}

          {renderTechIcons()}

          {(content?.trim() || link) && (
            <div className={styles.actions}>
              {content?.trim() && (
                <SmartLink
                  suffixIcon="arrowRight"
                  style={{ margin: "0", width: "fit-content" }}
                  href={href}
                >
                  <Text variant="body-default-s">{c.readCaseStudy}</Text>
                </SmartLink>
              )}
              {link && (
                <SmartLink
                  suffixIcon="arrowUpRightFromSquare"
                  style={{ margin: "0", width: "fit-content" }}
                  href={link}
                >
                  <Text variant="body-default-s">{c.viewProject}</Text>
                </SmartLink>
              )}
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <Column fillWidth gap="m">
      <Carousel
        priority={priority}
        sizes="(max-width: 960px) 100vw, 960px"
        items={images.map((image) => ({
          slide: image,
          alt: title,
        }))}
      />
      <Flex
        s={{ direction: "column" }}
        fillWidth
        paddingX="s"
        paddingTop="12"
        paddingBottom="24"
        gap="l"
      >
        {title && (
          <Flex flex={5}>
            <Heading as="h2" wrap="balance" variant="heading-strong-xl">
              {title}
            </Heading>
          </Flex>
        )}
        {(avatars?.length > 0 || description?.trim() || content?.trim()) && (
          <Column flex={7} gap="16">
            {avatars?.length > 0 && <AvatarGroup avatars={avatars} size="m" reverse />}
            {description?.trim() && (
              <Text wrap="balance" variant="body-default-s" onBackground="neutral-weak">
                {description}
              </Text>
            )}
            {renderTechIcons()}
            <Flex gap="24" wrap>
              {content?.trim() && (
                <SmartLink
                  suffixIcon="arrowRight"
                  style={{ margin: "0", width: "fit-content" }}
                  href={href}
                >
                  <Text variant="body-default-s">{c.readCaseStudy}</Text>
                </SmartLink>
              )}
              {link && (
                <SmartLink
                  suffixIcon="arrowUpRightFromSquare"
                  style={{ margin: "0", width: "fit-content" }}
                  href={link}
                >
                  <Text variant="body-default-s">{c.viewProject}</Text>
                </SmartLink>
              )}
            </Flex>
          </Column>
        )}
      </Flex>
    </Column>
  );
};
