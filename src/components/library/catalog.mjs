import { libraryGuides } from "../../generated/content/library-guides.mjs";

export { libraryGuides };

// Main-domain quantum-secure library. Content lives in Markdown; this is the
// single source for navigation, prerender, sitemap and Apache aliases.
export const libraryGroups = [
  {
    id: "foundations",
    title: "Foundations",
    description: "The TLS and OpenSSL layer every service inherits.",
    intro:
      "Start here if you are unsure which property you are testing. TLS 1.3 key exchange, certificate signatures and protocol versions are separate migrations, and a result for one is not a result for the others. These guides cover hybrid ML-KEM groups, the OpenSSL build and group list, certificate chains, evidence and the CNSA 2.0 timeline. Use them to decide what to measure before you change a service. A P-384 certificate is not post-quantum, ML-KEM does not make the certificate post-quantum, and a TLS 1.2 connection has no ML-KEM key share. The practical path is to test the hop you control, record the negotiated group and the certificate separately, and keep a classical fallback while you roll out. If you only read one page, read the three-properties guide, then the group comparison and the OpenSSL check. Record the command, library version and target with every result, so a later change can be compared with a known baseline.",
  },
  {
    id: "web-edge",
    title: "Web edge",
    description: "Web servers, CDNs and the origin hop.",
    intro:
      "The public hostname is usually the first place a post-quantum change becomes visible, and the easiest place to be misled. A CDN can negotiate hybrid ML-KEM with a browser while the origin stays classical, so the edge result and the origin result answer different questions. These guides cover nginx, Apache, IIS, Traefik, Cloudflare and the origin hop, with the exact configuration, the command that proves it and the rollback path. Check the runtime TLS library before you edit a directive: nginx and Apache delegate ML-KEM to OpenSSL, and IIS inherits Schannel policy rather than exposing a per-site group list. Test the public hostname and the origin separately, then test the certificate property on its own. If a hybrid group fails, the no-key-share and no-hybrid checklists narrow it to the client list, the server list or the terminator. Keep the previous configuration and prove the rollback path before you need it.",
  },
  {
    id: "os-runtime",
    title: "OS and runtime",
    description: "Operating systems, libraries and language runtimes.",
    intro:
      "A service can only negotiate a group its runtime exposes. That sounds obvious until the host has one OpenSSL version, the container has another and the language runtime bundles a third. These guides cover Linux distributions, Windows, macOS, OpenSSL, Python, Node.js, Java, Go, .NET and the package and container paths that decide which library is actually loaded. Check the runtime library, not the version printed by the application or the host shell. Then check the group list and the protocol version. A language runtime that uses BoringSSL, Go's TLS stack or a vendored OpenSSL will not inherit the system OpenSSL configuration. Record the library path, the version and the test result together. The goal is a reproducible result for the service you run, not a claim about the operating system as a whole. If two runtimes disagree, the one that serves the connection is the one that matters. Test the exact binary path.",
  },
  {
    id: "data",
    title: "Data",
    description: "Databases, search and object storage.",
    intro:
      "Data services have two separate transport questions: the client-to-server connection and the internal replication or cluster path. A database that accepts hybrid TLS from an application can still replicate over a classical link, and an object store can terminate TLS at a gateway that is not the storage node. These guides cover PostgreSQL, MySQL, SQL Server, MongoDB, Redis, OpenSearch, Kafka and object storage. Test the listener the client reaches, then the replication or peer path if it is in scope. Do not assume a managed service exposes the same group list on every endpoint. Certificate trust, client authentication and data-at-rest encryption are separate properties. Keep the test to the connection you can reach, and record the endpoint, the port and the negotiated group so the result is repeatable. A managed service may expose a different group list on each endpoint, so test the one your client actually reaches. Record both endpoints.",
  },
  {
    id: "mail-identity",
    title: "Mail and identity",
    description: "Mail servers, directory services and SSH.",
    intro:
      "Mail is hop-by-hop. A hybrid submission listener does not prove the next relay, the mailbox store or the client connection is hybrid, and a P-384 certificate does not set the key-exchange group. These guides cover Postfix, Dovecot, Exchange, Active Directory, LDAP, Keycloak and OpenSSH. Test each listener separately: submission with STARTTLS, SMTP with STARTTLS, SMTPS and IMAPS are four different checks. Then test a real client, because a clean handshake does not prove authentication or delivery. For identity, test the LDAP or SSO endpoint the application uses, not only the public web login. For SSH, the key-exchange algorithm and the host-key signature are separate migrations. Keep the previous certificate and configuration until a full delivery or login cycle passes. For a migration, change one listener or canary first, then verify every port and a real client before widening. Test the public MX and the backend separately, and record both results.",
  },
  {
    id: "network",
    title: "Network and VPN",
    description: "Tunnels, DNS and message brokers.",
    intro:
      "Network equipment is where a post-quantum claim is easiest to overstate. A VPN endpoint can negotiate a hybrid TLS group on its management interface while the tunnel itself uses a different protocol, and a DNS resolver can protect DoH while leaving DoT or plain DNS unchanged. These guides cover IPsec, WireGuard, OpenVPN, DNS, service mesh, MQTT, Kafka and segmentation. Test the management plane, the tunnel establishment and the data path separately. For segmentation, test from the segment that matters: a result from the public internet does not prove an internal hop. Record the source network, the target, the port and the protocol with every result. If you cannot test a path, say so and ask the provider for evidence rather than filling the gap with an assumption. Keep the source network, target, port and protocol in the same record; a result without them is hard to reproduce. Record the protocol version too.",
  },
  {
    id: "automation",
    title: "Orchestration and CI",
    description: "Kubernetes, containers and build systems.",
    intro:
      "Automation changes the blast radius. A base image, an ingress controller or a CI runner can set the TLS behaviour for every workload that inherits it, and a rollout can replace a working library with an older one. These guides cover Kubernetes ingress, Docker, service mesh, GitHub Actions, GitLab CI and build and signing paths. Check the image that actually runs, not the Dockerfile you meant to build. Check the ingress or mesh terminator, not only the pod. For CI, separate the TLS connection to the runner from the signing key and the artifact trust chain. Keep the previous image tag and configuration for rollback, and test one canary workload before widening the change. A platform-wide default is convenient, but it is also a single place to get the group list wrong. Record the image digest and the terminator configuration with the result, not just the application version. Test a canary before widening.",
  },
  {
    id: "endpoints",
    title: "Endpoints and IoT",
    description: "Clients, certificate stores and firmware.",
    intro:
      "Endpoints are where compatibility and updateability decide the migration. A browser or mobile client may negotiate hybrid ML-KEM without any local configuration, while an embedded device may be unable to update its TLS library at all. These guides cover mobile clients, Windows certificate stores, macOS, IoT devices and firmware. Test a representative client, not only a server-side handshake. Check the certificate store and the trust chain, then check the key-exchange group separately. For constrained devices, record the library version, the supported groups and the update path. If the device cannot support the group, the honest result is a replacement or a compensating control, not a claim that the endpoint is quantum-safe. Keep the classical fallback until the client population has moved. For devices that cannot be updated, document the compensating control and the replacement date rather than claiming support. Record the client version and the library version with the result.",
  },
  {
    id: "security-operations",
    title: "Security operations",
    description: "Authorised diagnostics, evidence and session handling.",
    intro:
      "Operational security work depends on scope, evidence and cleanup. These guides cover authorised diagnostic workflows, persistent session handling and the boundaries between one-shot actions and state that survives between calls. Verify the target, agent and returned result before drawing a conclusion, and keep cleanup separate from detach.",
  },
];

export const collectionForGroup = (groupId) =>
  groupId === "security-operations" ? "security-operations" : "quantum-secure";

export const libraryGroupsForCollection = (collection) =>
  collection
    ? libraryGroups.filter((group) => collectionForGroup(group.id) === collection)
    : libraryGroups;

export const libraryCollectionPath = (collection) => `/library/${collection}/`;

export const libraryPath = (slug) => {
  const guide = libraryGuides.find((item) => item.slug === slug);
  const collection = collectionForGroup(guide?.group);
  return `/library/${collection}/${slug}/`;
};

export function findLibraryGuide(slug) {
  return libraryGuides.find((guide) => guide.slug === slug);
}

export function filterLibraryGuides(query, group = "all", collection = null) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const guides = collection
    ? libraryGuides.filter((guide) => collectionForGroup(guide.group) === collection)
    : libraryGuides;
  return guides.filter(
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
