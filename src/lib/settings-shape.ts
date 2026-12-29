export type ShopSettings = {
  nameEn: string; nameBn: string; phone: string; whatsapp: string; email: string;
  addressEn: string; addressBn: string;
  shipDhaka: number; shipOutside: number; freeShippingOver: number;
  emi: { months: number; feePercent: number }[];
};
export const defaultSettings: ShopSettings = {
  nameEn: "Taroka", nameBn: "তারকা", phone: "", whatsapp: "", email: "",
  addressEn: "", addressBn: "",
  shipDhaka: 80, shipOutside: 150, freeShippingOver: 50000,
  emi: [{ months: 3, feePercent: 0 }, { months: 6, feePercent: 0 }, { months: 12, feePercent: 6 }, { months: 24, feePercent: 12 }, { months: 36, feePercent: 18 }],
};
