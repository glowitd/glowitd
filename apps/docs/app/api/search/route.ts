import { search } from "@/lib/search"

/**
 * Search across the docs, blog and changelog. Same contract as Fumadocs'
 * built-in endpoint (`?query=`, `?tag=`, `?limit=`), so the default search
 * dialog talks to it unchanged. Ranking lives in `lib/search.ts`.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const query = params.get("query")
  if (!query) return Response.json([])

  const limit = Number(params.get("limit"))
  return Response.json(
    await search(query, {
      tag: params.get("tag")?.split(",").filter(Boolean),
      limit: Number.isInteger(limit) && limit > 0 ? limit : undefined,
    }),
  )
}
