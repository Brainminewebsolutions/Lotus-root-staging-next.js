"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteApplication, deleteJob } from "../../_actions/careers";
import styles from "../../admin.module.css";
import { useLoadingToast } from "../LoadingToast";

export default function DeleteButton({ kind, id, name, redirectTo }: { kind: "job" | "application"; id: string; name: string; redirectTo?: string }) {
  const [pending, startTransition] = useTransition();
  useLoadingToast(pending, "Deleting…");
  const router = useRouter();

  return (
    <button
      type="button"
      className={redirectTo ? styles.buttonDanger : `${styles.buttonLink} ${styles.buttonLinkDanger}`}
      disabled={pending}
      onClick={() => {
        const what = kind === "job" ? `the job "${name}"` : `the application from "${name}" and their resume`;
        if (!window.confirm(`Delete ${what} permanently? This cannot be undone.`)) return;
        startTransition(async () => {
          const result = await (kind === "job" ? deleteJob(id) : deleteApplication(id));
          if (!result.ok) return window.alert(result.error ?? "Delete failed.");
          if (redirectTo) router.push(redirectTo);
          else router.refresh();
        });
      }}
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
