import type { bmwXDriveFitmentWarnings } from "../lib/bmwFitmentWarnings";

export default function BmwFitmentWarning({
  warning,
  className = "",
}: {
  warning: NonNullable<ReturnType<typeof bmwXDriveFitmentWarnings>>;
  className?: string;
}) {
  return (
    <div role="status" className={`rounded-xl border border-amber-400/30 bg-amber-400/[0.07] p-4 text-sm leading-6 text-amber-100 ${className}`}>
      <p className="font-bold">{warning.label}</p>
      {warning.mountIssues.map((message) => <p key={message}>{message}</p>)}
      {warning.apexSource && (
        <p>
          <a className="underline" href={warning.apexSource}>APEX flags 285/30R20 front and 305/30R20 rear as incompatible with xDrive</a>{" "}
          in its comparable 20-inch setup. Do not use this pair as an xDrive buying recommendation.
        </p>
      )}
    </div>
  );
}
