export type StoreCategory = "Hypermarket" | "Fashion" | "Food & Dining" | "Entertainment" | "Electronics";

export interface Store {
  id: string;
  name: string;
  category: StoreCategory;
  floor: "G" | "1" | "2" | "3";
  // normalized 0-1 coords inside the floor svg
  x: number;
  y: number;
}

export const FLOOR_LABELS: Record<Store["floor"], string> = {
  G: "Ground Floor",
  "1": "1st Floor",
  "2": "2nd Floor",
  "3": "3rd Floor",
};

export const STORES: Store[] = [
  { id: "lulu-hyper", name: "LuLu Hypermarket", category: "Hypermarket", floor: "G", x: 0.25, y: 0.55 },
  { id: "lulu-electronics", name: "LuLu Electronics", category: "Electronics", floor: "G", x: 0.7, y: 0.4 },
  { id: "apple", name: "iStore (Apple)", category: "Electronics", floor: "G", x: 0.55, y: 0.7 },

  { id: "h-and-m", name: "H&M", category: "Fashion", floor: "1", x: 0.2, y: 0.3 },
  { id: "zara", name: "Zara", category: "Fashion", floor: "1", x: 0.55, y: 0.35 },
  { id: "max", name: "Max Fashion", category: "Fashion", floor: "1", x: 0.8, y: 0.6 },
  { id: "lifestyle", name: "Lifestyle", category: "Fashion", floor: "1", x: 0.35, y: 0.7 },

  { id: "nike", name: "Nike", category: "Fashion", floor: "2", x: 0.25, y: 0.35 },
  { id: "adidas", name: "Adidas", category: "Fashion", floor: "2", x: 0.5, y: 0.25 },
  { id: "uniqlo", name: "Uniqlo", category: "Fashion", floor: "2", x: 0.75, y: 0.5 },
  { id: "marks", name: "Marks & Spencer", category: "Fashion", floor: "2", x: 0.4, y: 0.7 },

  { id: "foodcourt", name: "Food Court", category: "Food & Dining", floor: "3", x: 0.25, y: 0.4 },
  { id: "cinepolis", name: "Cinepolis Multiplex", category: "Entertainment", floor: "3", x: 0.75, y: 0.35 },
  { id: "funtura", name: "Funtura Family Zone", category: "Entertainment", floor: "3", x: 0.55, y: 0.7 },
  { id: "starbucks", name: "Starbucks", category: "Food & Dining", floor: "3", x: 0.15, y: 0.7 },
];

// Vertical transit node (escalator) per floor - same x/y for the routing graph
export const TRANSIT = { x: 0.5, y: 0.5 };

export const FLOOR_ORDER: Store["floor"][] = ["G", "1", "2", "3"];
