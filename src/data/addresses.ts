import type { Address, DeliverySlot, SavedCard } from "@/types/store";

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    fullName: "Namya Puthran",
    phone: "9820143221",
    line1: "14, Carter Road, Bandra West",
    line2: "Near Otter's Club",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    tag: "Home",
    isDefault: true,
  },
  {
    id: "addr-2",
    fullName: "Namya Puthran",
    phone: "9820143221",
    line1: "Floor 4, One BKC, Bandra Kurla Complex",
    line2: "C Wing",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400051",
    tag: "Work",
  },
];

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: "standard",
    label: "Standard dispatch",
    detail: "Arrives in 4 days · 10 AM – 7 PM",
    extraDays: 4,
  },
  {
    id: "morning",
    label: "Morning window",
    detail: "Arrives in 5 days · 9 AM – 12 PM",
    extraDays: 5,
  },
  {
    id: "evening",
    label: "Evening window",
    detail: "Arrives in 5 days · 5 PM – 9 PM",
    extraDays: 5,
  },
];

export const BANKS_QUICK = ["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank"];

export const BANKS_ALL = [
  "SBI",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra",
  "Punjab National Bank",
  "Bank of Baroda",
  "IDFC FIRST",
  "Yes Bank",
  "IndusInd Bank",
];

export const SAVED_MOCK_CARDS: SavedCard[] = [
  {
    id: "sc-visa",
    network: "visa",
    last4: "4242",
    maskedNumber: "•••• •••• •••• 4242",
    expiry: "09/29",
    name: "Namya Puthran",
  },
  {
    id: "sc-rupay",
    network: "rupay",
    last4: "8810",
    maskedNumber: "•••• •••• •••• 8810",
    expiry: "03/28",
    name: "Namya Puthran",
  },
];
