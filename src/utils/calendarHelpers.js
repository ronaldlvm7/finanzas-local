
// Helper to check if a recurring expense is paid in a given month
const isRecurringPaid = (recurringId, monthStart, transactions) => {
    if (!transactions) return false;
    const end = new Date(monthStart);
    end.setMonth(end.getMonth() + 1);

    return transactions.some(t =>
        t.relatedRecurringId === recurringId &&
        new Date(t.date) >= monthStart &&
        new Date(t.date) < end
    );
};
