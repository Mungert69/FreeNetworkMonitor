// Main-domain quantum-secure library. Content lives in Markdown; this is the
// single source for navigation, prerender, sitemap and Apache aliases.
import { additionalGuides } from "./additionalGuides.mjs";
export const libraryGroups = [
  {
    id: "foundations",
    title: "Foundations",
    description: "The TLS and OpenSSL layer every service inherits.",
  },
  {
    id: "web-edge",
    title: "Web edge",
    description: "Web servers, CDNs and the origin hop.",
  },
  {
    id: "os-runtime",
    title: "OS and runtime",
    description: "Operating systems, libraries and language runtimes.",
  },
  {
    id: "data",
    title: "Data",
    description: "Databases, search and object storage.",
  },
  {
    id: "mail-identity",
    title: "Mail and identity",
    description: "Mail servers, directory services and SSH.",
  },
  {
    id: "network",
    title: "Network and VPN",
    description: "Tunnels, DNS and message brokers.",
  },
  {
    id: "automation",
    title: "Orchestration and CI",
    description: "Kubernetes, containers and build systems.",
  },
  {
    id: "endpoints",
    title: "Endpoints and IoT",
    description: "Clients, certificate stores and firmware.",
  },
];

const coreGuides = [
  {
    slug: "openssl",
    group: "foundations",
    title: "Quantum-secure OpenSSL: hybrid TLS that actually negotiates",
    summary:
      "Enable hybrid ML-KEM key exchange on OpenSSL 3.5+, prove the negotiated group, and separate the session from the certificate.",
    platforms: ["Linux", "Windows"],
    tags: "openssl 3.5 ml-kem x25519mlkem768 hybrid tls 1.3 group kem provider",
    lastVerified: "2026-12-04",
    related: ["nginx", "apache", "linux-openssl"],
    questions: [
      "How do I know my service supports hybrid ML-KEM?",
      "Does a hybrid key exchange make the certificate post-quantum?",
      "What happens if the client does not support X25519MLKEM768?",
    ],
    answers: [
      "Check the library the service actually links, not only the shell binary. Use ldd, the process maps or the container's OpenSSL, then run openssl s_client with -groups X25519MLKEM768. If the handshake names that group, the tested client and server negotiated it.",
      "No. The key exchange protects the session secret; the certificate signature proves identity. A service can negotiate a hybrid key exchange while presenting a classical RSA or ECDSA certificate. Test the certificate property separately with quantumcert or OpenSSL.",
      "The connection can fall back to a classical group such as X25519 or P-256 if the server still offers it. That is why you keep a fallback during migration. If the client and server share no group, the handshake fails; check both ends before changing production.",
    ],
  },
  {
    slug: "nginx",
    group: "web-edge",
    title: "Quantum-secure nginx: prove the origin negotiates hybrid TLS",
    summary:
      "Configure nginx against OpenSSL 3.5+, prefer X25519MLKEM768, and test the origin rather than only the CDN.",
    platforms: ["Linux", "Docker"],
    tags: "nginx ssl_conf_command ssl_ecdh_curve x25519mlkem768 origin tls 1.3",
    lastVerified: "2026-12-04",
    related: ["openssl", "apache", "cloudflare"],
    questions: [
      "Why does the CDN show post-quantum but my origin does not?",
      "Which nginx directive sets the hybrid group?",
      "How do I verify the origin?",
    ],
    answers: [
      "The browser-to-CDN hop and the CDN-to-origin hop are separate TLS connections. A CDN can negotiate hybrid ML-KEM with the browser and still open a classical connection to your origin. Test the public hostname and the origin separately, from agents that can reach each one.",
      "Use ssl_ecdh_curve with X25519MLKEM768 first, or ssl_conf_command Groups on builds that expose OpenSSL's configuration command. Keep a classical fallback such as X25519 or prime256v1. The nginx binary must link OpenSSL 3.5 or later.",
      "Run openssl s_client from a 3.5+ client against the origin hostname and look for the negotiated TLS 1.3 group. For recurring evidence, add the host on quantum and quantumcert from an agent that can reach the origin, and record the agent and date.",
    ],
  },
  {
    slug: "apache",
    group: "web-edge",
    title: "Quantum-secure Apache httpd: SSLOpenSSLConfCmd Groups",
    summary:
      "Set the hybrid group list on Apache, keep a classical fallback, and verify the negotiated group from a chosen agent.",
    platforms: ["Linux", "Windows"],
    tags: "apache httpd sslopensslconfcmd groups x25519mlkem768 tls 1.3",
    lastVerified: "2026-12-04",
    related: ["openssl", "nginx", "windows-iis"],
    questions: [
      "Which Apache directive sets the hybrid group?",
      "Does Apache need OpenSSL 3.5?",
      "How do I test Apache behind a load balancer?",
    ],
    answers: [
      "Use SSLOpenSSLConfCmd Groups with X25519MLKEM768 first, then X25519 and prime256v1. Place it in the virtual host or server configuration that terminates TLS. Validate with apachectl configtest and reload the service.",
      "Yes for the built-in ML-KEM hybrid groups. mod_ssl passes the group list to the linked OpenSSL library; an older library will not add the capability. Check the linked libssl with ldd, not only the shell openssl version.",
      "Test the public hostname and the origin separately. If a load balancer or CDN terminates TLS, the public check measures the edge, not Apache. Use an agent that can reach the origin and compare the two results.",
    ],
  },
  {
    slug: "windows-iis",
    group: "web-edge",
    title: "Quantum-secure Windows and IIS: Schannel hybrid TLS",
    summary:
      "Enable the TLS 1.3 hybrid groups on Windows 11 and Server 2025, bind the certificate correctly, and verify IIS.",
    platforms: ["Windows"],
    tags: "windows server 2025 windows 11 schannel iis mlkem tls 1.3 certificate",
    lastVerified: "2026-12-04",
    related: ["apache", "nginx", "openssl"],
    questions: [
      "Which Windows versions support hybrid TLS?",
      "Are the hybrid groups enabled by default?",
      "Does IIS have per-site group settings?",
    ],
    answers: [
      "Windows 11 24H2 or later and Windows Server 2025 with the July 2026 or later servicing update can use hybrid ML-KEM key exchange in Schannel TLS 1.3. Older Windows builds do not have the same support; check the OS build before changing policy.",
      "They are not all enabled by default. Use Get-TlsEccCurve to see the available groups, then enable the supported hybrid group with Enable-TlsEccCurve or the ECC Curve Order policy. Record the previous state so you can roll back.",
      "No. IIS inherits Schannel's machine-wide protocol and group configuration. IIS binds the certificate to the site, but the key-exchange groups are a Schannel policy. Test the site after changing either the policy or the binding.",
    ],
  },
  {
    slug: "linux-openssl",
    group: "os-runtime",
    title: "Find the OpenSSL your services actually use",
    summary:
      "Inventory the OpenSSL version, providers and linked services before changing a TLS setting that may not apply.",
    platforms: ["Linux"],
    tags: "linux openssl version ldd nginx apache provider crypto policy inventory",
    lastVerified: "2026-12-04",
    related: ["openssl", "nginx", "apache"],
    questions: [
      "How do I find the OpenSSL a service uses?",
      "Does the system openssl version prove the service supports PQ?",
      "How do I verify the result?",
    ],
    answers: [
      "Use ldd on the service binary, inspect /proc/<pid>/maps for the running process, and check the container's own library when the service runs in Docker. The shell openssl binary can be a different version from the one the daemon loads.",
      "No. A 3.5 shell binary does not mean nginx, Apache or Postfix links the same library. A container can bundle an older copy, and a crypto policy can remove groups. Check the linked library and the effective configuration.",
      "Run openssl s_client against the service from a 3.5+ client and look for the negotiated group. For production evidence, add the host on quantum and quantumcert from an agent that can reach it, and record the versions and paths alongside the result.",
    ],
  },
  {
    slug: "cloudflare",
    group: "web-edge",
    title: "Quantum-secure Cloudflare: test both hops",
    summary:
      "Cloudflare may protect the browser-to-edge hop while the origin stays classical. Measure both and fix the hop you own.",
    platforms: ["Website"],
    tags: "cloudflare edge origin post-quantum mlkem tls 1.3 cdn",
    lastVerified: "2026-12-04",
    related: ["nginx", "apache", "openssl"],
    questions: [
      "Does Cloudflare make my origin post-quantum?",
      "How do I test both hops?",
      "Where can I see the origin key-exchange group?",
    ],
    answers: [
      "No. Cloudflare can negotiate hybrid ML-KEM with the browser while the connection from Cloudflare to your origin uses a classical group. The edge and the origin are separate TLS connections; enabling an edge setting does not upgrade the origin library or configuration.",
      "Test the public hostname from an external agent and the origin hostname or IP from an agent inside the origin network. Use quantum for the session, quantumcert for the certificate and https for trust and expiry. Record which agent measured which hop.",
      "Cloudflare exposes origin key-exchange telemetry for some plans and configurations. Use it as a lead, then confirm with your own check from a known agent. A dashboard label is vendor telemetry, not evidence for your specific origin path.",
    ],
  },
  {
    slug: "caddy",
    group: "web-edge",
    title: "Quantum-secure Caddy: keep the default hybrid group",
    summary:
      "Caddy 2.10+ negotiates X25519MLKEM768 by default through Go 1.24+, but a custom curves list can silently disable it.",
    platforms: ["Linux", "Docker", "macOS"],
    tags: "caddy caddyfile curves x25519mlkem768 go 1.24 post-quantum tls",
    lastVerified: "2026-12-04",
    related: ["nginx", "apache", "traefik"],
    questions: [
      "Does Caddy support hybrid ML-KEM by default?",
      "How do I keep it enabled with custom curves?",
      "How do I verify Caddy?",
    ],
    answers: [
      "Caddy 2.10.0 and later, built with Go 1.24 or later, use X25519MLKEM768 by default through Go's TLS library. Recent builds need no extra configuration. Older Caddy builds or older Go toolchains may not offer the group.",
      "If your Caddyfile sets curves explicitly, include x25519mlkem768 in the list, preferably first. Setting curves overrides the defaults and can otherwise remove the hybrid group. Keep a classical fallback such as x25519 or secp256r1.",
      "Run openssl s_client with -groups X25519MLKEM768 against the site and look for the negotiated TLS 1.3 group. For recurring evidence, add the host on quantum and quantumcert from an agent that can reach it.",
    ],
  },
  {
    slug: "haproxy",
    group: "web-edge",
    title: "Quantum-secure HAProxy: frontend and backend groups",
    summary:
      "Set hybrid curves on the bind side with OpenSSL 3.5+, then test the frontend and the backend separately.",
    platforms: ["Linux"],
    tags: "haproxy ssl-default-bind-curves ssl-default-server-curves x25519mlkem768",
    lastVerified: "2026-12-04",
    related: ["nginx", "apache", "envoy"],
    questions: [
      "Which HAProxy directive sets frontend groups?",
      "Does HAProxy need OpenSSL 3.5?",
      "How do I test frontend and backend separately?",
    ],
    answers: [
      "Use ssl-default-bind-curves in the global section for frontend listeners, with X25519MLKEM768 first. For backend TLS, use ssl-default-server-curves. Per-bind and per-server curves can override the defaults, so check the effective configuration.",
      "Yes for the native ML-KEM hybrid groups. HAProxy passes the curve list to its linked OpenSSL library. A package built against an older OpenSSL will not add the capability even if the host has a newer shell binary.",
      "Test the public frontend and the backend/origin as separate targets. A frontend can negotiate hybrid ML-KEM while the backend connection stays classical. Use an agent that can reach each side and record both results.",
    ],
  },
  {
    slug: "envoy",
    group: "web-edge",
    title: "Quantum-secure Envoy: downstream and upstream TLS",
    summary:
      "Envoy 1.40+ adds X25519MLKEM768 to the default ECDH curves, but downstream and upstream TLS are separate checks.",
    platforms: ["Linux", "Kubernetes"],
    tags: "envoy ecdh_curves x25519mlkem768 downstream upstream boring ssl 1.40",
    lastVerified: "2026-12-04",
    related: ["nginx", "haproxy", "traefik"],
    questions: [
      "Does Envoy support X25519MLKEM768?",
      "How do I set ecdh_curves?",
      "What about the upstream connection?",
    ],
    answers: [
      "Envoy 1.40.0 and later add X25519MLKEM768 to the default ECDH curves for downstream and upstream TLS, including FIPS builds. Older Envoy versions or a custom curve list may not offer it. Check the version and the effective TLS parameters.",
      "In the TLS context, set tls_params.ecdh_curves with X25519MLKEM768 first and a classical fallback such as X25519. The exact field path depends on whether you use the downstream or upstream TLS context.",
      "Upstream TLS is a separate context. A downstream listener can negotiate hybrid ML-KEM while the upstream connection to the application uses a classical group. Test the listener and the upstream target separately.",
    ],
  },
  {
    slug: "traefik",
    group: "web-edge",
    title: "Quantum-secure Traefik: curvePreferences and the default trap",
    summary:
      "Traefik 3.8.1+ accepts X25519MLKEM768 in curvePreferences, but a custom list that omits it can disable the hybrid group.",
    platforms: ["Linux", "Kubernetes", "Docker"],
    tags: "traefik curvepreferences x25519mlkem768 tls options post-quantum",
    lastVerified: "2026-12-04",
    related: ["caddy", "nginx", "envoy"],
    questions: [
      "Does Traefik support hybrid groups?",
      "What happens if I set curvePreferences?",
      "How do I verify Traefik?",
    ],
    answers: [
      "Traefik 3.8.1 and later accept X25519MLKEM768 and SecP256r1MLKEM768 in the TLS options curvePreferences field. Current builds also inherit Go's post-quantum defaults when the field is left alone. Check the Traefik version before changing TLS options.",
      "An explicit curvePreferences list overrides the defaults. If the list omits X25519MLKEM768, you can silently turn off the hybrid group. Include it first, then a classical fallback such as X25519 or secp256r1.",
      "Run openssl s_client with -groups X25519MLKEM768 against the Traefik entry point and look for the negotiated group. For recurring evidence, add the host on quantum and quantumcert from an agent that can reach the entry point.",
    ],
  },
  {
    slug: "provider-test",
    group: "network",
    title: "How to test whether your network provider is quantum safe",
    summary:
      "A provider's marketing page is not evidence. Test the hops you can reach, separate key exchange from certificates, and record what you cannot test.",
    platforms: ["Website", "All agents"],
    tags: "provider quantum safe test isp network hop tls key exchange certificate evidence",
    lastVerified: "2026-12-13",
    related: ["tls-pqc-layers", "evidence", "openssl"],
    questions: [
      "Can I test my provider's whole network from outside?",
      "Does a hybrid public TLS result prove the provider is quantum safe?",
      "How do I test mail, DNS or a VPN?",
    ],
    answers: [
      "No. You can test the hops you can reach, such as a public website, mail submission or VPN endpoint. You cannot see the provider's internal backbone, private peering or data-at-rest controls. Ask the provider for evidence for the parts you cannot test, and state the boundary in your report.",
      "No. It proves that one service on one hop negotiated a hybrid group with your client at that time. It does not prove the provider's internal links, other services or certificates are post-quantum. Test key exchange and certificate properties separately, and repeat from more than one location where it matters.",
      "Use the protocol's own check. For SMTP with STARTTLS, use openssl s_client -starttls smtp. For DNS, test the resolver answer and, where supported, DNS-over-TLS. WireGuard and IPsec are not TLS; use their own tools and do not treat a TLS result as evidence for them.",
    ],
  },
  {
    slug: "segmentation",
    group: "network",
    title: "Quantum firewall and network segmentation: what to check",
    summary:
      "Segmentation limits where a compromised key or host can reach. Test the TLS terminator, the internal hop and the management path separately.",
    platforms: ["All agents"],
    tags: "quantum firewall segmentation network internal hop tls management vlan zero trust",
    lastVerified: "2026-12-13",
    related: ["tls-pqc-layers", "wireguard", "ipsec"],
    questions: [
      "Does a post-quantum edge prove the internal network is segmented?",
      "What should I test first?",
      "Can the assistant audit my firewall rules?",
    ],
    answers: [
      "No. The edge and the internal hop are separate connections and separate policy decisions. A hybrid TLS result at the edge says nothing about which internal hosts can reach each other, which management path is exposed, or whether a compromised host can move laterally. Test each segment from an agent inside it.",
      "Start with the TLS terminator, then the internal service hop, then the management plane and the default route or egress path. Use an agent in each segment. Record the target, source network, port and result; a check from the wrong segment answers a different question.",
      "No. It can run checks from agents and authorised Nmap scans, which show reachability and exposed services. It does not read firewall rule sets or prove policy intent. Use the firewall's own audit and configuration tools for rule-level assurance.",
    ],
  },
];

export const libraryGuides = [...coreGuides, ...additionalGuides];

export const libraryPath = (slug) => `/library/quantum-secure/${slug}/`;

export function findLibraryGuide(slug) {
  return libraryGuides.find((guide) => guide.slug === slug);
}

export function filterLibraryGuides(query, group = "all") {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return libraryGuides.filter(
    (guide) =>
      (group === "all" || guide.group === group) &&
      terms.every((term) =>
        `${guide.title} ${guide.summary} ${guide.tags} ${guide.platforms.join(" ")}`
          .toLowerCase()
          .includes(term),
      ),
  );
}

export function libraryGroup(groupId) {
  return libraryGroups.find((group) => group.id === groupId);
}
