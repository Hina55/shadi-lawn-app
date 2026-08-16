import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { InvoiceSnapshot } from "@/lib/invoice";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#0b0b0b",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  businessName: {
    fontSize: 16,
    fontWeight: 700,
  },
  muted: {
    color: "#52514e",
    marginTop: 2,
  },
  invoiceMeta: {
    textAlign: "right",
  },
  invoiceLabel: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 4,
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#898781",
    marginBottom: 6,
  },
  twoCol: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  col: {
    width: "48%",
  },
  table: {
    marginTop: 6,
  },
  tableHeaderRow: {
    flexDirection: "row",
    borderBottom: "1pt solid #c3c2b7",
    paddingBottom: 4,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 3,
    borderBottom: "0.5pt solid #e1e0d9",
  },
  colLabel: { width: "46%" },
  colQty: { width: "12%", textAlign: "right" },
  colUnit: { width: "20%", textAlign: "right" },
  colAmount: { width: "22%", textAlign: "right" },
  tableHeaderText: {
    fontSize: 8,
    textTransform: "uppercase",
    color: "#898781",
  },
  totalsBlock: {
    marginTop: 12,
    alignSelf: "flex-end",
    width: "45%",
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  totalsLabel: {
    color: "#52514e",
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
    marginTop: 4,
    borderTop: "1pt solid #0b0b0b",
    fontWeight: 700,
  },
  remainingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
    fontWeight: 700,
  },
  footer: {
    marginTop: 32,
    fontSize: 8,
    color: "#898781",
    textAlign: "center",
  },
});

function formatMoney(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-US")}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

const CATEGORY_LABELS: Record<string, string> = {
  DECOR: "Decor",
  CATERING: "Catering",
  EXTRA_TABLES: "Extra Tables",
  EXTRA_CHAIRS: "Extra Chairs",
  SOUND: "Sound",
  OTHER: "Other",
};

const METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank Transfer",
  JAZZCASH: "JazzCash",
  EASYPAISA: "EasyPaisa",
  CHEQUE: "Cheque",
  OTHER: "Other",
};

export function InvoiceDocument({
  invoiceNumber,
  issuedAt,
  snapshot,
}: {
  invoiceNumber: string;
  issuedAt: string;
  snapshot: InvoiceSnapshot;
}) {
  return (
    <Document title={`Invoice ${invoiceNumber}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.businessName}>{snapshot.business.name}</Text>
            {snapshot.business.address && <Text style={styles.muted}>{snapshot.business.address}</Text>}
            {snapshot.business.city && <Text style={styles.muted}>{snapshot.business.city}</Text>}
            {snapshot.business.phone && <Text style={styles.muted}>{snapshot.business.phone}</Text>}
          </View>
          <View style={styles.invoiceMeta}>
            <Text style={styles.invoiceLabel}>INVOICE</Text>
            <Text>{invoiceNumber}</Text>
            <Text style={styles.muted}>Issued {formatDate(issuedAt)}</Text>
          </View>
        </View>

        <View style={[styles.section, styles.twoCol]}>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text>{snapshot.customer.name}</Text>
            <Text style={styles.muted}>{snapshot.customer.phone}</Text>
            {snapshot.customer.email && <Text style={styles.muted}>{snapshot.customer.email}</Text>}
            {snapshot.customer.address && <Text style={styles.muted}>{snapshot.customer.address}</Text>}
          </View>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>Event Details</Text>
            <Text>
              {snapshot.hall.name} &middot; {snapshot.event.type}
            </Text>
            <Text style={styles.muted}>
              {formatDate(snapshot.event.date)}, {formatTime(snapshot.event.startTime)} - {formatTime(snapshot.event.endTime)}
            </Text>
            <Text style={styles.muted}>
              {snapshot.event.guestCount} guests &middot; {snapshot.event.tableCount} tables
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Charges</Text>
          <View style={styles.table}>
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.colLabel, styles.tableHeaderText]}>Description</Text>
              <Text style={[styles.colQty, styles.tableHeaderText]}>Qty</Text>
              <Text style={[styles.colUnit, styles.tableHeaderText]}>Unit Price</Text>
              <Text style={[styles.colAmount, styles.tableHeaderText]}>Amount</Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.colLabel}>Hall Booking ({snapshot.hall.name})</Text>
              <Text style={styles.colQty}>1</Text>
              <Text style={styles.colUnit}>{formatMoney(snapshot.baseAmount)}</Text>
              <Text style={styles.colAmount}>{formatMoney(snapshot.baseAmount)}</Text>
            </View>
            {snapshot.extraCharges.map((charge, index) => (
              <View style={styles.tableRow} key={index}>
                <Text style={styles.colLabel}>
                  {charge.label} ({CATEGORY_LABELS[charge.category] ?? charge.category})
                </Text>
                <Text style={styles.colQty}>{charge.quantity}</Text>
                <Text style={styles.colUnit}>{formatMoney(charge.unitPrice)}</Text>
                <Text style={styles.colAmount}>{formatMoney(charge.amount)}</Text>
              </View>
            ))}
          </View>

          <View style={styles.totalsBlock}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Base Amount</Text>
              <Text>{formatMoney(snapshot.baseAmount)}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Extra Charges</Text>
              <Text>{formatMoney(snapshot.extrasTotal)}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text>Total</Text>
              <Text>{formatMoney(snapshot.totalAmount)}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Paid</Text>
              <Text>{formatMoney(snapshot.paidAmount)}</Text>
            </View>
            <View style={styles.remainingRow}>
              <Text>Balance Due</Text>
              <Text>{formatMoney(snapshot.remainingAmount)}</Text>
            </View>
          </View>
        </View>

        {snapshot.payments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment History</Text>
            <View style={styles.table}>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.colLabel, styles.tableHeaderText]}>Date</Text>
                <Text style={[styles.colQty, styles.tableHeaderText]}>Type</Text>
                <Text style={[styles.colUnit, styles.tableHeaderText]}>Method</Text>
                <Text style={[styles.colAmount, styles.tableHeaderText]}>Amount</Text>
              </View>
              {snapshot.payments.map((payment, index) => (
                <View style={styles.tableRow} key={index}>
                  <Text style={styles.colLabel}>{formatDate(payment.paidAt)}</Text>
                  <Text style={styles.colQty}>{payment.type.charAt(0) + payment.type.slice(1).toLowerCase()}</Text>
                  <Text style={styles.colUnit}>{METHOD_LABELS[payment.method] ?? payment.method}</Text>
                  <Text style={styles.colAmount}>{formatMoney(payment.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <Text style={styles.footer}>Thank you for booking with {snapshot.business.name}.</Text>
      </Page>
    </Document>
  );
}
