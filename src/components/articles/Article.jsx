import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Divider,
  Grid,
  Link,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import PublicLayout from "../help/PublicLayout";
import GuideMarkdown from "../help/GuideMarkdown";
import { headingId } from "../help/catalog.mjs";
import AssistantCta from "./AssistantCta";
import PageAssistant from "./PageAssistant";
import { findArticle } from "./catalog.mjs";

const contentFiles = import.meta.glob("../../generated/content/articles/content/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export default function Article({ slug }) {
  const article = findArticle(slug);
  const content = contentFiles[`../../generated/content/articles/content/${slug}.md`] ?? "";
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    let id;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }
    const frame = requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ block: "start" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  if (!article || !content) {
    return (
      <PublicLayout
        noIndex
        title="Article not found"
        description="Find help for Network Monitor."
      >
        <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
          We couldn’t find that article.
        </Typography>
        <Button href="/features/" variant="contained">
          Browse the feature guide
        </Button>
      </PublicLayout>
    );
  }

  const sections = [...content.matchAll(/^## (.+)$/gm)].map((match) => ({
    title: match[1],
    id: headingId(match[1]),
  }));

  return (
    <PublicLayout title={article.title} description={article.summary}>
      <Breadcrumbs sx={{ mb: 4 }}>
        <Link href="/" underline="hover">
          Home
        </Link>
        <Link href="/features/" underline="hover">
          Features
        </Link>
        <Typography color="text.secondary">AI network monitoring</Typography>
      </Breadcrumbs>
      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, mb: 3 }}>
        <Chip size="small" variant="outlined" label="Pillar guide" />
        <Chip size="small" variant="outlined" label="AI monitoring" />
        <Chip size="small" variant="outlined" label="All agents" />
      </Stack>
      <Typography
        component="h1"
        variant="h3"
        sx={{ fontWeight: 750, fontSize: { xs: "2rem", md: "2.8rem" }, mb: 3 }}
      >
        {article.title}
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ mb: 2, maxWidth: "80ch", lineHeight: 1.8 }}
      >
        {article.summary}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 6 }}>
        Reviewed {article.lastVerified}. This page separates what a check
        proves from what an AI summary says about it.
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "minmax(0, 1fr) 240px",
          },
          gap: { xs: 4, lg: 7 },
          alignItems: "start",
        }}
      >
        <Paper
          component="article"
          variant="outlined"
          sx={{
            minWidth: 0,
            p: { xs: 4, sm: 6, md: 8 },
            borderRadius: 4,
            "& > :first-child": { mt: 0 },
          }}
        >
          <GuideMarkdown content={content} />
        </Paper>
        <Box
          component="aside"
          aria-label="On this page"
          sx={{
            gridRow: { xs: 1, lg: "auto" },
            gridColumn: { lg: 2 },
            position: { lg: "sticky" },
            top: 24,
          }}
        >
          <Box sx={{ display: { xs: "block", lg: "none" } }}>
            <Box
              component="details"
              sx={{
                bgcolor: "background.paper",
                border: 1,
                borderColor: "divider",
                borderRadius: 3,
                p: 3,
              }}
            >
              <Box
                component="summary"
                sx={{ cursor: "pointer", fontWeight: 600 }}
              >
                On this page
              </Box>
              <Stack sx={{ mt: 3 }} spacing={2}>
                {sections.map((section) => (
                  <Link
                    key={section.id}
                    href={`#${section.id}`}
                    underline="hover"
                  >
                    {section.title}
                  </Link>
                ))}
              </Stack>
            </Box>
          </Box>
          <Box sx={{ display: { xs: "none", lg: "block" } }}>
            <Typography variant="overline" color="text.secondary">
              On this page
            </Typography>
            <Stack spacing={3} sx={{ mt: 3 }}>
              {sections.map((section) => (
                <Link
                  key={section.id}
                  href={`#${section.id}`}
                  underline="hover"
                  sx={{ fontSize: ".9rem", lineHeight: 1.5 }}
                >
                  {section.title}
                </Link>
              ))}
            </Stack>
            <Divider sx={{ my: 5 }} />
            <Button href="/features/" size="small">
              Feature guide
            </Button>
          </Box>
        </Box>
      </Box>
      <Paper
        variant="outlined"
        sx={{ mt: 8, p: { xs: 4, sm: 6 }, borderRadius: 4 }}
      >
        <Typography component="h2" variant="h5" sx={{ fontWeight: 700 }}>
          Run a check with the assistant
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 2, mb: 4 }}>
          Give the assistant a target, an agent and a bounded question. Ask for
          the returned result, not only the explanation.
        </Typography>
        <Stack direction="row" sx={{ gap: 2, flexWrap: "wrap" }}>
          <AssistantCta
            prompt={`Help me apply the ${article.title} guidance to a host I control. Ask for the target and agent, then show the returned result.`}
          />
          <Button href="/docs/getting-started/" variant="outlined">
            Add your first monitor
          </Button>
        </Stack>
      </Paper>
      <Typography
        component="h2"
        variant="h5"
        sx={{ mt: 8, mb: 4, fontWeight: 700 }}
      >
        Related reading
      </Typography>
      <Grid container spacing={4}>
        {article.related.map((item) => (
          <Grid key={item.href} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Paper
              variant="outlined"
              sx={{ p: 5, borderRadius: 4, height: "100%" }}
            >
              <Typography component="h3" variant="h6" sx={{ fontWeight: 700 }}>
                <Link href={item.href} underline="hover" color="inherit">
                  {item.title}
                </Link>
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 2, lineHeight: 1.8 }}>
                {item.text}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <PageAssistant
        prompt={`Help me with ${article.title}. Ask for the target and agent, then show the returned result before interpreting it.`}
      />
    </PublicLayout>
  );
}
