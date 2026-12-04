import { getCurrentStaff } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { isUuid } from "../../../../_actions/validation";

// Resume download for signed-in admins only. Lives under /admin because the session cookie is scoped there.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const staff = await getCurrentStaff();
  if (staff?.role !== "admin") return new Response("Not allowed", { status: 403 });
  const { id } = await params;
  if (!isUuid(id)) return new Response("Not found", { status: 404 });

  const row = await queryOne<{ resume_name: string; resume_mime: string; resume_data: Buffer }>(
    "SELECT resume_name, resume_mime, resume_data FROM job_applications WHERE id = ?",
    [id],
  );
  if (!row) return new Response("Not found", { status: 404 });

  const ascii = row.resume_name.replace(/[^\w. -]/g, "_");
  return new Response(new Uint8Array(row.resume_data), {
    headers: {
      "Content-Type": row.resume_mime,
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(row.resume_name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
