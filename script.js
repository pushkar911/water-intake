// DOM elements
const goalInput = document.getElementById('goal-input');
const setGoalBtn = document.getElementById('set-goal-btn');
const currentGoalDisplay = document.getElementById('current-goal');
const intakeInput = document.getElementById('intake-input');
const addIntakeBtn = document.getElementById('add-intake-btn');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const chartCanvas = document.getElementById('intake-chart');

// Data
let dailyGoal = 0;
let totalIntake = 0;
let intakeHistory = []; // Array of {time: timestamp, amount: ml}

// Load data from localStorage
function loadData() {
    const savedGoal = localStorage.getItem('waterGoal');
    const savedIntake = localStorage.getItem('totalIntake');
    const savedHistory = localStorage.getItem('intakeHistory');

    if (savedGoal) {
        dailyGoal = parseInt(savedGoal);
        currentGoalDisplay.textContent = `Current Goal: ${dailyGoal} ml`;
        goalInput.value = dailyGoal;
    }

    if (savedIntake) {
        totalIntake = parseInt(savedIntake);
    }

    if (savedHistory) {
        intakeHistory = JSON.parse(savedHistory);
    }

    updateProgress();
    updateChart();
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('waterGoal', dailyGoal);
    localStorage.setItem('totalIntake', totalIntake);
    localStorage.setItem('intakeHistory', JSON.stringify(intakeHistory));
}

// Set goal
setGoalBtn.addEventListener('click', () => {
    const goal = parseInt(goalInput.value);
    if (goal > 0) {
        dailyGoal = goal;
        currentGoalDisplay.textContent = `Current Goal: ${dailyGoal} ml`;
        saveData();
        updateProgress();
    } else {
        alert('Please enter a valid goal greater than 0.');
    }
});

// Add intake
addIntakeBtn.addEventListener('click', () => {
    const amount = parseInt(intakeInput.value);
    if (amount > 0) {
        totalIntake += amount;
        intakeHistory.push({
            time: new Date().toLocaleTimeString(),
            amount: amount
        });
        intakeInput.value = '';
        saveData();
        updateProgress();
        updateChart();
    } else {
        alert('Please enter a valid amount greater than 0.');
    }
});

// Update progress bar and text
function updateProgress() {
    if (dailyGoal > 0) {
        const percentage = Math.min((totalIntake / dailyGoal) * 100, 100);
        progressFill.style.width = `${percentage}%`;
        progressText.textContent = `${totalIntake} / ${dailyGoal} ml`;
    } else {
        progressFill.style.width = '0%';
        progressText.textContent = '0 / 0 ml';
    }
}

// Update chart
function updateChart() {
    const ctx = chartCanvas.getContext('2d');

    // Calculate cumulative intake over time
    const labels = [];
    const data = [];
    let cumulative = 0;

    intakeHistory.forEach(entry => {
        cumulative += entry.amount;
        labels.push(entry.time);
        data.push(cumulative);
    });

    // Destroy existing chart if it exists
    if (window.intakeChart) {
        window.intakeChart.destroy();
    }

    window.intakeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Cumulative Intake (ml)',
                data: data,
                borderColor: '#1976d2',
                backgroundColor: 'rgba(25, 118, 210, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Milliliters'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Time'
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
}

// Initialize
loadData();
