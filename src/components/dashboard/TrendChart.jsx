import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import styles from './TrendChart.module.css';

const TrendChart = () => {
    const transactions = useLiveQuery(() => db.transactions.toArray());

    // Get last 7 days of data
    const getLast7Days = () => {
        const days = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            days.push({
                date: date.toISOString().split('T')[0],
                label: date.toLocaleDateString('es-PE', { weekday: 'short' }).substring(0, 3),
                income: 0,
                expense: 0
            });
        }
        return days;
    };

    const weekData = getLast7Days();

    // Aggregate transactions by day
    transactions?.forEach(tx => {
        const txDate = new Date(tx.date).toISOString().split('T')[0];
        const dayData = weekData.find(d => d.date === txDate);
        if (dayData) {
            if (tx.type === 'income') {
                dayData.income += tx.amount;
            } else if (tx.type === 'expense') {
                dayData.expense += tx.amount;
            }
        }
    });

    // Calculate total balance for the week
    const totalIncome = weekData.reduce((sum, d) => sum + d.income, 0);
    const totalExpense = weekData.reduce((sum, d) => sum + d.expense, 0);
    const weekBalance = totalIncome - totalExpense;

    // Chart dimensions
    const width = 600;
    const height = 180;
    const padding = { top: 20, right: 20, bottom: 30, left: 20 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Find max value for scaling
    const maxValue = Math.max(
        ...weekData.map(d => Math.max(d.income, d.expense)),
        100 // Minimum scale
    );

    // Generate smooth curve path using quadratic bezier curves
    const generateSmoothPath = (data, key) => {
        if (data.length === 0) return '';

        const points = data.map((d, i) => {
            const x = padding.left + (i / (data.length - 1)) * chartWidth;
            const y = padding.top + chartHeight - (d[key] / maxValue) * chartHeight;
            return { x, y };
        });

        let path = `M ${points[0].x},${points[0].y}`;

        for (let i = 0; i < points.length - 1; i++) {
            const current = points[i];
            const next = points[i + 1];
            const controlX = (current.x + next.x) / 2;

            path += ` Q ${controlX},${current.y} ${controlX},${(current.y + next.y) / 2}`;
            path += ` Q ${controlX},${next.y} ${next.x},${next.y}`;
        }

        return path;
    };

    const incomePath = generateSmoothPath(weekData, 'income');
    const expensePath = generateSmoothPath(weekData, 'expense');

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>Balance de esta semana</h3>
                <div className={styles.balance}>
                    S/ {weekBalance.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
            </div>

            <div className={styles.chartWrapper}>
                <svg
                    className={styles.chart}
                    viewBox={`0 0 ${width} ${height}`}
                    preserveAspectRatio="xMidYMid meet"
                >
                    {/* Grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                        const y = padding.top + chartHeight * (1 - ratio);
                        return (
                            <line
                                key={i}
                                x1={padding.left}
                                y1={y}
                                x2={width - padding.right}
                                y2={y}
                                stroke="var(--bg-tertiary)"
                                strokeWidth="1"
                                opacity="0.3"
                            />
                        );
                    })}

                    {/* Income line */}
                    <path
                        d={incomePath}
                        fill="none"
                        stroke="var(--accent-success)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Expense line */}
                    <path
                        d={expensePath}
                        fill="none"
                        stroke="var(--accent-danger)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Data points for income */}
                    {weekData.map((d, i) => {
                        const x = padding.left + (i / (weekData.length - 1)) * chartWidth;
                        const y = padding.top + chartHeight - (d.income / maxValue) * chartHeight;
                        return d.income > 0 ? (
                            <circle
                                key={`income-${i}`}
                                cx={x}
                                cy={y}
                                r="4"
                                fill="var(--accent-success)"
                            />
                        ) : null;
                    })}

                    {/* Data points for expense */}
                    {weekData.map((d, i) => {
                        const x = padding.left + (i / (weekData.length - 1)) * chartWidth;
                        const y = padding.top + chartHeight - (d.expense / maxValue) * chartHeight;
                        return d.expense > 0 ? (
                            <circle
                                key={`expense-${i}`}
                                cx={x}
                                cy={y}
                                r="4"
                                fill="var(--accent-danger)"
                            />
                        ) : null;
                    })}

                    {/* Day labels */}
                    {weekData.map((d, i) => {
                        const x = padding.left + (i / (weekData.length - 1)) * chartWidth;
                        return (
                            <text
                                key={`label-${i}`}
                                x={x}
                                y={height - 5}
                                textAnchor="middle"
                                fill="var(--text-secondary)"
                                fontSize="11"
                            >
                                {d.label}
                            </text>
                        );
                    })}
                </svg>
            </div>

            {/* Legend */}
            <div className={styles.legend}>
                <div className={styles.legendItem}>
                    <div className={`${styles.legendDot} ${styles.income}`}></div>
                    <span>Ingresos</span>
                </div>
                <div className={styles.legendItem}>
                    <div className={`${styles.legendDot} ${styles.expense}`}></div>
                    <span>Egresos</span>
                </div>
            </div>
        </div>
    );
};

export default TrendChart;
