import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PublicLayout from "../help/PublicLayout";
import LibraryCard from "./LibraryCard";
import {
  filterLibraryGuides,
  libraryGroup,
  libraryGroupsForCollection,
  libraryGuides,
} from "./catalog.mjs";

const stats = [
  ["~70%", "of browser traffic to Cloudflare’s edge is PQ-protected"],
  ["~15%", "of origin servers use the same hybrid protection"],
  ["2027", "first US national-security deadline"],
];

// Curated entry points for the quantum hub. Keep the newest provider and
// segmentation checks visible instead of showing an arbitrary alphabetical cut.
const quantumFeaturedSlugs = [
  "provider-test",
  "segmentation",
  "tls-pqc-layers",
  "evidence",
  "openssl",
  "docker",
];

const quantumFeatured = quantumFeaturedSlugs
  .map((slug) => libraryGuides.find((guide) => guide.slug === slug))
  .filter(Boolean);

export default function Library({ quantumOnly = false, collection = null }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const activeCollection = quantumOnly ? "quantum-secure" : collection;
  const isQuantum = activeCollection === "quantum-secure";
  const isSecurityOperations = activeCollection === "security-operations";
  const guides = useMemo(
    () => filterLibraryGuides(query, group, activeCollection),
    [query, group, activeCollection],
  );
  const activeGroup = group === "all" ? null : libraryGroup(group);
  const visibleGroups = libraryGroupsForCollection(activeCollection).filter((item) =>
    libraryGuides.some((guide) => guide.group === item.id),
  );
  const title = quantumOnly
    ? "Quantum-secure your stack"
    : isSecurityOperations
      ? "Security operations library"
      : isQuantum
        ? "The quantum-secure library"
        : "Ready for Quantum Library";
  const description = isQuantum
    ? "Per-system guides to post-quantum TLS key exchange and certificate readiness, with the exact fix, the check that proves it and the automation that keeps it."
    : isSecurityOperations
      ? "Practical guides for authorised diagnostics, evidence and safe session handling."
      : "Practical guides for post-quantum TLS readiness and security operations, with verification steps and clear limits.";
  const heading = isQuantum
    ? "Quantum-secure your stack, one system at a time."
    : isSecurityOperations
      ? "Security operations, verified one step at a time."
      : "Practical guides for verified operations.";
  const intro = isQuantum
    ? "Browsers already negotiate post-quantum key exchange. Most origins do not. Pick your web server, operating system, database or CDN, apply the tested fix, and prove the result from the agent you choose."
    : isSecurityOperations
      ? "Use these guides for authorised diagnostics, persistent session handling, evidence and cleanup. Start with the task, choose a capable agent and verify the returned result before drawing a conclusion."
      : "Browse practical guides for post-quantum TLS readiness and security operations. Each guide covers a bounded question, the verification step and its limits.";

  return (
    <PublicLayout title={title} description={description}>
      <Typography variant="overline" color="secondary">
        {isQuantum ? "December 2026 · Post-quantum" : isSecurityOperations ? "December 2026 · Security operations" : "December 2026 · Library"}
      </Typography>
      <Typography
        component="h1"
        variant="h3"
        sx={{
          fontWeight: 750,
          mt: 1,
          mb: 3,
          fontSize: { xs: "2.15rem", md: "3rem" },
        }}
      >
        {heading}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: "76ch", lineHeight: 1.8, mb: 4 }}>
        {intro}
      </Typography>
      {isQuantum && (
        <>
          <Grid container spacing={3} sx={{ mb: 5 }}>
            {stats.map(([value, label]) => (
              <Grid key={value} size={{ xs: 12, md: 4 }}>
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, height: "100%" }}>
                  <Typography variant="h4" color="primary" sx={{ fontWeight: 800 }}>
                    {value}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1, lineHeight: 1.6 }}>
                    {label}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
          <Alert severity="info" sx={{ mb: 5 }}>
            These guides cover TLS key exchange and certificate properties. They do not
            cover data at rest, code signing, firmware validation or QKD. A classical
            result is not proof that a system cannot support post-quantum TLS.
          </Alert>
        </>
      )}
      {!quantumOnly && (<>
      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 2, mb: 4 }} aria-label="Library categories">
        <Chip
          label="All guides"
          onClick={() => setGroup("all")}
          color={group === "all" ? "primary" : "default"}
          variant={group === "all" ? "filled" : "outlined"}
          aria-pressed={group === "all"}
        />
        {visibleGroups.map((item) => (
            <Chip
              key={item.id}
              label={item.title}
              onClick={() => setGroup(item.id)}
              color={group === item.id ? "primary" : "default"}
              variant={group === item.id ? "filled" : "outlined"}
              aria-pressed={group === item.id}
            />
          ))}
      </Stack>
      <TextField
        fullWidth
        label="Search the library"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={isSecurityOperations ? "Try Metasploit, sessions, diagnostics or evidence" : isQuantum ? "Try nginx, Windows, OpenSSL or Cloudflare" : "Try nginx, Metasploit, Windows or sessions"}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{ bgcolor: "background.paper", borderRadius: 2, maxWidth: 760, mb: 3 }}
      />
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        {guides.length} {guides.length === 1 ? "guide" : "guides"}
        {query ? ` matching “${query}”` : ""}
      </Typography>
      </>)}
      {activeGroup ? (
        <Paper
          variant="outlined"
          sx={{ p: { xs: 3, md: 4 }, mb: 4, borderRadius: 3 }}
        >
          <Typography component="h2" variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>
            {activeGroup.title}
          </Typography>
          <Typography color="text.secondary" sx={{ lineHeight: 1.8, maxWidth: "80ch" }}>
            {activeGroup.intro}
          </Typography>
        </Paper>
      ) : null}
      {guides.length === 0 ? (
        <Alert
          severity="info"
          action={
            <Button
              onClick={() => {
                setQuery("");
                setGroup("all");
              }}
            >
              Clear filters
            </Button>
          }
        >
          No guides match that search. Try a system, platform, tool or task.
        </Alert>
      ) : (
        <Grid container spacing={4}>
          {(quantumOnly ? quantumFeatured : guides).map((guide) => (
            <Grid key={guide.slug} size={{ xs: 12, sm: 6, lg: 4 }}>
              <LibraryCard guide={guide} />
            </Grid>
          ))}
        </Grid>
      )}
      {quantumOnly ? (
        <Stack direction="row" sx={{ mt: 4 }}>
          <Button href="/library/" variant="outlined">
            Browse all guides
          </Button>
        </Stack>
      ) : null}
      <Box sx={{ mt: 8 }}>
        <Paper variant="outlined" sx={{ p: { xs: 4, md: 6 }, borderRadius: 4 }}>
          {isQuantum ? (
            <>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                Start with the hop you control
              </Typography>
              <Typography color="text.secondary" sx={{ maxWidth: "72ch", mb: 3, lineHeight: 1.8 }}>
                Test the origin, not only the CDN hostname. Add a host on the{" "}
                <code>quantum</code> endpoint for key exchange and <code>quantumcert</code>{" "}
                for the certificate. Use an agent that can reach the system and record
                the agent, date and result.
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ flexWrap: "wrap" }}>
                <Button variant="contained" href="/?assistant=open">
                  Check a system now
                </Button>
                <Button variant="outlined" href="https://blog.readyforquantum.com/posts/thepqcgapbrowsersarereadyoriginsarenot/">
                  Read the NSA brief
                </Button>
                <Button href="/docs/quantum/">Quantum docs</Button>
                <Button href="/library/security-operations/">Security operations library</Button>
              </Stack>
            </>
          ) : (
            <>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                Start with the guide that matches your task
              </Typography>
              <Typography color="text.secondary" sx={{ maxWidth: "72ch", mb: 3, lineHeight: 1.8 }}>
                Use the library for durable verification steps and the docs for product
                setup. Run tests only on systems you own or have explicit permission to test.
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ flexWrap: "wrap" }}>
                <Button variant="contained" href="/?assistant=open">
                  Open the assistant
                </Button>
                <Button variant="outlined" href="/docs/">
                  Browse product guides
                </Button>
                {isSecurityOperations ? (
                  <Button href="/library/quantum-secure/">Quantum-secure library</Button>
                ) : (
                  <Button href="/library/security-operations/">Security operations library</Button>
                )}
              </Stack>
            </>
          )}
        </Paper>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
        Authorized use only. Run checks only on systems you own or are explicitly
        authorized to test. See the{" "}
        <Link href="/termofservice.html" underline="hover">
          Terms &amp; AUP
        </Link>
        .
      </Typography>
    </PublicLayout>
  );
}
