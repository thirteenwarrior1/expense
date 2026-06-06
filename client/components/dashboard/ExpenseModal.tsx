import { useState, useEffect } from "react";
import { Expense, ExpenseCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";

interface ExpenseModalProps {
  expense?: Expense | null;
  onClose: () => void;
  onSave: (expense: Omit<Expense, "id">) => void;
}

const CATEGORIES: ExpenseCategory[] = [
  "food",
  "transport",
  "utilities",
  "entertainment",
  "shopping",
  "healthcare",
  "education",
  "professional",
  "travel",
  "accommodation",
  "office_supplies",
  "subscriptions",
  "other",
];

const PAYMENT_METHODS = ["cash", "card", "bank_transfer", "upi"] as const;

export const ExpenseModal = ({
  expense,
  onClose,
  onSave,
}: ExpenseModalProps) => {
  const [formData, setFormData] = useState({
    amount: expense?.amount?.toString() || "",
    category: (expense?.category || "food") as ExpenseCategory,
    date: expense?.date || new Date().toISOString().split("T")[0],
    description: expense?.description || "",
    paymentMethod: (expense?.paymentMethod || "card") as (typeof PAYMENT_METHODS)[number],
    notes: expense?.notes || "",
    isTaxable: expense?.isTaxable ?? false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = "Please enter a valid amount";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Please enter a description";
    }
    if (!formData.date) {
      newErrors.date = "Please select a date";
    }
    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      amount: parseFloat(formData.amount),
      category: formData.category,
      date: formData.date,
      description: formData.description,
      paymentMethod: formData.paymentMethod as (typeof PAYMENT_METHODS)[number],
      notes: formData.notes,
      status: "pending",
      isTaxable: formData.isTaxable,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 p-4 md:p-0">
      <div className="w-full max-w-md md:max-w-lg rounded-t-2xl md:rounded-2xl bg-white dark:bg-slate-900 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {expense ? "Edit Expense" : "Add Expense"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-slate-600 dark:text-slate-400">
                $
              </span>
              <Input
                type="number"
                step="0.01"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                className="pl-8"
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                {errors.amount}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              Description
            </label>
            <Input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="What did you spend on?"
            />
            {errors.description && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                {errors.description}
              </p>
            )}
          </div>

          {/* Category & Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                Date
              </label>
              <Input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
              {errors.date && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Taxable */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isTaxable"
              name="isTaxable"
              checked={formData.isTaxable}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, isTaxable: e.target.checked }))
              }
              className="rounded border-slate-300 dark:border-slate-600"
            />
            <label
              htmlFor="isTaxable"
              className="text-sm font-medium text-slate-900 dark:text-white"
            >
              Tax deductible / Taxable expense
            </label>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              Payment Method
            </label>
            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method
                    .replace(/_/g, " ")
                    .split(" ")
                    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(" ")}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              Notes (optional)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add any additional notes..."
              rows={3}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {expense ? "Update" : "Add"} Expense
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
