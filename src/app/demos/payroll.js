// The payroll arithmetic of the HR demo: sample people, wages and attendance days, and the payslips worked out from them
import { law, salaryTax } from "./payroll-law.js";

export const transport = 600;
// this sample company insures its people on 70% of the basic wage
const insuredShareOfBasic = 0.7;

// [site, basic wage, advance instalment]
export const staff = [
  ["op", 17600, 500],
  ["op", 10400, 500],
  ["sa", 12400, 0],
  ["te", 21000, 0],
  ["te", 15200, 0],
  ["hr", 13800, 0],
  ["op", 11200, 0],
  ["sa", 16300, 0],
  ["sa", 12000, 700],
  ["fi", 18900, 0],
  ["op", 12900, 0],
  ["fi", 14500, 0],
];

// [employee, month (0 = January), day, what happened, minutes late, days deducted]
const attendance = [
  [0, 9, 27, "punch", 0, 0],
  [0, 10, 4, "punch", 0, 0.25],
  [0, 10, 12, "punch", 0, 0.25],
  [0, 10, 23, "absent", 0, 1],
  [1, 10, 10, "late", 22, 0],
  [1, 10, 17, "perm", 0, 0],
  [2, 10, 1, "late", 45, 0],
  [2, 10, 17, "late", 40, 0.25],
  [3, 9, 28, "late", 20, 0],
  [3, 10, 4, "late", 25, 0.25],
  [3, 10, 16, "late", 40, 0.5],
  [4, 10, 3, "punch", 0, 0],
  [4, 10, 10, "late", 22, 0],
  [4, 10, 18, "perm", 0, 0],
  [4, 10, 24, "punch", 0, 0.25],
  [5, 10, 2, "late", 40, 0],
  [5, 10, 9, "perm", 0, 0],
  [5, 10, 15, "late", 45, 0],
  [6, 10, 5, "punch", 0, 0],
  [6, 10, 8, "late", 27, 0],
  [6, 10, 15, "late", 40, 0.25],
  [6, 10, 18, "punch", 0, 0.25],
  [7, 10, 5, "late", 22, 0],
  [7, 10, 8, "punch", 0, 0],
  [7, 10, 11, "punch", 0, 0.25],
  [7, 10, 19, "absent", 0, 1],
  [8, 9, 28, "late", 40, 0],
  [8, 10, 2, "punch", 0, 0],
  [8, 10, 19, "punch", 0, 0.25],
  [8, 10, 23, "absent", 0, 1],
  [8, 10, 24, "punch", 0, 0.25],
  [9, 10, 3, "perm", 0, 0],
  [9, 10, 17, "perm", 0, 0],
  [10, 10, 2, "late", 27, 0],
  [10, 10, 12, "late", 40, 0.25],
  [11, 10, 3, "late", 22, 0],
  [11, 10, 11, "punch", 0, 0],
];

// fresh rows for each opening of the demo; nth counts the employee's cases of the same kind so far
export const attendanceDays = () =>
  attendance.map(([who, m, d, kind, late, ded], i, all) => ({
    who,
    m,
    d,
    kind,
    late,
    ded,
    nth: all.slice(0, i + 1).filter((r) => r[0] === who && r[3] === kind).length,
  }));

const cents = (value) => Math.round(value * 100) / 100;
export const sum = (list, valueOf) => list.reduce((total, row) => total + valueOf(row), 0);
export const daysDeducted = (days, employee) =>
  sum(
    days.filter((row) => row.who === employee),
    (row) => row.ded,
  );

export const payslips = (days) =>
  staff.map(([site, basic, advance], i) => {
    const gross = basic + transport;
    const insured = 100 * Math.round((insuredShareOfBasic * basic) / 100);
    const insurance = cents(law.employeeInsurance * insured);
    // absence and lateness are two lines on the payslip, each rounded on its own as in the system
    const dayWage = basic / law.monthDays;
    const cost = (absent) => cents(dayWage * daysDeducted(days.filter((row) => (row.kind === "absent") === absent), i));
    const off = cost(true) + cost(false);
    const taxable = gross - insurance - off;
    return {
      i,
      site,
      basic,
      gross,
      insured,
      insurance,
      off,
      advance,
      tax: cents(salaryTax(taxable)),
      company: cents(law.companyInsurance * insured),
      net: cents(taxable - advance),
      cuts: days.filter((row) => row.who === i && row.ded).map((row) => ({ ...row })),
    };
  });
