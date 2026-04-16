// src/components/loads/LoadDocBadge.jsx
/**
 * Compact document status indicator for the loads table.
 * Shows BOL / POD / Signature presence at a glance.
 */
export default function LoadDocBadge({ load }) {
  const hasBOL = load.has_bol;
  const hasPOD = load.has_pod;
  const hasDriverSig = load.has_driver_signature;
  const hasReceiverSig = load.has_receiver_signature;

  if (hasBOL && hasPOD && hasDriverSig && hasReceiverSig) {
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">✓ Complete</span>;
  }

  const chips = [];
  chips.push({ label: "BOL", ok: hasBOL });
  chips.push({ label: "POD", ok: hasPOD });
  chips.push({ label: "SIG", ok: hasDriverSig && hasReceiverSig });

  const allMissing = chips.every(c => !c.ok);
  if (allMissing) {
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-600">✗ Missing</span>;
  }

  return (
    <div className="flex items-center gap-1">
      {chips.map(({ label, ok }) => (
        <span
          key={label}
          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
            ok ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-500"
          }`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}