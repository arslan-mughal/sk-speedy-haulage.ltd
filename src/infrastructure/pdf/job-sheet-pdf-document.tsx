import { Document, Page, View, Text, StyleSheet, Image } from "@react-pdf/renderer";
import type { JobSheetRecord } from "@/domain/entities/job-sheet";
import { JOB_STAGE_LABELS } from "@/domain/entities/job-sheet";
import { formatDateTime } from "@/lib/format";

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
  reference: { color: "#F2A900", fontSize: 12, fontWeight: 700 },
  sectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    color: "#2C5F8A",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
    marginTop: 16,
  },
  row: { flexDirection: "row", marginBottom: 4 },
  label: { width: 160, color: "#6B7280" },
  value: { flex: 1, fontWeight: 700 },
  box: { backgroundColor: "#F0EEE6", borderRadius: 8, padding: 12, marginTop: 4 },
  boxText: { lineHeight: 1.5 },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    color: "#9AA1AB",
    textAlign: "center",
  },
  checkRow: { flexDirection: "row", marginBottom: 3, alignItems: "center" },
  checkMark: { width: 14, fontWeight: 700 },
  checkLabel: { flex: 1 },
  signatureBlock: { marginTop: 8, alignItems: "flex-start" },
  signatureImg: { width: 160, height: 60, objectFit: "contain" },
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function formatPence(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export function JobSheetPdfDocument({
  brandName,
  record,
}: {
  brandName: string;
  record: JobSheetRecord;
}) {
  const totalCharges = record.charges.reduce((sum, c) => sum + c.amountPence, 0);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBar}>
          <Text style={styles.brand}>{brandName}</Text>
          <Text style={styles.reference}>{record.jobNumber}</Text>
        </View>

        <Text style={styles.sectionTitle}>Customer</Text>
        <Row label="Name" value={record.customerName} />
        <Row label="Phone" value={record.customerPhone} />
        <Row label="Email" value={record.customerEmail} />
        {record.moveDate && <Row label="Move date" value={formatDateTime(record.moveDate)} />}
        {record.scheduledStart && <Row label="Scheduled start" value={formatDateTime(record.scheduledStart)} />}
        <Row label="Status" value={record.status.replace("_", " ")} />

        <Text style={styles.sectionTitle}>Collection</Text>
        <Row label="Address" value={`${record.pickup.address}, ${record.pickup.postcode}`} />
        <Row label="Floor / lift" value={`Floor ${record.pickup.floor} · ${record.pickup.hasLift ? "Lift available" : "No lift"}`} />

        <Text style={styles.sectionTitle}>Delivery</Text>
        <Row label="Address" value={`${record.drop.address}, ${record.drop.postcode}`} />
        <Row label="Floor / lift" value={`Floor ${record.drop.floor} · ${record.drop.hasLift ? "Lift available" : "No lift"}`} />

        <Text style={styles.sectionTitle}>Crew & Vehicle</Text>
        <Row
          label="Crew"
          value={record.crew.length ? record.crew.map((c) => `${c.name} (${c.role})`).join(", ") : "Not yet assigned"}
        />
        <Row
          label="Vehicle"
          value={
            record.vehicles.length
              ? record.vehicles.map((v) => `${v.name} (${v.registration})`).join(", ")
              : "Not yet assigned"
          }
        />

        <Text style={styles.sectionTitle}>Checklist</Text>
        {record.checklist.map((item) => (
          <View key={item.id} style={styles.checkRow}>
            <Text style={styles.checkMark}>{item.checked ? "[x]" : "[ ]"}</Text>
            <Text style={styles.checkLabel}>
              {JOB_STAGE_LABELS[item.stage]} — {item.label}
            </Text>
          </View>
        ))}

        {record.timeLogs.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Time Log</Text>
            {record.timeLogs.map((t) => (
              <Row
                key={t.id}
                label={`${t.crewName} · ${JOB_STAGE_LABELS[t.stage]}`}
                value={`${formatDateTime(t.clockIn)} → ${t.clockOut ? formatDateTime(t.clockOut) : "in progress"}`}
              />
            ))}
          </>
        )}

        {record.charges.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Additional Charges</Text>
            {record.charges.map((c) => (
              <Row key={c.id} label={c.label} value={formatPence(c.amountPence)} />
            ))}
            <Row label="Total" value={formatPence(totalCharges)} />
          </>
        )}

        {record.internalNotes && (
          <>
            <Text style={styles.sectionTitle}>Office Notes</Text>
            <View style={styles.box}>
              <Text style={styles.boxText}>{record.internalNotes}</Text>
            </View>
          </>
        )}

        {record.crewNotes && (
          <>
            <Text style={styles.sectionTitle}>Crew Notes</Text>
            <View style={styles.box}>
              <Text style={styles.boxText}>{record.crewNotes}</Text>
            </View>
          </>
        )}

        {record.signatures.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Signatures</Text>
            <View style={{ flexDirection: "row", gap: 24 }}>
              {record.signatures.map((s) => (
                <View key={s.id} style={styles.signatureBlock}>
                  <Image src={s.dataUrl} style={styles.signatureImg} />
                  <Text style={{ fontSize: 8, color: "#6B7280" }}>
                    {s.type === "CUSTOMER" ? "Customer" : "Crew"}: {s.signedName}
                  </Text>
                  <Text style={{ fontSize: 8, color: "#9AA1AB" }}>{formatDateTime(s.signedAt)}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <Text style={styles.footer}>
          {brandName} — Job sheet {record.jobNumber}
        </Text>
      </Page>
    </Document>
  );
}
