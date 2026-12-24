// The figures of Egyptian payroll law the HR demo works with, in one place: change them here when the law changes.
// Labour Law 14 of 2025 (articles 2, 113 and 143), Social Insurance Law 148 of 2019, Income Tax Law 91 of 2005.
// Only the Labour Law was read again, on 24 December 2026. The insurance and tax rates still need an accountant's check.
export const law = {
  monthDays: 30,
  employeeInsurance: 0.11,
  companyInsurance: 0.1875,
  // the most a company may deduct as penalties in one month, in days of basic wage
  maxPenaltyDays: 5,
  // the most that can be taken for an advance, as a share of the wage after insurance
  maxAdvanceShare: 0.1,
  // the 20% and 22.5% bands of the salary tax, by month: the only ones the sample wages reach
  tax: { from: 10197, base: 851.9, rate: 0.2, upperFrom: 18333.33, upperExtraRate: 0.025 },
};

export const salaryTax = (taxable) =>
  law.tax.base + law.tax.rate * (taxable - law.tax.from) + law.tax.upperExtraRate * Math.max(0, taxable - law.tax.upperFrom);
