import { QR_COPY, type QrView } from "../src/qr-view";
import { Card, CardHeading } from "./ui";

// The approvals page's URL as a QR code, shared by the approvals board and the start page. No
// hooks or browser code, so server and client components can both render it.

/** The approvals URL as a QR code, from 768px up. Dark on white in both themes, so it scans. */
export function OpenOnPhone({ qr }: { qr: QrView }) {
  return (
    <div className="hidden md:block">
      <Card as="section" aria-labelledby="open-on-phone-heading">
        <CardHeading
          id="open-on-phone-heading"
          title={QR_COPY.heading}
          description={QR_COPY.line}
        />
        <svg
          role="img"
          aria-label={qr.label}
          viewBox={`0 0 ${qr.size} ${qr.size}`}
          shapeRendering="crispEdges"
          className="size-44 self-center rounded-tile bg-qr-paper text-qr-ink"
        >
          <title>{qr.label}</title>
          {qr.rects.map((rect) => (
            <rect
              key={`${rect.x}-${rect.y}`}
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={1}
              className="fill-current"
            />
          ))}
        </svg>
      </Card>
    </div>
  );
}
