export type ExpenseCreateInput = {
  tripId: string;
  title: string;
  amount: number;
  currency?: string;
  category?: string;
  paidBy?: string;
  incurredAt?: string;
};
