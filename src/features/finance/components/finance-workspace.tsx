"use client";

import { useEffect, useMemo, useState } from "react";

import {
  AppShell,
  Button,
} from "@/components/design-system";

import {
  createSeedBudgets,
  createSeedExpenses,
  createSeedGoals,
  createSeedIncome,
  seedFinanceTags,
} from "../data";
import {
  calculateBudgetPlannedAmount,
  calculateGoalSummary,
  formatCurrency,
  formatDateRange,
  formatDateInput,
  getAvailableExpensePeriodOptions,
  getAvailablePeriodOptions,
  getBudgetConcepts,
  getGoalPlannedItems,
  getPeriodRange,
  isWithinPeriod,
  movePeriod,
  sortByDateDesc,
  sortExpenses,
  sortIncome,
  calculateNetSavings,
  sumBudgetSpentAmount,
  sumBudgetsSpentAmount,
  sumBudgetPlannedAmounts,
  sumExpenses,
  sumIncome,
} from "../utils";
import {
  readStoredBudgets,
  readStoredExpenses,
  readStoredGoals,
  readStoredIncome,
  readStoredTags,
  saveStoredBudgets,
  saveStoredExpenses,
  saveStoredGoals,
  saveStoredIncome,
  saveStoredTags,
} from "../storage";
import type {
  Budget,
  BudgetConcept,
  Expense,
  ExpenseFilters,
  ExpenseSortOption,
  FinancePeriod,
  FinanceTag,
  Goal,
  GoalPlannedItem,
  GoalSaving,
  Income,
  IncomeFilters,
  IncomeSortOption,
} from "../types";
import { BudgetDetail } from "./budget-detail";
import { BudgetForm } from "./budget-form";
import { BudgetList } from "./budget-list";
import { BudgetProgress } from "./budget-progress";
import { GoalProgress } from "./goal-progress";
import { ConceptForm } from "./concept-form";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { ExpenseDetail } from "./expense-detail";
import { ExpenseForm } from "./expense-form";
import { ExpenseControls, ExpenseHistory } from "./expense-history";
import { FinanceSectionNavigation } from "./finance-section-navigation";
import { ExpenseSummary } from "./expense-summary";
import { FinanceOverview } from "./finance-overview";
import { GoalDetail } from "./goal-detail";
import { GoalForm } from "./goal-form";
import { GoalList } from "./goal-list";
import { GoalPlannedItemForm } from "./goal-planned-item-form";
import { GoalSavingForm } from "./goal-saving-form";
import { IncomeDetail } from "./income-detail";
import { IncomeForm } from "./income-form";
import { IncomeControls, IncomeHistory } from "./income-history";
import { IncomeSummary } from "./income-summary";
import { PlanningSummary } from "./planning-summary";
import { SelectionScope } from "./selection-scope";

export type FinanceSection =
  | "Overview"
  | "Expenses"
  | "Income"
  | "Budget"
  | "Goals";

const financeSectionMeta: Record<
  FinanceSection,
  {
    title: string;
    description: string;
  }
> = {
  Overview: {
    title: "Overview",
    description: "Money in, money out, and what stays.",
  },
  Expenses: {
    title: "Expenses",
    description: "Track spending for the selected period.",
  },
  Income: {
    title: "Income",
    description: "Log money as it comes in.",
  },
  Budget: {
    title: "Budget",
    description: "Plan spending before it happens.",
  },
  Goals: {
    title: "Goals",
    description: "Follow savings and planned purchases.",
  },
};

function matchesExpenseFilters(expense: Expense, filters: ExpenseFilters) {
  const matchesCategory =
    filters.category === "all" || expense.category === filters.category;
  const matchesGoal =
    filters.goalId === "all" || expense.goalId === filters.goalId;
  const matchesTag =
    filters.tagId === "all" || expense.tagIds.includes(filters.tagId);

  return matchesCategory && matchesGoal && matchesTag;
}

function matchesIncomeFilters(incomeItem: Income, filters: IncomeFilters) {
  const matchesCategory =
    filters.category === "all" || incomeItem.category === filters.category;
  const matchesLabel =
    filters.label === "all" || incomeItem.label === filters.label;
  const matchesFrequency =
    filters.frequency === "all" || incomeItem.frequency === filters.frequency;

  return matchesCategory && matchesLabel && matchesFrequency;
}

function updateSelection(current: string[], id: string, additive: boolean) {
  if (additive) {
    return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  }
  return current.length === 1 && current[0] === id ? [] : [id];
}

function selectionLabel(items: { name: string }[]) {
  return items.length === 1 ? items[0].name : `${items.length} selected items`;
}

export function FinanceWorkspace({
  activeSection = "Overview",
}: {
  activeSection?: FinanceSection;
}) {
  const today = useMemo(() => new Date(), []);
  const seedExpenses = useMemo(() => createSeedExpenses(today), [today]);
  const seedIncome = useMemo(() => createSeedIncome(), []);
  const seedBudgets = useMemo(() => createSeedBudgets(), []);
  const seedGoals = useMemo(() => createSeedGoals(), []);
  const seedTags = useMemo(() => seedFinanceTags, []);
  const [expenses, setExpenses] = useState(seedExpenses);
  const [income, setIncome] = useState(seedIncome);
  const [budgets, setBudgets] = useState(seedBudgets);
  const [goals, setGoals] = useState(seedGoals);
  const [tags, setTags] = useState<FinanceTag[]>(seedTags);
  const [hasLoadedStoredExpenses, setHasLoadedStoredExpenses] = useState(false);
  const [hasLoadedStoredIncome, setHasLoadedStoredIncome] = useState(false);
  const [hasLoadedStoredBudgets, setHasLoadedStoredBudgets] = useState(false);
  const [hasLoadedStoredGoals, setHasLoadedStoredGoals] = useState(false);
  const [hasLoadedStoredTags, setHasLoadedStoredTags] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isIncomeFormOpen, setIsIncomeFormOpen] = useState(false);
  const [isAddBudgetOpen, setIsAddBudgetOpen] = useState(false);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [isAddConceptOpen, setIsAddConceptOpen] = useState(false);
  const [isAddPlannedItemOpen, setIsAddPlannedItemOpen] = useState(false);
  const [isAddSavingOpen, setIsAddSavingOpen] = useState(false);
  const [savingPlannedItemId, setSavingPlannedItemId] = useState<string | null>(
    null,
  );
  const [period, setPeriod] = useState<FinancePeriod>("Monthly");
  const [anchorDate, setAnchorDate] = useState(today);
  const [selectedExpenseIds, setSelectedExpenseIds] = useState<string[]>([]);
  const [expenseView, setExpenseView] = useState<"Summary" | "Details">(
    "Summary",
  );
  const [incomeView, setIncomeView] = useState<"Summary" | "Details">(
    "Summary",
  );
  const [budgetView, setBudgetView] = useState<"Summary" | "Details">("Summary");
  const [goalView, setGoalView] = useState<"Summary" | "Details">("Summary");
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseFilters, setExpenseFilters] = useState<ExpenseFilters>({
    category: "all",
    goalId: "all",
    tagId: "all",
  });
  const [expenseSortOption, setExpenseSortOption] =
    useState<ExpenseSortOption>("date-newest");
  const [incomeFilters, setIncomeFilters] = useState<IncomeFilters>({
    category: "all",
    label: "all",
    frequency: "all",
  });
  const [incomeSortOption, setIncomeSortOption] =
    useState<IncomeSortOption>("date-newest");
  const [selectedIncomeIds, setSelectedIncomeIds] = useState<string[]>([]);
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [selectedBudgetIds, setSelectedBudgetIds] = useState<string[]>([]);
  const [selectedGoalIds, setSelectedGoalIds] = useState<string[]>([]);
  const [expensePendingDelete, setExpensePendingDelete] =
    useState<Expense | null>(null);
  const [incomePendingDelete, setIncomePendingDelete] =
    useState<Income | null>(null);

  const availableExpensePeriodOptions = useMemo(
    () => getAvailableExpensePeriodOptions(expenses, period),
    [expenses, period],
  );
  const availableIncomePeriodOptions = useMemo(
    () => getAvailablePeriodOptions(income, period),
    [income, period],
  );
  const currentExpensePeriodOptionId = useMemo(() => {
    const range = getPeriodRange(period, anchorDate);

    return `${formatDateInput(range.start)}:${formatDateInput(range.end)}`;
  }, [anchorDate, period]);
  const selectedExpensePeriodOption = useMemo(
    () =>
      availableExpensePeriodOptions.find(
        (option) => option.id === currentExpensePeriodOptionId,
      ) ??
      availableExpensePeriodOptions[0] ??
      null,
    [availableExpensePeriodOptions, currentExpensePeriodOptionId],
  );
  const currentIncomePeriodOptionId = useMemo(() => {
    const range = getPeriodRange(period, anchorDate);

    return `${formatDateInput(range.start)}:${formatDateInput(range.end)}`;
  }, [anchorDate, period]);
  const selectedIncomePeriodOption = useMemo(
    () =>
      availableIncomePeriodOptions.find(
        (option) => option.id === currentIncomePeriodOptionId,
      ) ??
      availableIncomePeriodOptions[0] ??
      null,
    [availableIncomePeriodOptions, currentIncomePeriodOptionId],
  );
  const effectiveAnchorDate =
    activeSection === "Expenses" && selectedExpensePeriodOption
      ? selectedExpensePeriodOption.anchorDate
      : activeSection === "Income" && selectedIncomePeriodOption
        ? selectedIncomePeriodOption.anchorDate
      : anchorDate;
  const periodRange = useMemo(
    () => getPeriodRange(period, effectiveAnchorDate),
    [effectiveAnchorDate, period],
  );
  const periodRangeLabel = useMemo(
    () => formatDateRange(periodRange),
    [periodRange],
  );

  const periodExpenses = useMemo(() => {
    return sortByDateDesc(
      expenses.filter((expense) => isWithinPeriod(expense.date, periodRange)),
    );
  }, [expenses, periodRange]);

  const summaryPeriodRange = useMemo(
    () => getPeriodRange("Monthly", anchorDate),
    [anchorDate],
  );
  const summaryPeriodExpenses = useMemo(() => {
    return sortByDateDesc(
      expenses.filter((expense) =>
        isWithinPeriod(expense.date, summaryPeriodRange),
      ),
    );
  }, [expenses, summaryPeriodRange]);
  const summaryPeriodIncome = useMemo(() => {
    return sortByDateDesc(
      income.filter((incomeItem) =>
        isWithinPeriod(incomeItem.date, summaryPeriodRange),
      ),
    );
  }, [income, summaryPeriodRange]);

  const expenseCategoryOptions = useMemo(() => {
    return Array.from(
      new Set(
        periodExpenses
          .map((expense) => expense.category)
          .filter((category): category is string => Boolean(category)),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [periodExpenses]);

  const summaryCategoryOptions = useMemo(() => {
    return Array.from(
      new Set(
        summaryPeriodExpenses
          .map((expense) => expense.category)
          .filter((category): category is string => Boolean(category)),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [summaryPeriodExpenses]);
  const summaryIncomeCategoryOptions = useMemo(() => {
    return Array.from(
      new Set(
        summaryPeriodIncome
          .map((incomeItem) => incomeItem.category)
          .filter((category): category is string => Boolean(category)),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [summaryPeriodIncome]);
  const summaryIncomeLabelOptions = useMemo(() => {
    return Array.from(
      new Set(
        summaryPeriodIncome
          .map((incomeItem) => incomeItem.label)
          .filter((label): label is string => Boolean(label)),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [summaryPeriodIncome]);
  const summaryIncomeFrequencyOptions = useMemo(() => {
    return Array.from(
      new Set(
        summaryPeriodIncome
          .map((incomeItem) => incomeItem.frequency)
          .filter(
            (frequency): frequency is NonNullable<Income["frequency"]> =>
              Boolean(frequency),
          ),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [summaryPeriodIncome]);

  const visibleExpenses = useMemo(() => {
    const filteredExpenses = periodExpenses.filter((expense) =>
      matchesExpenseFilters(expense, expenseFilters),
    );

    return sortExpenses(filteredExpenses, expenseSortOption);
  }, [expenseFilters, expenseSortOption, periodExpenses]);
  const summaryVisibleExpenses = useMemo(
    () =>
      summaryPeriodExpenses.filter((expense) =>
        matchesExpenseFilters(expense, expenseFilters),
      ),
    [expenseFilters, summaryPeriodExpenses],
  );
  const summaryVisibleIncome = useMemo(
    () => summaryPeriodIncome.filter((incomeItem) => matchesIncomeFilters(incomeItem, incomeFilters)),
    [incomeFilters, summaryPeriodIncome],
  );

  const periodTotal = useMemo(
    () => sumExpenses(periodExpenses),
    [periodExpenses],
  );
  const periodIncome = useMemo(() => {
    return sortByDateDesc(
      income.filter((incomeItem) => isWithinPeriod(incomeItem.date, periodRange)),
    );
  }, [income, periodRange]);
  const incomeCategoryOptions = useMemo(() => {
    return Array.from(
      new Set(
        periodIncome
          .map((incomeItem) => incomeItem.category)
          .filter((category): category is string => Boolean(category)),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [periodIncome]);
  const incomeLabelOptions = useMemo(() => {
    return Array.from(
      new Set(
        periodIncome
          .map((incomeItem) => incomeItem.label)
          .filter((label): label is string => Boolean(label)),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [periodIncome]);
  const incomeFrequencyOptions = useMemo(() => {
    return Array.from(
      new Set(
        periodIncome
          .map((incomeItem) => incomeItem.frequency)
          .filter(
            (frequency): frequency is NonNullable<Income["frequency"]> =>
              Boolean(frequency),
          ),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [periodIncome]);
  const visibleIncome = useMemo(() => {
    const filteredIncome = periodIncome.filter((incomeItem) =>
      matchesIncomeFilters(incomeItem, incomeFilters),
    );

    return sortIncome(filteredIncome, incomeSortOption);
  }, [incomeFilters, incomeSortOption, periodIncome]);
  const periodIncomeTotal = useMemo(
    () => sumIncome(periodIncome),
    [periodIncome],
  );
  const periodNetSavings = useMemo(
    () => calculateNetSavings(periodIncomeTotal, periodTotal),
    [periodIncomeTotal, periodTotal],
  );

  const selectedExpense = useMemo(
    () =>
      visibleExpenses.find((expense) => expense.id === selectedExpenseIds.at(-1)) ??
      null,
    [selectedExpenseIds, visibleExpenses],
  );
  const editingExpense = useMemo(
    () =>
      expenses.find((expense) => expense.id === editingExpenseId) ??
      null,
    [editingExpenseId, expenses],
  );
  const selectedIncome = useMemo(
    () =>
      visibleIncome.find((incomeItem) => incomeItem.id === selectedIncomeIds.at(-1)) ??
      null,
    [selectedIncomeIds, visibleIncome],
  );
  const summarySelectedExpenses = summaryVisibleExpenses.filter((expense) => selectedExpenseIds.includes(expense.id));
  const summarySelectedIncome = summaryVisibleIncome.filter((item) => selectedIncomeIds.includes(item.id));
  const editingIncome = useMemo(
    () => income.find((incomeItem) => incomeItem.id === editingIncomeId) ?? null,
    [editingIncomeId, income],
  );
  const selectedBudget = useMemo(
    () =>
      budgets.find((budget) => budget.id === selectedBudgetIds.at(-1)) ??
      null,
    [budgets, selectedBudgetIds],
  );
  const selectedBudgets = budgets.filter((budget) => selectedBudgetIds.includes(budget.id));
  const selectedGoal = useMemo(
    () =>
      goals.find((goal) => goal.id === selectedGoalIds.at(-1)) ??
      null,
    [goals, selectedGoalIds],
  );
  const selectedGoals = goals.filter((goal) => selectedGoalIds.includes(goal.id));
  const totalPlannedAmount = useMemo(
    () => sumBudgetPlannedAmounts(budgets),
    [budgets],
  );
  const totalBudgetSpentAmount = useMemo(
    () => sumBudgetsSpentAmount(expenses, budgets),
    [budgets, expenses],
  );
  const selectedSavingPlannedItem = useMemo(() => {
    if (!selectedGoal || !savingPlannedItemId) {
      return null;
    }

    return (
      getGoalPlannedItems(selectedGoal).find(
        (item) => item.id === savingPlannedItemId,
      ) ?? null
    );
  }, [savingPlannedItemId, selectedGoal]);

  useEffect(() => {
    const storedExpenses = readStoredExpenses(seedExpenses);

    window.queueMicrotask(() => {
      setExpenses(storedExpenses);
      setHasLoadedStoredExpenses(true);
    });
  }, [seedExpenses]);

  useEffect(() => {
    const storedIncome = readStoredIncome(seedIncome);

    window.queueMicrotask(() => {
      setIncome(storedIncome);
      setHasLoadedStoredIncome(true);
    });
  }, [seedIncome]);

  useEffect(() => {
    const storedBudgets = readStoredBudgets(seedBudgets);

    window.queueMicrotask(() => {
      setBudgets(storedBudgets);
      setHasLoadedStoredBudgets(true);
    });
  }, [seedBudgets]);

  useEffect(() => {
    const storedGoals = readStoredGoals(seedGoals);

    window.queueMicrotask(() => {
      setGoals(storedGoals);
      setHasLoadedStoredGoals(true);
    });
  }, [seedGoals]);

  useEffect(() => {
    const storedTags = readStoredTags(seedTags);

    window.queueMicrotask(() => {
      setTags(storedTags);
      setHasLoadedStoredTags(true);
    });
  }, [seedTags]);

  useEffect(() => {
    if (!hasLoadedStoredExpenses) {
      return;
    }

    saveStoredExpenses(expenses);
  }, [expenses, hasLoadedStoredExpenses]);

  useEffect(() => {
    if (!hasLoadedStoredIncome) {
      return;
    }

    saveStoredIncome(income);
  }, [income, hasLoadedStoredIncome]);

  useEffect(() => {
    if (!hasLoadedStoredBudgets) {
      return;
    }

    saveStoredBudgets(budgets);
  }, [budgets, hasLoadedStoredBudgets]);

  useEffect(() => {
    if (!hasLoadedStoredGoals) {
      return;
    }

    saveStoredGoals(goals);
  }, [goals, hasLoadedStoredGoals]);

  useEffect(() => {
    if (!hasLoadedStoredTags) {
      return;
    }

    saveStoredTags(tags);
  }, [hasLoadedStoredTags, tags]);

  function handleSaveExpense(expense: Expense) {
    setExpenses((currentExpenses) => {
      const hasExistingExpense = currentExpenses.some(
        (currentExpense) => currentExpense.id === expense.id,
      );

      if (hasExistingExpense) {
        return sortByDateDesc(
          currentExpenses.map((currentExpense) =>
            currentExpense.id === expense.id ? expense : currentExpense,
          ),
        );
      }

      return sortByDateDesc([expense, ...currentExpenses]);
    });
    setSelectedExpenseIds([expense.id]);
    setAnchorDate(new Date(`${expense.date}T00:00:00`));
    setEditingExpenseId(null);
    setIsAddExpenseOpen(false);
  }

  function handleOpenAddExpense() {
    setEditingExpenseId(null);
    setIsAddExpenseOpen(true);
  }

  function handleEditExpense(expense: Expense) {
    setSelectedExpenseIds([expense.id]);
    setEditingExpenseId(expense.id);
    setIsAddExpenseOpen(true);
  }

  function handleOpenAddIncome() {
    setEditingIncomeId(null);
    setIsIncomeFormOpen(true);
  }

  function handleEditIncome(incomeItem: Income) {
    setSelectedIncomeIds([incomeItem.id]);
    setEditingIncomeId(incomeItem.id);
    setIsIncomeFormOpen(true);
  }

  function handleSaveIncome(incomeItem: Income) {
    setIncome((currentIncome) => {
      const hasExistingIncome = currentIncome.some(
        (currentIncomeItem) => currentIncomeItem.id === incomeItem.id,
      );

      if (hasExistingIncome) {
        return sortByDateDesc(
          currentIncome.map((currentIncomeItem) =>
            currentIncomeItem.id === incomeItem.id
              ? incomeItem
              : currentIncomeItem,
          ),
        );
      }

      return sortByDateDesc([incomeItem, ...currentIncome]);
    });
    setSelectedIncomeIds([incomeItem.id]);
    setAnchorDate(new Date(`${incomeItem.date}T00:00:00`));
    setEditingIncomeId(null);
    setIsIncomeFormOpen(false);
  }

  function handleAddBudget(budget: Budget) {
    setBudgets((currentBudgets) => [budget, ...currentBudgets]);
    setSelectedBudgetIds([budget.id]);
    setIsAddBudgetOpen(false);
  }

  function handleAddGoal(goal: Goal) {
    setGoals((currentGoals) => [goal, ...currentGoals]);
    setSelectedGoalIds([goal.id]);
    setIsAddGoalOpen(false);
  }

  function handleAddConcept(concept: BudgetConcept) {
    if (!selectedBudget) {
      return;
    }

    setBudgets((currentBudgets) =>
      currentBudgets.map((budget) =>
        budget.id === selectedBudget.id
          ? {
              ...budget,
              concepts: [...getBudgetConcepts(budget), concept],
            }
          : budget,
      ),
    );
    setIsAddConceptOpen(false);
  }

  function handleAddPlannedItem(plannedItem: GoalPlannedItem) {
    if (!selectedGoal) {
      return;
    }

    setGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === selectedGoal.id
          ? {
              ...goal,
              plannedItems: [...getGoalPlannedItems(goal), plannedItem],
            }
          : goal,
      ),
    );
    setIsAddPlannedItemOpen(false);
  }

  function handleAddSaving(saving: GoalSaving) {
    if (!selectedGoal) {
      return;
    }

    setGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === selectedGoal.id
          ? {
              ...goal,
              savings: [...goal.savings, saving],
            }
          : goal,
      ),
    );
    setIsAddSavingOpen(false);
    setSavingPlannedItemId(null);
  }

  function handleOpenGoalSaving(goalId: string, plannedItemId?: string) {
    setSelectedGoalIds([goalId]);
    setSavingPlannedItemId(plannedItemId ?? null);
    setIsAddSavingOpen(true);
  }

  function handleCompleteGoal() {
    if (!selectedGoal) {
      return;
    }

    setGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === selectedGoal.id ? { ...goal, status: "Completed" } : goal,
      ),
    );
  }

  function handleConfirmDeleteExpense() {
    if (!expensePendingDelete) {
      return;
    }

    setExpenses((currentExpenses) =>
      currentExpenses.filter(
        (expense) => expense.id !== expensePendingDelete.id,
      ),
    );
    setSelectedExpenseIds((current) => current.filter((id) => id !== expensePendingDelete.id));
    setExpensePendingDelete(null);
  }

  function handleConfirmDeleteIncome() {
    if (!incomePendingDelete) {
      return;
    }

    setIncome((currentIncome) =>
      currentIncome.filter(
        (incomeItem) => incomeItem.id !== incomePendingDelete.id,
      ),
    );
    setSelectedIncomeIds((current) => current.filter((id) => id !== incomePendingDelete.id));
    setEditingIncomeId((currentEditingIncomeId) =>
      currentEditingIncomeId === incomePendingDelete.id
        ? null
        : currentEditingIncomeId,
    );
    setIncomePendingDelete(null);
  }

  function handleChangePeriod(nextPeriod: FinancePeriod) {
    setPeriod(nextPeriod);
  }

  function handleChangeExpensePeriod(nextPeriod: FinancePeriod) {
    const [firstAvailablePeriodOption] = getAvailableExpensePeriodOptions(
      expenses,
      nextPeriod,
    );

    setPeriod(nextPeriod);

    if (firstAvailablePeriodOption) {
      setAnchorDate(firstAvailablePeriodOption.anchorDate);
    }
  }

  function handleChangeExpensePeriodOption(periodOptionId: string) {
    const periodOption = availableExpensePeriodOptions.find(
      (option) => option.id === periodOptionId,
    );

    if (periodOption) {
      setAnchorDate(periodOption.anchorDate);
    }
  }

  function handleChangeIncomePeriod(nextPeriod: FinancePeriod) {
    const [firstAvailablePeriodOption] = getAvailablePeriodOptions(
      income,
      nextPeriod,
    );

    setPeriod(nextPeriod);

    if (firstAvailablePeriodOption) {
      setAnchorDate(firstAvailablePeriodOption.anchorDate);
    }
  }

  function handleChangeIncomePeriodOption(periodOptionId: string) {
    const periodOption = availableIncomePeriodOptions.find(
      (option) => option.id === periodOptionId,
    );

    if (periodOption) {
      setAnchorDate(periodOption.anchorDate);
    }
  }

  function handleMovePeriod(direction: -1 | 1) {
    setAnchorDate((currentAnchorDate) =>
      movePeriod(period, currentAnchorDate, direction),
    );
  }

  function handleMoveSummaryMonth(direction: -1 | 1) {
    setAnchorDate((currentAnchorDate) =>
      movePeriod("Monthly", currentAnchorDate, direction),
    );
  }

  const sectionMeta = financeSectionMeta[activeSection];
  const budgetScope = selectedBudgets.length ? selectedBudgets : budgets;
  const goalScope = selectedGoals.length ? selectedGoals : goals;
  const goalScopeSummaries = goalScope.map((goal) => calculateGoalSummary(goal, expenses));
  const scopedGoalSaved = goalScopeSummaries.reduce((total, item) => total + item.savedAmount, 0);
  const scopedGoalAvailable = goalScopeSummaries.reduce((total, item) => total + item.availableAmount, 0);
  const scopedGoalSpent = goalScopeSummaries.reduce((total, item) => total + item.spentAmount, 0);

  return (
    <AppShell activeItem="Finance" activeSubItem={activeSection}>
      <div className="flex min-h-full flex-col gap-6">
        <header className="flex items-start justify-between gap-6 max-md:flex-col">
          <div className="max-w-[700px]">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Finance
            </p>
            <div
              className={
                activeSection !== "Overview"
                  ? "flex flex-wrap items-center gap-x-6 gap-y-4"
                  : undefined
              }
            >
              <h1
                className="mt-3 font-[family-name:var(--font-display)] text-[48px] font-medium leading-[0.98] text-[var(--text-primary)] sm:text-[60px]"
              >
                {sectionMeta.title}
              </h1>
              {activeSection === "Expenses" ? (
                <FinanceSectionNavigation
                  section="expenses"
                  activeView={expenseView}
                  onChange={setExpenseView}
                />
              ) : null}
              {activeSection === "Income" ? (
                <FinanceSectionNavigation
                  section="income"
                  activeView={incomeView}
                  onChange={setIncomeView}
                />
              ) : null}
              {activeSection === "Budget" ? (
                <FinanceSectionNavigation section="budget" activeView={budgetView} onChange={setBudgetView} />
              ) : null}
              {activeSection === "Goals" ? (
                <FinanceSectionNavigation section="goals" activeView={goalView} onChange={setGoalView} />
              ) : null}
            </div>
            <p className="mt-4 max-w-[420px] text-[13px] leading-6 text-[var(--text-muted)]">
              {sectionMeta.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 max-md:justify-start">
            {activeSection === "Expenses" && expenseView === "Details" ? (
              <Button onClick={handleOpenAddExpense}>
                Add expense
              </Button>
            ) : null}
            {activeSection === "Income" && incomeView === "Details" ? (
              <Button onClick={handleOpenAddIncome}>Add income</Button>
            ) : null}
            {activeSection === "Budget" && budgetView === "Details" ? (
              <Button onClick={() => setIsAddBudgetOpen(true)}>
                Add budget
              </Button>
            ) : null}
            {activeSection === "Goals" && goalView === "Details" ? (
              <Button onClick={() => setIsAddGoalOpen(true)}>Add goal</Button>
            ) : null}
          </div>
        </header>

        {activeSection === "Overview" ? (
          <FinanceOverview
            expenses={periodExpenses}
            income={periodIncome}
            expenseTotal={periodTotal}
            incomeTotal={periodIncomeTotal}
            netSavings={periodNetSavings}
            period={period}
            rangeLabel={periodRangeLabel}
            onChangePeriod={handleChangePeriod}
            onMovePeriod={handleMovePeriod}
          />
        ) : null}

        {activeSection === "Expenses" ? (
          <div className="grid gap-8">
            {expenseView === "Summary" ? (
              <section
                id="expenses-summary-panel"
                aria-labelledby="expenses-summary-tab"
                role="tabpanel"
              >
                {selectedExpenseIds.length ? <div className="mb-6"><SelectionScope name={selectionLabel(expenses.filter((item) => selectedExpenseIds.includes(item.id)))} onClear={() => setSelectedExpenseIds([])} /></div> : null}
                {selectedExpenseIds.length > 0 && summarySelectedExpenses.length < selectedExpenseIds.length ? <p className="mb-4 text-[11px] leading-5 text-[var(--text-muted)]">{summarySelectedExpenses.length} of {selectedExpenseIds.length} selected expenses match this month and the current filters.</p> : null}
                <ExpenseSummary
                  categoryOptions={summaryCategoryOptions}
                  expenses={selectedExpenseIds.length ? summarySelectedExpenses : summaryVisibleExpenses}
                  filters={expenseFilters}
                  goals={goals}
                  month={anchorDate}
                  tags={tags}
                  onChangeFilters={setExpenseFilters}
                  onMoveMonth={handleMoveSummaryMonth}
                />
              </section>
            ) : null}

            {expenseView === "Details" ? (
              <section
                id="expenses-details-panel"
                aria-labelledby="expenses-details-tab"
                role="tabpanel"
                className="grid gap-6"
              >
                <ExpenseControls
                  categoryOptions={expenseCategoryOptions}
                  filters={expenseFilters}
                  goals={goals}
                  period={period}
                  periodOptions={availableExpensePeriodOptions}
                  selectedPeriodOptionId={selectedExpensePeriodOption?.id ?? null}
                  sortOption={expenseSortOption}
                  tags={tags}
                  onChangeFilters={setExpenseFilters}
                  onChangePeriod={handleChangeExpensePeriod}
                  onChangePeriodOption={handleChangeExpensePeriodOption}
                  onChangeSort={setExpenseSortOption}
                />

                <ExpenseHistory
                  expenses={visibleExpenses}
                  filters={expenseFilters}
                  goals={goals}
                  tags={tags}
                  unfilteredCount={periodExpenses.length}
                  selectedExpenseIds={selectedExpenseIds}
                  onAddExpense={handleOpenAddExpense}
                  onClearSelection={() => setSelectedExpenseIds([])}
                  onEditExpense={handleEditExpense}
                  onRemoveExpense={setExpensePendingDelete}
                  onSelectExpense={(id, additive) => setSelectedExpenseIds((current) => updateSelection(current, id, additive))}
                />

                <ExpenseDetail
                  budgets={budgets}
                  expense={selectedExpense}
                  goals={goals}
                  tags={tags}
                />
              </section>
            ) : null}
          </div>
        ) : null}

        {activeSection === "Income" ? (
          <div className="grid gap-8">
            {incomeView === "Summary" ? (
              <section
                id="income-summary-panel"
                aria-labelledby="income-summary-tab"
                role="tabpanel"
              >
                {selectedIncomeIds.length ? <div className="mb-6"><SelectionScope name={selectionLabel(income.filter((item) => selectedIncomeIds.includes(item.id)))} onClear={() => setSelectedIncomeIds([])} /></div> : null}
                {selectedIncomeIds.length > 0 && summarySelectedIncome.length < selectedIncomeIds.length ? <p className="mb-4 text-[11px] leading-5 text-[var(--text-muted)]">{summarySelectedIncome.length} of {selectedIncomeIds.length} selected income entries match this month and the current filters.</p> : null}
                <IncomeSummary
                  categoryOptions={summaryIncomeCategoryOptions}
                  filters={incomeFilters}
                  frequencyOptions={summaryIncomeFrequencyOptions}
                  income={selectedIncomeIds.length ? summarySelectedIncome : summaryVisibleIncome}
                  labelOptions={summaryIncomeLabelOptions}
                  month={anchorDate}
                  onChangeFilters={setIncomeFilters}
                  onMoveMonth={handleMoveSummaryMonth}
                />
              </section>
            ) : null}

            {incomeView === "Details" ? (
              <section
                id="income-details-panel"
                aria-labelledby="income-details-tab"
                role="tabpanel"
                className="grid gap-6"
              >
                <IncomeControls
                  categoryOptions={incomeCategoryOptions}
                  filters={incomeFilters}
                  frequencyOptions={incomeFrequencyOptions}
                  labelOptions={incomeLabelOptions}
                  period={period}
                  periodOptions={availableIncomePeriodOptions}
                  selectedPeriodOptionId={selectedIncomePeriodOption?.id ?? null}
                  sortOption={incomeSortOption}
                  onChangeFilters={setIncomeFilters}
                  onChangePeriod={handleChangeIncomePeriod}
                  onChangePeriodOption={handleChangeIncomePeriodOption}
                  onChangeSort={setIncomeSortOption}
                />

                <IncomeHistory
                  income={visibleIncome}
                  filters={incomeFilters}
                  unfilteredCount={periodIncome.length}
                  selectedIncomeIds={selectedIncomeIds}
                  onAddIncome={handleOpenAddIncome}
                  onClearSelection={() => setSelectedIncomeIds([])}
                  onEditIncome={handleEditIncome}
                  onRemoveIncome={setIncomePendingDelete}
                  onSelectIncome={(id, additive) => setSelectedIncomeIds((current) => updateSelection(current, id, additive))}
                />

                <IncomeDetail income={selectedIncome} />
              </section>
            ) : null}
          </div>
        ) : null}

        {activeSection === "Budget" ? (
          <div className="grid gap-6">
          {budgetView === "Summary" ? (
          <section id="budget-summary-panel" aria-labelledby="budget-summary-tab" role="tabpanel" className="grid gap-6">
          {selectedBudgets.length ? <SelectionScope name={selectionLabel(selectedBudgets)} onClear={() => setSelectedBudgetIds([])} /> : null}
          <PlanningSummary
            label={selectedBudgets.length ? "Selected budgets spent" : "Total budget spent"}
            value={formatCurrency(sumBudgetsSpentAmount(expenses, budgetScope))}
            description={selectedBudgets.length ? selectionLabel(selectedBudgets) : `${budgets.length} ${budgets.length === 1 ? "budget" : "budgets"} across all periods`}
            metrics={[
              { label: selectedBudgets.length ? "Selected amount planned" : "Total planned", value: formatCurrency(sumBudgetPlannedAmounts(budgetScope)), detail: selectedBudgets.length ? "For selected budgets" : "Across all budgets" },
              { label: "Budgets", value: String(budgetScope.length), detail: selectedBudgets.length ? "Selected" : "Across all periods" },
            ]}
          />
          <BudgetProgress entries={selectedBudgets.length ? selectedBudgets.map((budget) => ({ id: budget.id, name: budget.name, planned: calculateBudgetPlannedAmount(budget), spent: sumBudgetSpentAmount(expenses, budget) })) : [{ id: "all", name: "All budgets", planned: totalPlannedAmount, spent: totalBudgetSpentAmount }]} />
          </section>
          ) : (
          <section id="budget-details-panel" aria-labelledby="budget-details-tab" role="tabpanel" className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
            <BudgetList
              budgets={budgets}
              selectedBudgetIds={selectedBudgetIds}
              onAddBudget={() => setIsAddBudgetOpen(true)}
              onSelectBudget={(id, additive) => setSelectedBudgetIds((current) => updateSelection(current, id, additive))}
              onClearSelection={() => setSelectedBudgetIds([])}
            />

            <aside className="min-w-0 space-y-6">
              <BudgetDetail
                budget={selectedBudget}
                expenses={expenses}
                onAddConcept={() => setIsAddConceptOpen(true)}
              />

            </aside>
          </section>
          )}
          </div>
        ) : null}

        {activeSection === "Goals" ? (
          <div className="grid gap-6">
          {goalView === "Summary" ? (
          <section id="goals-summary-panel" aria-labelledby="goals-summary-tab" role="tabpanel" className="grid gap-6">
          {selectedGoals.length ? <SelectionScope name={selectionLabel(selectedGoals)} onClear={() => setSelectedGoalIds([])} /> : null}
          <PlanningSummary
            label={selectedGoals.length ? "Saved for selected goals" : "Total saved for goals"}
            value={formatCurrency(scopedGoalSaved)}
            description={selectedGoals.length ? selectionLabel(selectedGoals) : `${goals.length} ${goals.length === 1 ? "goal" : "goals"} in your plan`}
            metrics={[
              { label: "Available", value: formatCurrency(scopedGoalAvailable), detail: "Saved after linked spending" },
              { label: "Spent", value: formatCurrency(scopedGoalSpent), detail: "Linked expenses" },
            ]}
          />
          <GoalProgress goals={selectedGoals} allGoals={goals} expenses={expenses} />
          </section>
          ) : (
          <section id="goals-details-panel" aria-labelledby="goals-details-tab" role="tabpanel" className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
            <GoalList
              expenses={expenses}
              goals={goals}
              selectedGoalIds={selectedGoalIds}
              onAddSavingForPlannedItem={handleOpenGoalSaving}
              onAddGoal={() => setIsAddGoalOpen(true)}
              onSelectGoal={(id, additive) => setSelectedGoalIds((current) => updateSelection(current, id, additive))}
              onClearSelection={() => setSelectedGoalIds([])}
            />

            <aside className="min-w-0 space-y-6">
              <GoalDetail
                expenses={expenses}
                goal={selectedGoal}
                onAddPlannedItem={() => setIsAddPlannedItemOpen(true)}
                onAddSaving={() => {
                  if (selectedGoal) {
                    handleOpenGoalSaving(selectedGoal.id);
                  }
                }}
                onCompleteGoal={handleCompleteGoal}
              />

            </aside>
          </section>
          )}
          </div>
        ) : null}
      </div>

      {activeSection === "Expenses" && isAddExpenseOpen ? (
        <ExpenseForm
          budgets={budgets}
          expense={editingExpense ?? undefined}
          goals={goals}
          mode={editingExpense ? "edit" : "add"}
          today={today}
          onCancel={() => {
            setIsAddExpenseOpen(false);
            setEditingExpenseId(null);
          }}
          onSaveExpense={handleSaveExpense}
        />
      ) : null}

      {activeSection === "Income" && isIncomeFormOpen ? (
        <IncomeForm
          income={editingIncome ?? undefined}
          today={today}
          onCancel={() => {
            setIsIncomeFormOpen(false);
            setEditingIncomeId(null);
          }}
          onSaveIncome={handleSaveIncome}
        />
      ) : null}

      {activeSection === "Budget" && isAddBudgetOpen ? (
        <BudgetForm
          today={today}
          onAddBudget={handleAddBudget}
          onCancel={() => setIsAddBudgetOpen(false)}
        />
      ) : null}

      {activeSection === "Budget" && selectedBudget && isAddConceptOpen ? (
        <ConceptForm
          budgetName={selectedBudget.name}
          onAddConcept={handleAddConcept}
          onCancel={() => setIsAddConceptOpen(false)}
        />
      ) : null}

      {activeSection === "Goals" && isAddGoalOpen ? (
        <GoalForm
          onAddGoal={handleAddGoal}
          onCancel={() => setIsAddGoalOpen(false)}
        />
      ) : null}

      {activeSection === "Goals" && selectedGoal && isAddPlannedItemOpen ? (
        <GoalPlannedItemForm
          goalName={selectedGoal.name}
          onAddPlannedItem={handleAddPlannedItem}
          onCancel={() => setIsAddPlannedItemOpen(false)}
        />
      ) : null}

      {activeSection === "Goals" && selectedGoal && isAddSavingOpen ? (
        <GoalSavingForm
          goalName={selectedGoal.name}
          plannedItemId={savingPlannedItemId ?? undefined}
          plannedItemName={selectedSavingPlannedItem?.concept}
          today={today}
          onAddSaving={handleAddSaving}
          onCancel={() => {
            setIsAddSavingOpen(false);
            setSavingPlannedItemId(null);
          }}
        />
      ) : null}

      {expensePendingDelete ? (
        <ConfirmDeleteDialog
          itemName={expensePendingDelete.name}
          onCancel={() => setExpensePendingDelete(null)}
          onConfirm={handleConfirmDeleteExpense}
        />
      ) : null}

      {incomePendingDelete ? (
        <ConfirmDeleteDialog
          itemName={incomePendingDelete.name}
          itemType="income"
          onCancel={() => setIncomePendingDelete(null)}
          onConfirm={handleConfirmDeleteIncome}
        />
      ) : null}
    </AppShell>
  );
}
