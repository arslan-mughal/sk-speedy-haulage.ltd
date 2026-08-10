import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { InvoiceRecord } from "@/domain/entities/invoice";
import { balanceDuePence } from "@/domain/entities/invoice";
import { formatDate } from "@/lib/format";
import type { SiteSettings } from "@/domain/entities/site-settings";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#14213D" },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#14213D",
    padding: 20,
    marginHorizontal: -40,
    marginTop: -40,
    marginBottom: 24,
  },
  brand: { color: "#FAFAF7", fontSize: 16, fontWeight: 700 },
  invoiceTitle: { color: "#F2A900", fontSize: 14, fontWeight: 700 },
  topRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  sectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    color: "#2C5F8A",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  bodyText: { lineHeight: 1.5 },
  table: { marginTop: 16, borderTopWidth: 1, borderTopColor: "#E5E1D8" },
  tableHeaderRow: { flexDirection: "row", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#14213D" },
  tableRow: { flexDirection: "row", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#E5E1D8" },
  colDesc: { flex: 3 },
  colQty: { flex: 1, textAlign: "right" },
  colPrice: { flex: 1, textAlign: "right" },
  colAmount: { flex: 1, textAlign: "right" },
  th: { fontSize: 8, fontWeight: 700, color: "#6B7280", textTransform: "uppercase" },
  totalsBlock: { marginTop: 12, alignItems: "flex-end" },
  totalsRow: { flexDirection: "row", width: 220, justifyContent: "space-between", paddingVertical: 3 },
  totalsLabel: { color: "#6B7280" },
  totalsValue: { fontWeight: 700 },
  balanceRow: {
    flexDirection: "row",
    width: 220,
    justifyContent: "space-between",
    paddingVertical: 6,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#14213D",
  },
  box: { backgroundColor: "#F0EEE6", borderRadius: 8, padding: 12, marginTop: 20 },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    color: "#9AA1AB",
    textAlign: "center",
  },
});

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function InvoicePdfDocument({
  settings,
  invoice,
}: {
  settings: SiteSettings;
  invoice: InvoiceRecord;
}) {
  const balance = balanceDuePence(invoice);
  const businessAddress = [settings.addressLine1, settings.addressLocality, settings.addressPostcode]
    .filter(Boolean)
    .join(", ");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBar}>
          <Text style={styles.brand}>{settings.fullName || settings.name}</Text>
          <Text style={styles.invoiceTitle}>INVOICE {invoice.invoiceNumber}</Text>
        </View>

        <View style={styles.topRow}>
          <View style={{ maxWidth: 220 }}>
            <Text style={styles.sectionTitle}>From</Text>
            <Text style={styles.bodyText}>{settings.fullName || settings.name}</Text>
            {businessAddress && <Text style={styles.bodyText}>{businessAddress}</Text>}
            <Text style={styles.bodyText}>{settings.email}</Text>
            <Text style={styles.bodyText}>{settings.phone}</Text>
          </View>
          <View style={{ maxWidth: 220 }}>
            <Text style={styles.sectionTitle}>Bill to</Text>
            <Text style={styles.bodyText}>{invoice.customerName}</Text>
            {invoice.billingAddress && <Text style={styles.bodyText}>{invoice.billingAddress}</Text>}
            <Text style={styles.bodyText}>{invoice.customerEmail}</Text>
            <Text style={styles.bodyText}>{invoice.customerPhone}</Text>
          </View>
          <View style={{ maxWidth: 160 }}>
            <Text style={styles.sectionTitle}>Details</Text>
            <Text style={styles.bodyText}>Issued: {formatDate(invoice.issueDate)}</Text>
            {invoice.dueDate && <Text style={styles.bodyText}>Due: {formatDate(invoice.dueDate)}</Text>}
            {invoice.jobNumber && <Text style={styles.bodyText}>Job: {invoice.jobNumber}</Text>}
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.colDesc, styles.th]}>Description</Text>
            <Text style={[styles.colQty, styles.th]}>Qty</Text>
            <Text style={[styles.colPrice, styles.th]}>Unit price</Text>
            <Text style={[styles.colAmount, styles.th]}>Amount</Text>
          </View>
          {invoice.lineItems.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colPrice}>{formatPence(item.unitPricePence)}</Text>
              <Text style={styles.colAmount}>{formatPence(item.amountPence)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Subtotal</Text>
            <Text style={styles.totalsValue}>{formatPence(invoice.subtotalPence)}</Text>
          </View>
          {invoice.vatRate > 0 && (
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>VAT ({invoice.vatRate}%)</Text>
              <Text style={styles.totalsValue}>{formatPence(invoice.vatAmountPence)}</Text>
            </View>
          )}
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Total</Text>
            <Text style={styles.totalsValue}>{formatPence(invoice.totalPence)}</Text>
          </View>
          {invoice.amountPaidPence > 0 && (
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Paid</Text>
              <Text style={styles.totalsValue}>-{formatPence(invoice.amountPaidPence)}</Text>
            </View>
          )}
          <View style={styles.balanceRow}>
            <Text style={{ fontWeight: 700 }}>Balance due</Text>
            <Text style={{ fontWeight: 700 }}>{formatPence(balance)}</Text>
          </View>
        </View>

        {invoice.paymentTerms && (
          <View style={styles.box}>
            <Text style={styles.sectionTitle}>Payment terms</Text>
            <Text style={styles.bodyText}>{invoice.paymentTerms}</Text>
          </View>
        )}

        {invoice.notes && (
          <View style={styles.box}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.bodyText}>{invoice.notes}</Text>
          </View>
        )}

        <Text style={styles.footer}>
          {settings.fullName || settings.name} — Invoice {invoice.invoiceNumber}
        </Text>
      </Page>
    </Document>
  );
}
