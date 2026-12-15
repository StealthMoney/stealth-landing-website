import { backendFetch } from "@/lib/backend-fetch";

export const dynamic = "force-dynamic";

const isAllowed = (method: string, path: string) => {
  if (method === "GET" && /^ordered-wallet-types(?:\/\d+)?$/.test(path))
    return true;
  return (
    method === "POST" &&
    ["ordered-wallets", "waitlists", "consultation/book"].includes(path)
  );
};

const proxy = async (
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) => {
  const path = (await context.params).path.join("/");
  if (!isAllowed(request.method, path)) {
    return Response.json({ message: "Not found" }, { status: 404 });
  }

  const headers = new Headers();
  for (const name of ["content-type", "accept", "x-recaptcha-token"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const query = new URL(request.url).search;
  const body =
    request.method === "GET" ? undefined : await request.arrayBuffer();
  const backendResponse = await backendFetch(
    `${path}${query}`,
    { method: request.method, headers, body, cache: "no-store" },
    request.headers,
  );

  const responseHeaders = new Headers({ "cache-control": "no-store" });
  for (const name of [
    "content-type",
    "retry-after",
    "x-ratelimit-limit",
    "x-ratelimit-remaining",
  ]) {
    const value = backendResponse.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new Response(await backendResponse.arrayBuffer(), {
    status: backendResponse.status,
    headers: responseHeaders,
  });
};

export const GET = proxy;
export const POST = proxy;
