export type GroceryOwnership = "Personal" | "Couple";

export type GroceryListStatus = "Active" | "Completed" | "Archived";

export type GroceryListStatusFilter = GroceryListStatus;

export type GroceryItemTag = "Still have" | "Almost finished" | "Nice to have";

export type GroceryCategory =
  | "Fruits"
  | "Vegetables"
  | "Poultry"
  | "Meat"
  | "Seafood"
  | "Dairy"
  | "Bakery"
  | "Grains & Pasta"
  | "Snacks"
  | "Beverages"
  | "Frozen"
  | "Pantry"
  | "Household"
  | "Other";

export type GroceryItem = {
  id: string;
  name: string;
  quantity?: string;
  unit?: string;
  category?: GroceryCategory;
  store?: string;
  tag?: GroceryItemTag;
  purchasedQuantity?: string;
  purchasedUnit?: string;
  pricePaid?: number;
  isDone: boolean;
};

export type GroceryList = {
  id: string;
  name: string;
  ownership: GroceryOwnership;
  status: GroceryListStatus;
  dateLabel: string;
  total?: number;
  sentToExpenses: boolean;
  items: GroceryItem[];
};

export type GroceryGrouping = "Category" | "Store";
