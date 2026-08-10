import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { QuoteRequestRecord } from "@/domain/entities/quote-request";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { formatDate } from "@/lib/format";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#14213D",
  },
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
  inventoryBox: {
    backgroundColor: "#F0EEE6",
    borderRadius: 8,
    padding: 12,
    marginTop: 4,
  },
  inventoryText: { lineHeight: 1.5 },
  noteBox: {
    backgroundColor: "#F0EEE6",
    borderRadius: 8,
    padding: 16,
    marginTop: 20,
  },
  noteText: { color: "#6B7280", lineHeight: 1.5 },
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

function Row({ label, value }: { label: string; value: string | undefined }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "—"}</Text>
    </View>
  );
}

const floorLabels: Record<number, string> = {
  0: "Ground floor",
  1: "1st floor",
  2: "2nd floor",
  3: "3rd floor",
  4: "4th floor",
  5: "5th floor",
};

function floorLabel(floor: number | undefined): string {
  if (floor === undefined) return "—";
  return floorLabels[floor] ?? `${floor}th floor or higher`;
}

function propertySummary(record: QuoteRequestRecord): string {
  if (record.propertyType === "HOUSE" && record.house) {
    const beds = record.house.bedrooms;
    return `House · ${beds === undefined ? "? bed" : beds === 0 ? "Studio" : `${beds} bed`} · ${record.house.floors ?? "?"} floor(s)`;
  }
  if (record.propertyType === "FLAT" && record.flat) {
    const beds = record.flat.bedrooms;
    return `Flat · ${beds === undefined ? "? bed" : beds === 0 ? "Studio" : `${beds} bed`}`;
  }
  if (record.propertyType === "OFFICE" && record.office) {
    return `Office · ${record.office.sizeLabel || record.office.size} · ${record.office.deskCount ?? "?"} desks`;
  }
  return record.propertyType;
}

/** Turns an item's admin-managed slug ("large-sofa") into readable text ("Large sofa"). */
function prettifyKey(key: string): string {
  const spaced = key.replace(/[-_]+/g, " ").trim();
  return spaced.length > 0 ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : key;
}

/** Flattens a quantity-items object into a comma-separated "item x2" list. */
function checkedList(checklist?: Record<string, number>): string {
  if (!checklist) return "—";
  const entries = Object.entries(checklist).filter(([, qty]) => qty > 0);
  return entries.length ? entries.map(([key, qty]) => `${prettifyKey(key)} x${qty}`).join(", ") : "—";
}

/** Resolves a lead's raw customFields JSON (keyed by CustomField.key) against the current catalog for display. */
function customAnswers(record: QuoteRequestRecord, catalog: CustomFieldRecord[]) {
  if (!record.customFields) return [];
  const byKey = new Map(catalog.map((f) => [f.key, f]));
  return Object.entries(record.customFields)
    .map(([key, value]) => {
      const field = byKey.get(key);
      const label = field?.label ?? prettifyKey(key);
      const displayValue = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
      return { label, value: displayValue };
    })
    .filter((a) => a.value.trim().length > 0);
}

export function QuotePdfDocument({
  brandName,
  record,
  customFieldsCatalog = [],
}: {
  brandName: string;
  record: QuoteRequestRecord;
  /** Full custom-field catalog (any step) — used to resolve record.customFields keys into their admin-set labels. */
  customFieldsCatalog?: CustomFieldRecord[];
}) {
  const houseInv = record.inventoryItems.house;
  const flatInv = record.inventoryItems.flat;
  const officeInv = record.inventoryItems.office;
  const answers = customAnswers(record, customFieldsCatalog);

  return (
    <Document title={`Quote request ${record.reference}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBar}>
          <Text style={styles.brand}>{brandName}</Text>
          <Text style={styles.reference}>{record.reference}</Text>
        </View>

        <Text style={styles.sectionTitle}>Customer</Text>
        <Row label="Name" value={record.fullName} />
        <Row label="Email" value={record.email} />
        <Row label="Phone" value={record.phone} />
        <Row label="Submitted" value={formatDate(record.createdAt)} />

        <Text style={styles.sectionTitle}>Move details</Text>
        {record.moveDate && <Row label="Moving date" value={formatDate(record.moveDate)} />}
        <Row label="Property" value={propertySummary(record)} />
        {record.crewSizeLabel && <Row label="Crew / van" value={record.crewSizeLabel} />}
        {record.propertyType === "HOUSE" && record.house && (
          <>
            <Row label="Garage to clear" value={record.house.hasGarage ? "Yes" : "No"} />
            <Row label="Garden / outdoor items" value={record.house.hasGarden ? "Yes" : "No"} />
          </>
        )}
        {record.propertyType === "FLAT" && record.flat && (
          <Row label="Balcony / storage" value={record.flat.hasBalcony ? "Yes" : "No"} />
        )}
        {record.propertyType === "OFFICE" && record.office && (
          <>
            <Row label="IT equipment / servers" value={record.office.hasItEquipment ? "Yes" : "No"} />
            <Row label="Meeting room furniture" value={record.office.hasMeetingRoom ? "Yes" : "No"} />
          </>
        )}

        <Text style={styles.sectionTitle}>Collection (pick-up)</Text>
        <Row label="Address" value={`${record.pickup.address}, ${record.pickup.postcode}`} />
        <Row label="Floor" value={floorLabel(record.pickup.floor)} />
        <Row label="Lift available" value={record.pickup.hasLift ? "Yes" : "No"} />
        <Row label="Parking available" value={record.pickup.parkingAvailable ? "Yes" : "No"} />
        {record.pickup.parkingAvailable && (
          <Row
            label="Parking distance"
            value={`${record.pickup.parkingDistanceMeters ?? 0}m to the property`}
          />
        )}

        <Text style={styles.sectionTitle}>Delivery (drop-off)</Text>
        <Row label="Address" value={`${record.drop.address}, ${record.drop.postcode}`} />
        <Row label="Floor" value={floorLabel(record.drop.floor)} />
        <Row label="Lift available" value={record.drop.hasLift ? "Yes" : "No"} />
        <Row label="Parking available" value={record.drop.parkingAvailable ? "Yes" : "No"} />
        {record.drop.parkingAvailable && (
          <Row
            label="Parking distance"
            value={`${record.drop.parkingDistanceMeters ?? 0}m to the delivery point`}
          />
        )}
        <Row label="Distance between addresses" value={`${record.approxDistanceMiles} miles`} />

        <Text style={styles.sectionTitle}>Inventory</Text>
        {houseInv && (
          <>
            <Row label="Living room" value={checkedList(houseInv.living)} />
            <Row label="Kitchen & dining" value={checkedList(houseInv.kitchen)} />
            {houseInv.bedrooms?.map((room, i) => (
              <Row key={i} label={`Bedroom ${i + 1}`} value={checkedList(room)} />
            ))}
            {record.house?.hasGarage && <Row label="Garage" value={checkedList(houseInv.garage)} />}
            {record.house?.hasGarden && <Row label="Garden" value={checkedList(houseInv.garden)} />}
          </>
        )}
        {flatInv && (
          <>
            <Row label="Main living area" value={checkedList(flatInv.main)} />
            <Row label="Kitchen" value={checkedList(flatInv.kitchen)} />
            {flatInv.bedrooms?.map((room, i) => (
              <Row key={i} label={`Bedroom ${i + 1}`} value={checkedList(room)} />
            ))}
            {record.flat?.hasBalcony && <Row label="Balcony" value={checkedList(flatInv.balcony)} />}
          </>
        )}
        {officeInv && (
          <>
            <Row label="Furniture" value={checkedList(officeInv.furniture)} />
            {record.office?.hasItEquipment && <Row label="IT equipment" value={checkedList(officeInv.it)} />}
            {record.office?.hasMeetingRoom && (
              <Row label="Meeting room" value={checkedList(officeInv.meeting)} />
            )}
          </>
        )}
        {record.boxesEstimate && <Row label="Approx. boxes" value={record.boxesEstimate} />}

        <Text style={styles.sectionTitle}>Services</Text>
        <Row label="Assembly / disassembly" value={record.needsDisassembly ? "Yes" : "No"} />
        {record.needsDisassembly && record.itemsForAssembly && (
          <Row label="Items for assembly" value={record.itemsForAssembly} />
        )}
        <Row
          label="Packing service"
          value={record.packingService ? record.packingTypeLabel || "Requested" : "No"}
        />
        <Row label="Fragile / high-value items" value={record.hasFragileItems ? "Yes" : "No"} />
        {record.hasFragileItems && record.fragileDetails && (
          <Row label="Fragile item details" value={record.fragileDetails} />
        )}

        {record.notes && (
          <>
            <Text style={{ color: "#6B7280", marginTop: 8, marginBottom: 2 }}>Notes for the crew</Text>
            <View style={styles.inventoryBox}>
              <Text style={styles.inventoryText}>{record.notes}</Text>
            </View>
          </>
        )}

        {answers.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Additional details</Text>
            {answers.map((a) => (
              <Row key={a.label} label={a.label} value={a.value} />
            ))}
          </>
        )}

        <View style={styles.noteBox}>
          <Text style={styles.noteText}>
            This is a summary of the details submitted — no price has been calculated. The{" "}
            {brandName} team will review this request and follow up directly to discuss price,
            crew, and vehicle.
          </Text>
        </View>

        <Text style={styles.footer}>
          {brandName} — Quote reference {record.reference}
        </Text>
      </Page>
    </Document>
  );
}
