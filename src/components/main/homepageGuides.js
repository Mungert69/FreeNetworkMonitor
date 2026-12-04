export const homepageGuides = [
  {
    slug: "openssl",
    system: "OpenSSL",
    fix: "Enable hybrid ML-KEM groups on OpenSSL 3.5+ and verify the negotiated group.",
    check: "quantum + quantumcert + OpenSSL",
  },
  {
    slug: "nginx",
    system: "nginx",
    fix: "Prefer X25519MLKEM768 on the origin and keep a classical fallback.",
    check: "quantum + quantumcert + OpenSSL",
  },
  {
    slug: "apache",
    system: "Apache httpd",
    fix: "Set the hybrid group list with SSLOpenSSLConfCmd Groups.",
    check: "quantum + quantumcert + OpenSSL",
  },
  {
    slug: "windows-iis",
    system: "Windows / IIS",
    fix: "Enable the TLS 1.3 hybrid groups on Windows 11 or Server 2025.",
    check: "quantum + quantumcert",
  },
  {
    slug: "linux-openssl",
    system: "Linux OpenSSL",
    fix: "Find the library your service actually links before changing a setting.",
    check: "quantum + quantumcert + OpenSSL",
  },
  {
    slug: "cloudflare",
    system: "Cloudflare",
    fix: "Test the edge and the origin separately; fix the hop you own.",
    check: "quantum + quantumcert",
  },
];
