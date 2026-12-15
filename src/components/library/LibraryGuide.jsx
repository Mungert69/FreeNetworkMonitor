import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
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
import AssistantCta from "../articles/AssistantCta";
import LibraryCard from "./LibraryCard";
import {
  collectionForGroup,
  findLibraryGuide,
  libraryGroup,
  libraryPath,
} from "./catalog.mjs";

// Do not eager-import every guide into the main SPA bundle. Each markdown file
// becomes its own chunk and loads only when its guide is opened.
const contentFiles = import.meta.glob("../../generated/content/library/content/*.md", {
  query: "?raw",
  import: "default",
});

export default function LibraryGuide() {
  const { slug: requestedSlug } = useParams();
  const slug = requestedSlug?.toLowerCase();
  const { hash } = useLocation();
  const guide = findLibraryGuide(slug);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    const loader = contentFiles[`../../generated/content/library/content/${slug}.md`];
    setContent("");
    setLoadError(false);
    if (!loader) {
      setLoading(false);
      setLoadError(true);
      return undefined;
    }
    setLoading(true);
    loader()
      .then((value) => {
        if (active) setContent(value);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!hash || !content) return;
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
  }, [slug, hash, content]);

  const sections = useMemo(
    () =>
      [...content.matchAll(/^## (.+)$/gm)].map((match) => ({
        title: match[1],
        id: headingId(match[1]),
      })),
    [content],
  );

  if (!guide) {
    return (
      <PublicLayout
        noIndex
        title="Guide not found"
        description="Find a quantum-secure guide for your system."
      >
        <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
          We couldn’t find that guide.
        </Typography>
        <Button href="/library/" variant="contained">
          Browse the library
        </Button>
      </PublicLayout>
    );
  }

  const group = libraryGroup(guide.group);
  const collection = collectionForGroup(guide.group);
  const isQuantum = collection === "quantum-secure";
  const collectionLabel = isQuantum ? "Quantum-secure" : "Security operations";
  const related = (guide.related || [])
    .map((relatedSlug) => findLibraryGuide(relatedSlug))
    .filter(Boolean);
  const assistantPrompt = isQuantum
    ? `Help me check this system for quantum-safe TLS. The guide is ${guide.title}. Ask for the host and an agent that can reach it, run the quantum and quantumcert checks, and show the returned result before interpreting it.`
    : `Help me follow the Ready for Quantum library guide "${guide.title}". Ask for the target and an agent that can reach it, keep within authorised scope, and show the returned result before interpreting it.`;

  return (
    <PublicLayout title={guide.title} description={guide.summary}>
      <Breadcrumbs sx={{ mb: 4 }}>
        <Link href="/library/" underline="hover">
          Library
        </Link>
        <Link href={`/library/${collection}/`} underline="hover">
          {collectionLabel}
        </Link>
        <Typography color="text.secondary">{group?.title || guide.slug}</Typography>
      </Breadcrumbs>
      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, mb: 3 }}>
        {guide.platforms.map((platform) => (
          <Chip key={platform} size="small" variant="outlined" label={platform} />
        ))}
      </Stack>
      <Typography
        component="h1"
        variant="h3"
        sx={{ fontWeight: 750, fontSize: { xs: "2rem", md: "2.8rem" }, mb: 3 }}
      >
        {guide.title}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2, maxWidth: "80ch", lineHeight: 1.8 }}>
        {guide.summary}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 6 }}>
        Verified {guide.lastVerified}.{" "}
        {isQuantum
          ? "TLS checks cover the tested connection from the selected agent; they do not cover data at rest, code signing or QKD."
          : "Run tests only within authorised scope and verify each result against the target, agent and returned output."}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1fr) 260px" },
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
          {loading ? (
            <Typography color="text.secondary">Loading guide…</Typography>
          ) : loadError ? (
            <Typography color="error">This guide could not be loaded.</Typography>
          ) : (
            <GuideMarkdown content={content} />
          )}
          {guide.questions?.length ? (
            <Box component="section" aria-labelledby="common-questions" sx={{ mt: 8 }}>
              <Typography id="common-questions" component="h2" variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
                Common questions
              </Typography>
              {guide.questions.map((question, index) => (
                <Box key={question} sx={{ mb: 4 }}>
                  <Typography component="h3" variant="h6" sx={{ fontWeight: 650, mb: 1 }}>
                    {question}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    {guide.answers?.[index]}
                  </Typography>
                </Box>
              ))}
            </Box>
          ) : null}
        </Paper>
        <Box component="aside" sx={{ position: { lg: "sticky" }, top: 100 }}>
          {sections.length ? (
            <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, mb: 4 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>
                On this page
              </Typography>
              <Stack spacing={1.5}>
                {sections.map((section) => (
                  <Link key={section.id} href={`#${section.id}`} underline="hover">
                    {section.title}
                  </Link>
                ))}
              </Stack>
            </Paper>
          ) : null}
          <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, mb: 4 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>
              {isQuantum ? "Check this system" : "Follow this guide"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
              {isQuantum ? (
                <>Open the assistant, add the host and run <code>quantum</code> and{" "}
                <code>quantumcert</code> from an agent that can reach it.</>
              ) : (
                "Open the assistant from a capable agent and keep the work inside your authorised scope."
              )}
            </Typography>
            <AssistantCta prompt={assistantPrompt} fullWidth>
              Open the assistant
            </AssistantCta>
          </Paper>
          {related.length ? (
            <Paper variant="outlined" sx={{ p: 4, borderRadius: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>
                Related guides
              </Typography>
              <Stack spacing={2}>
                {related.map((item) => (
                  <Link key={item.slug} href={libraryPath(item.slug)} underline="hover">
                    {item.title}
                  </Link>
                ))}
              </Stack>
            </Paper>
          ) : null}
        </Box>
      </Box>
      <Divider sx={{ my: 8 }} />
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
        More from the library
      </Typography>
      <Grid container spacing={4}>
        {(related.length ? related : []).slice(0, 3).map((item) => (
          <Grid key={item.slug} size={{ xs: 12, sm: 6, lg: 4 }}>
            <LibraryCard guide={item} />
          </Grid>
        ))}
      </Grid>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 6 }}>
        <Button href="/library/" variant="outlined">
          Browse the library
        </Button>
        <Button href={isQuantum ? "/docs/quantum/" : "/docs/assistant/"}>
          {isQuantum ? "Quantum docs" : "Assistant docs"}
        </Button>
        <Button href="/termofservice.html">Terms &amp; AUP</Button>
      </Stack>
    </PublicLayout>
  );
}
