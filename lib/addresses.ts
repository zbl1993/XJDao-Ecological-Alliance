import { mutate, readDb } from "@/lib/db";
import { newId } from "@/lib/util";
import type { Address, DeliveryAddressSnapshot } from "@/lib/types";

export const DEMO_DELIVERY_ADDRESS: DeliveryAddressSnapshot = {
  receiverName: "阿荣",
  phone: "138****0000",
  province: "云南省",
  city: "大理市",
  district: "古城区",
  detail: "大理市古城区人民路 88 号（演示地址，不会真实发货）",
};

export function listAddresses(userId: string): Address[] {
  return readDb()
    .addresses.filter((a) => a.userId === userId)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.updatedAt - a.updatedAt);
}

export function resolveAddress(userId: string, addressId?: string): Address | undefined {
  const rows = listAddresses(userId);
  if (addressId) return rows.find((a) => a.id === addressId);
  return rows.find((a) => a.isDefault) ?? rows[0];
}

export function toAddressSnapshot(address: Address): DeliveryAddressSnapshot {
  return {
    receiverName: address.receiverName,
    phone: address.phone,
    province: address.province,
    city: address.city,
    district: address.district,
    detail: address.detail,
  };
}

export async function createAddress(userId: string, input: Omit<Address, "id" | "userId" | "isDefault" | "createdAt" | "updatedAt"> & { isDefault?: boolean }): Promise<Address> {
  return mutate((db) => {
    const hasAny = db.addresses.some((a) => a.userId === userId);
    const isDefault = input.isDefault ?? !hasAny;
    if (isDefault) {
      for (const a of db.addresses) if (a.userId === userId) a.isDefault = false;
    }
    const now = Date.now();
    const record: Address = {
      id: newId("addr_"),
      userId,
      receiverName: input.receiverName,
      phone: input.phone,
      province: input.province,
      city: input.city,
      district: input.district,
      detail: input.detail,
      label: input.label,
      isDefault,
      createdAt: now,
      updatedAt: now,
    };
    db.addresses.push(record);
    return record;
  });
}

export async function setDefaultAddress(userId: string, addressId: string): Promise<Address | null> {
  return mutate((db) => {
    let target: Address | null = null;
    for (const a of db.addresses) {
      if (a.userId !== userId) continue;
      if (a.id === addressId) {
        a.isDefault = true;
        a.updatedAt = Date.now();
        target = a;
      } else {
        a.isDefault = false;
      }
    }
    return target;
  });
}
