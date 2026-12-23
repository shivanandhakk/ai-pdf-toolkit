import { CircleAlert, CircleCheck } from "lucide-react";

// Small coloured box for error / success messages
export default function FormMessage({ type = "error", children }) {
  if (!children) return null;
  const isError = type === "error";
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${
        isError
          ? "bg-destructive/10 text-destructive"
          : "bg-success/12 text-[oklch(0.42_0.12_155)] dark:text-success"
      }`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
