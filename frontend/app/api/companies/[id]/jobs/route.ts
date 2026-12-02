import { companyById } from "@/lib/data/companyData";
import { openingsFor } from "@/lib/server/jobs";

// Workday boards answer slowly; allow the function more than the default few seconds
export const maxDuration = 30;

/** Live openings for one company, read from its public job board and cached 15 minutes on the server. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const company = companyById(id);
  if (!company?.jobs) return Response.json({ error: "No public job board for this company" }, { status: 404 });
  try {
    const result = await openingsFor(company.id, company.jobs);
    return Response.json(result, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
  } catch {
    return Response.json({ error: "The job board did not respond" }, { status: 502 });
  }
}
