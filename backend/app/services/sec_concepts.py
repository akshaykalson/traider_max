from dataclasses import dataclass


@dataclass(frozen=True)
class ConceptSpec:
    code: str
    label: str
    statement: str
    unit: str
    aliases: tuple[str, ...]
    duration: bool


SEC_CONCEPTS = (
    ConceptSpec(
        "revenue",
        "Revenue",
        "income",
        "USD",
        (
            "RevenueFromContractWithCustomerExcludingAssessedTax",
            "SalesRevenueNet",
            "Revenues",
        ),
        True,
    ),
    ConceptSpec("cost_of_revenue", "Cost of revenue", "income", "USD", ("CostOfRevenue", "CostOfGoodsAndServicesSold"), True),
    ConceptSpec("gross_profit", "Gross profit", "income", "USD", ("GrossProfit",), True),
    ConceptSpec("operating_income", "Operating income", "income", "USD", ("OperatingIncomeLoss",), True),
    ConceptSpec(
        "pretax_income",
        "Income before tax",
        "income",
        "USD",
        (
            "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
            "IncomeLossFromContinuingOperationsBeforeIncomeTaxesMinorityInterestAndIncomeLossFromEquityMethodInvestments",
        ),
        True,
    ),
    ConceptSpec("income_tax", "Income tax expense", "income", "USD", ("IncomeTaxExpenseBenefit",), True),
    ConceptSpec("net_income", "Net income", "income", "USD", ("NetIncomeLoss", "ProfitLoss"), True),
    ConceptSpec("diluted_eps", "Diluted EPS", "income", "USD/shares", ("EarningsPerShareDiluted",), True),
    ConceptSpec(
        "diluted_shares",
        "Diluted weighted average shares",
        "income",
        "shares",
        ("WeightedAverageNumberOfDilutedSharesOutstanding",),
        True,
    ),
    ConceptSpec(
        "interest_expense",
        "Interest expense",
        "income",
        "USD",
        ("InterestExpenseNonoperating", "InterestExpenseNonOperating", "InterestExpense"),
        True,
    ),
    ConceptSpec(
        "depreciation_amortization",
        "Depreciation and amortization",
        "cash_flow",
        "USD",
        (
            "DepreciationDepletionAndAmortization",
            "DepreciationDepletionAndAmortizationPropertyPlantAndEquipment",
            "Depreciation",
        ),
        True,
    ),
    ConceptSpec(
        "cash",
        "Cash and cash equivalents",
        "balance_sheet",
        "USD",
        ("CashAndCashEquivalentsAtCarryingValue",),
        False,
    ),
    ConceptSpec("current_assets", "Current assets", "balance_sheet", "USD", ("AssetsCurrent",), False),
    ConceptSpec("inventory", "Inventory", "balance_sheet", "USD", ("InventoryNet",), False),
    ConceptSpec("total_assets", "Total assets", "balance_sheet", "USD", ("Assets",), False),
    ConceptSpec("current_liabilities", "Current liabilities", "balance_sheet", "USD", ("LiabilitiesCurrent",), False),
    ConceptSpec("total_liabilities", "Total liabilities", "balance_sheet", "USD", ("Liabilities",), False),
    ConceptSpec(
        "equity",
        "Stockholders' equity",
        "balance_sheet",
        "USD",
        (
            "StockholdersEquity",
            "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest",
        ),
        False,
    ),
    ConceptSpec(
        "reported_total_debt",
        "Reported total debt",
        "balance_sheet",
        "USD",
        ("LongTermDebt", "DebtAndFinanceLeaseObligations"),
        False,
    ),
    ConceptSpec(
        "short_term_borrowings",
        "Short-term borrowings",
        "balance_sheet",
        "USD",
        ("ShortTermBorrowings", "ShortTermDebtCurrent"),
        False,
    ),
    ConceptSpec(
        "long_term_debt_current",
        "Current portion of long-term debt",
        "balance_sheet",
        "USD",
        ("LongTermDebtCurrent", "LongTermDebtAndFinanceLeaseObligationsCurrent"),
        False,
    ),
    ConceptSpec(
        "long_term_debt_noncurrent",
        "Long-term debt",
        "balance_sheet",
        "USD",
        ("LongTermDebtNoncurrent", "LongTermDebtAndFinanceLeaseObligationsNoncurrent"),
        False,
    ),
    ConceptSpec(
        "operating_cash_flow",
        "Operating cash flow",
        "cash_flow",
        "USD",
        ("NetCashProvidedByUsedInOperatingActivities",),
        True,
    ),
    ConceptSpec(
        "investing_cash_flow",
        "Investing cash flow",
        "cash_flow",
        "USD",
        ("NetCashProvidedByUsedInInvestingActivities",),
        True,
    ),
    ConceptSpec(
        "financing_cash_flow",
        "Financing cash flow",
        "cash_flow",
        "USD",
        ("NetCashProvidedByUsedInFinancingActivities",),
        True,
    ),
    ConceptSpec(
        "capital_expenditure",
        "Capital expenditure",
        "cash_flow",
        "USD",
        ("PaymentsToAcquirePropertyPlantAndEquipment",),
        True,
    ),
)


CONCEPT_LABELS = {spec.code: spec.label for spec in SEC_CONCEPTS}
