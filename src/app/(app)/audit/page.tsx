import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AuditPage() {
  const session = await getSession();
  if (session?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const logs = await prisma.auditLog.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title text-gradient">سجل التدقيق (Audit Logging)</h2>
      </div>

      <div className="glass-panel table-container stagger-1">
        <table className="data-table">
          <thead>
            <tr>
              <th>المستخدم</th>
              <th>الإجراء</th>
              <th>الكيان</th>
              <th>التفاصيل</th>
              <th>الوقت</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                  لا توجد حركات مسجلة.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="font-bold">{log.user.name}</td>
                  <td>
                    <span className={`badge ${log.action === "CREATE" ? "badge-emerald" : log.action === "DELETE" ? "badge-danger" : "badge-brand"}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="font-num">{log.entity} <span className="text-muted text-sm">({log.entityId})</span></td>
                  <td className="font-num text-sm" style={{ maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {log.details || "-"}
                  </td>
                  <td className="font-num">{log.createdAt.toLocaleString("ar-EG")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
