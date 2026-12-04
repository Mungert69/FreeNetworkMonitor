import React from "react";
import {
  Box,
  Button,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import TimelineOutlinedIcon from "@mui/icons-material/TimelineOutlined";
import { alpha } from "@mui/material/styles";
import { homepageGuides } from "./homepageGuides";
import { libraryPath } from "../library/catalog.mjs";

const stats = [
  ["~70%", "browser traffic to Cloudflare’s edge is PQ-protected"],
  ["~15%", "of origin servers use the same hybrid protection"],
  ["2027", "first US national-security deadline"],
];

const steps = [
  [LockOutlinedIcon, "Test the session", "Run quantum and read the negotiated group."],
  [VerifiedUserOutlinedIcon, "Test the certificate", "Use quantumcert for the tested PQ property."],
  [TimelineOutlinedIcon, "Keep it that way", "Schedule a Connect and alert on regression."],
];

const prompt =
  "Run a post-quantum TLS check on my service. Ask me for the hostname and which agent to use, then test the quantum key exchange and the certificate property separately. Explain what the result does and does not prove.";

export default function QuantumSecureHub({ onAssistant }) {
  return (
    <Box component="section" aria-labelledby="quantum-secure-hub">
      <Paper
        sx={{
          position: "relative",
          overflow: "hidden",
          p: { xs: 4, sm: 6, md: 8 },
          mb: 5,
          borderRadius: 4,
          color: "common.white",
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 55%, ${theme.palette.secondary.dark} 100%)`,
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            background: (theme) =>
              `radial-gradient(circle at 85% 15%, ${alpha(theme.palette.common.white, 0.18)} 0%, transparent 45%)`,
            pointerEvents: "none",
          }}
        />
        <Box sx={{ position: "relative" }}>
          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1, mb: 3 }}>
            <Typography
              variant="overline"
              sx={{ letterSpacing: "0.14em", opacity: 0.85 }}
            >
              December 2026 · Post-quantum
            </Typography>
          </Stack>
          <Typography
            id="quantum-secure-hub"
            component="h2"
            variant="h3"
            sx={{
              fontWeight: 800,
              maxWidth: "18ch",
              fontSize: { xs: "2rem", md: "3rem" },
              lineHeight: 1.1,
              mb: 3,
            }}
          >
            The NSA moved PQC from “later” to “now”. Start with the systems you run.
          </Typography>
          <Typography sx={{ maxWidth: "68ch", opacity: 0.92, lineHeight: 1.8, mb: 4 }}>
            Browsers already negotiate post-quantum key exchange. Most origins do not.
            Pick your web server, OS, database or CDN and get the exact fix, the check
            that proves it, and the automation that keeps it that way.
          </Typography>
          <Grid container spacing={2} sx={{ mb: 4, maxWidth: 900 }}>
            {stats.map(([value, label]) => (
              <Grid key={value} size={{ xs: 12, sm: 4 }}>
                <Box
                  sx={{
                    border: 1,
                    borderColor: alpha("#fff", 0.28),
                    borderRadius: 3,
                    p: 3,
                    height: "100%",
                    bgcolor: alpha("#000", 0.08),
                  }}
                >
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    {value}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.88, mt: 1, lineHeight: 1.6 }}>
                    {label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ flexWrap: "wrap" }}>
            <Button
              variant="contained"
              color="secondary"
              size="large"
              onClick={() => onAssistant?.(prompt)}
              sx={{ fontWeight: 700 }}
            >
              Check a system now
            </Button>
            <Button
              variant="outlined"
              size="large"
              href="/library/"
              sx={{ color: "common.white", borderColor: alpha("#fff", 0.6) }}
            >
              Browse the library
            </Button>
            <Button
              size="large"
              href="https://blog.readyforquantum.com/posts/thepqcgapbrowsersarereadyoriginsarenot/"
              sx={{ color: "common.white" }}
            >
              Read the NSA brief
            </Button>
          </Stack>
        </Box>
      </Paper>

      <Grid container spacing={3} sx={{ mb: 5 }}>
        {steps.map(([Icon, title, text]) => (
          <Grid key={title} size={{ xs: 12, md: 4 }}>
            <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, height: "100%" }}>
              <Icon color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700, mt: 2, mb: 1 }}>
                {title}
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {text}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {homepageGuides.map((guide) => (
          <Grid key={guide.slug} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Paper
              variant="outlined"
              sx={{
                p: 4,
                borderRadius: 3,
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Typography variant="overline" color="secondary">
                {guide.system}
              </Typography>
              <Typography sx={{ fontWeight: 600, lineHeight: 1.6, mt: 1, flex: 1 }}>
                {guide.fix}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
                Check: {guide.check}
              </Typography>
              <Button
                href={libraryPath(guide.slug)}
                sx={{ mt: 2, alignSelf: "flex-start", px: 0 }}
              >
                Read the guide
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 4, maxWidth: "78ch" }}>
        TLS checks cover the tested connection from the selected agent. They do not
        cover data at rest, code signing or QKD.
      </Typography>
    </Box>
  );
}
