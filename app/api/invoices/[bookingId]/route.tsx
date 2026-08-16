import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InvoiceDocument } from "@/components/pdf/invoiceDocument";
import type { InvoiceSnapshot } from "@/lib/invoice";

export async function GET(_request: Request, { params }: { params: Promise<{ bookingId: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "HALL_OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { bookingId } = await params;

  const invoice = await prisma.invoice.findFirst({
    where: { bookingId, booking: { ownerId: session.user.id } },
  });

  if (!invoice) {
    return NextResponse.json({ error: "No invoice has been generated for this booking yet." }, { status: 404 });
  }

  const snapshot = invoice.totalsSnapshot as unknown as InvoiceSnapshot;

  const buffer = await renderToBuffer(
    <InvoiceDocument
      invoiceNumber={invoice.invoiceNumber}
      issuedAt={invoice.issuedAt.toISOString()}
      snapshot={snapshot}
    />
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
    },
  });
}
