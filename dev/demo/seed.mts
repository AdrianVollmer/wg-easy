// Seeds a running wg-easy dev server with the peers from the UI mockups.
// Usage: tsx dev/demo/seed.mts <base-url> <username> <password>
//
// Firewall entries may reference other peers as `@Name`, which resolves to
// that peer's IPv4 address, so the data does not depend on IP allocation order.

type DemoPeer = { name: string; firewall: string[]; enabled?: boolean };
type Client = { id: number; name: string; ipv4Address: string } & Record<
  string,
  unknown
>;

const PEERS: DemoPeer[] = [
  { name: "Laptop", firewall: ["10.8.0.0/24", "0.0.0.0/0"] },
  {
    name: "Phone",
    firewall: ["@NAS", "@HomeAssist:8123/tcp", "0.0.0.0/0"],
  },
  { name: "NAS", firewall: ["@Backup-VPS:443/tcp"] },
  { name: "HomeAssist", firewall: ["@NAS:445/tcp", "@NAS:2049"] },
  { name: "Backup-VPS", firewall: ["@NAS:22/tcp", "@NAS:873/tcp"] },
  { name: "Work-Laptop", firewall: ["0.0.0.0/0"] },
  {
    name: "Guest-Tab",
    firewall: ["0.0.0.0/0", "@HomeAssist:8123/tcp"],
    enabled: false,
  },
  { name: "RasPi", firewall: ["@NAS:2049", "@HomeAssist:1883/tcp"] },
];

const [baseUrl, username, password] = process.argv.slice(2);
if (!baseUrl || !username || !password) {
  console.error("usage: seed.mts <base-url> <username> <password>");
  process.exit(2);
}

let cookie = "";

async function api<T>(method: string, path: string, body?: unknown) {
  const res = await fetch(new URL(path, baseUrl), {
    method,
    headers: { "content-type": "application/json", cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  }
  const setCookie = res.headers.getSetCookie();
  if (setCookie.length > 0) {
    cookie = setCookie.map((c) => c.split(";")[0]).join("; ");
  }
  return (await res.json()) as T;
}

// The dev server answers requests before its database is initialised, so
// retry the login itself until it succeeds.
async function login(timeoutMs = 180_000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    try {
      await api("POST", "/api/auth/password", {
        username,
        password,
        remember: false,
      });
      return;
    } catch (err) {
      if (Date.now() > deadline) throw err;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

function resolveEntry(entry: string, ips: Map<string, string>) {
  const match = entry.match(/^@([^:/]+)(.*)$/);
  if (!match) return entry;
  const ip = ips.get(match[1]!);
  if (!ip) throw new Error(`unknown peer reference ${entry}`);
  return ip + match[2];
}

async function main() {
  await login();

  const existing = await api<Client[]>("GET", "/api/client");
  if (existing.length > 0) {
    console.info(`demo: ${existing.length} clients already present, skipping`);
    return;
  }

  const iface = await api<Record<string, unknown>>(
    "GET",
    "/api/admin/interface",
  );
  await api("POST", "/api/admin/interface", {
    ...iface,
    firewallEnabled: true,
  });
  console.info("demo: enabled per-client firewall");

  const ips = new Map<string, string>();
  const ids = new Map<string, number>();
  for (const peer of PEERS) {
    const { clientId } = await api<{ clientId: number }>(
      "POST",
      "/api/client",
      { name: peer.name, expiresAt: null },
    );
    const client = await api<Client>("GET", `/api/client/${clientId}`);
    ips.set(peer.name, client.ipv4Address);
    ids.set(peer.name, clientId);
  }

  for (const peer of PEERS) {
    const id = ids.get(peer.name)!;
    const client = await api<Client>("GET", `/api/client/${id}`);
    await api("POST", `/api/client/${id}`, {
      ...client,
      enabled: peer.enabled ?? true,
      firewallIps: peer.firewall.map((e) => resolveEntry(e, ips)),
    });
    console.info(`demo: seeded ${peer.name} (${ips.get(peer.name)})`);
  }
}

await main();
