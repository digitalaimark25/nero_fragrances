import { StructuredAddress } from "@/types/nero";

export function isStructuredAddress(
  address: StructuredAddress | string | undefined | null
): address is StructuredAddress {
  return Boolean(
    address &&
      typeof address === "object" &&
      "cityArea" in address &&
      "street" in address
  );
}

export function formatAddressLine(
  address: StructuredAddress | string | undefined | null
): string {
  if (!address) return "";
  if (typeof address === "string") return address;

  const parts = [
    `Bldg ${address.building}`,
    address.street,
    address.floorApt ? address.floorApt : null,
    address.cityArea,
    address.landmark ? `(${address.landmark})` : null,
  ].filter(Boolean);

  return parts.join(", ");
}

export function getAddressParts(
  address: StructuredAddress | string | undefined | null
): StructuredAddress {
  if (!address) {
    return { cityArea: "", street: "", building: "" };
  }
  if (typeof address === "string") {
    return {
      cityArea: "",
      street: address,
      building: "",
    };
  }
  return address;
}
