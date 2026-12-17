import mongoose from "mongoose";

async function queryDoh(name, type) {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`DNS-over-HTTPS query failed with status ${res.status}`);
  }
  const data = await res.json();
  return data.Answer || [];
}

async function resolveSrvUriViaDoh(srvUri) {
  const parsed = new URL(srvUri);
  if (parsed.protocol !== "mongodb+srv:") {
    return srvUri;
  }

  const host = parsed.hostname;
  const [srvAnswers, txtAnswers] = await Promise.all([
    queryDoh(`_mongodb._tcp.${host}`, "SRV"),
    queryDoh(host, "TXT"),
  ]);

  const hosts = srvAnswers
    .map((ans) => {
      const parts = String(ans.data || "").trim().split(/\s+/);
      if (parts.length < 4) return null;
      const port = parts[2];
      const target = parts[3].replace(/\.$/, "");
      return `${target}:${port}`;
    })
    .filter(Boolean);

  if (hosts.length === 0) {
    throw new Error("Could not resolve MongoDB SRV hosts via DNS-over-HTTPS.");
  }

  const params = new URLSearchParams();
  for (const ans of txtAnswers) {
    const raw = String(ans.data || "").replace(/^"|"$/g, "");
    for (const [k, v] of new URLSearchParams(raw).entries()) {
      params.set(k, v);
    }
  }
  // mongodb+srv implies TLS unless explicitly disabled
  if (!params.has("tls") && !params.has("ssl")) {
    params.set("tls", "true");
  }
  for (const [k, v] of parsed.searchParams.entries()) {
    params.set(k, v);
  }

  const auth = parsed.username
    ? `${parsed.username}${parsed.password ? `:${parsed.password}` : ""}@`
    : "";
  const dbPath = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "/";
  const query = params.toString();

  return `mongodb://${auth}${hosts.join(",")}${dbPath}${query ? `?${query}` : ""}`;
}

export async function connectToMongoDB(uri) {
  try {
    await mongoose.connect(uri);
  } catch (err) {
    const isSrvDnsError =
      uri.startsWith("mongodb+srv://") &&
      /querySrv|ESERVFAIL|ECONNREFUSED|ETIMEOUT/i.test(err?.message || "");

    if (!isSrvDnsError) {
      throw err;
    }

    console.warn(
      "Standard SRV DNS lookup failed locally; resolving Atlas SRV records via DNS-over-HTTPS..."
    );
    const resolvedUri = await resolveSrvUriViaDoh(uri);
    await mongoose.connect(resolvedUri);
  }
}
