"use client";

import { techIconKey } from "@/utils/techIcons";
import {
  AvatarGroup,
  Carousel,
  Column,
  Flex,
  Heading,
  Row,
  SmartLink,
  Tag,
  Text,
} from "@once-ui-system/core";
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

const clampStyle: React.CSSProperties = {
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
  overflow: "hidden",
};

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

  return (
    <Column fillWidth gap={compact ? "12" : "m"}>
      <Carousel
        priority={priority}
        aspectRatio={compact ? "16 / 10" : undefined}
        sizes={compact ? "(max-width: 960px) 100vw, 480px" : "(max-width: 960px) 100vw, 960px"}
        items={images.map((image) => ({
          slide: image,
          alt: title,
        }))}
      />
      <Flex
        direction={compact ? "column" : undefined}
        s={{ direction: "column" }}
        fillWidth
        paddingX={compact ? "0" : "s"}
        paddingTop={compact ? "4" : "12"}
        paddingBottom={compact ? "8" : "24"}
        gap={compact ? "8" : "l"}
      >
        {title &&
          (compact ? (
            <SmartLink href={href} style={{ width: "fit-content" }}>
              <Heading as="h2" wrap="balance" variant="heading-strong-l">
                {title}
              </Heading>
            </SmartLink>
          ) : (
            <Flex flex={5}>
              <Heading as="h2" wrap="balance" variant="heading-strong-xl">
                {title}
              </Heading>
            </Flex>
          ))}
        {(avatars?.length > 0 || description?.trim() || content?.trim()) && (
          <Column flex={compact ? undefined : 7} gap={compact ? "8" : "16"}>
            {avatars?.length > 0 && (
              <AvatarGroup avatars={avatars} size={compact ? "s" : "m"} reverse />
            )}
            {description?.trim() && (
              <Text
                wrap={compact ? undefined : "balance"}
                style={compact ? clampStyle : undefined}
                variant="body-default-s"
                onBackground="neutral-weak"
              >
                {description}
              </Text>
            )}
            {tech.length > 0 && (
              <Row gap="8" wrap>
                {tech.map((name) => (
                  <Tag key={name} size="s" prefixIcon={techIconKey(name) ?? undefined}>
                    {name}
                  </Tag>
                ))}
              </Row>
            )}
            <Flex gap={compact ? "16" : "24"} wrap>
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
