export function calculateTotalIncome(transactions) {
  return transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

export function calculateTotalExpense(transactions) {
  return transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

export function calculateCurrentBalance(transactions) {
  return calculateTotalIncome(transactions) - calculateTotalExpense(transactions);
}
