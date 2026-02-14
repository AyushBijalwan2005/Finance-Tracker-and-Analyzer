document.addEventListener('DOMContentLoaded', function() {
    const result=window.reportData;
    const income=result.income;
    const expense= result.expense;
    const debitArr= result.debitArr;
    const creditArr= result.creditArr;
    Chart.defaults.font.family = 'Lato';
    Chart.defaults.font.size = 18;
    
    // Store chart instances globally
    window.chartInstances = {};
    
    window.showChart = function(chartType) {
        // Prevent page jump - smooth scroll to charts section
        document.querySelector('.charts-section').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest' 
        });
        
        // Update active tab (fix event.target issue)
        const tabs = document.querySelectorAll('.nav-tab');
        tabs.forEach(tab => tab.classList.remove('active'));
        document.querySelector(`button[onclick*="${chartType}"]`).classList.add('active');
        // event.target.classList.add('active');
        
        // Hide all containers first
        document.querySelectorAll('.chart-container').forEach((container, index) => {
            container.style.display = 'none';
        });
        
        let targetContainer, chartId, createFunction;
        
        // Map chart type to container/chart
        if (chartType === 'incomeExpense') {
            targetContainer = document.querySelector('.chart-container:nth-child(1)');
            chartId = 'incomeExpenseChart';
            createFunction = createIncomeExpenseChart;
        } else if (chartType === 'expenseCategoryChart') {
            targetContainer = document.querySelector('.chart-container:nth-child(2)');
            chartId = 'expenseCategoryChart';
            createFunction = createExpenseCategoryChart;
        } else if (chartType === 'incomeCategoryChart') {
            targetContainer = document.querySelector('.chart-container:nth-child(3)');
            chartId = 'incomeCategoryChart';
            createFunction = createIncomeCategoryChart;
        }
        
        // Show container + create chart
        targetContainer.style.display = 'flex';
        createFunction();
    };
    
    // Chart creation functions (destroy old charts first)
    function createIncomeExpenseChart() {
        destroyChart('incomeExpenseChart');
        const ctx = document.getElementById('incomeExpenseChart').getContext('2d');
        window.chartInstances['incomeExpenseChart'] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ["Credit", "Debit"],
                datasets: [{
                    data: [income, expense],
                    backgroundColor: ["rgb(0,128,0)", "rgb(128,0,0)"],
                    borderWidth: 1,
                    borderColor: "#777",
                    hoverBorderWidth: 3,
                    hoverBorderColor: "#000"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                layout: {
                    padding: 20 // Extra padding keeps chart centered
                },
                plugins: {
                    title: {
                        display: true,
                        text: "Expenses and Credits Chart",
                        font: { size: 25, weight: "bold" }
                    },
                    legend: {
                        display: true,
                        position: "top",
                        labels: { color: "#000" }
                    }
                }
            }
        });
    }
    function Category(list){
        let  arr=[];
        for(let el of list){
            arr.push(el._id.category);
        }
        console.log(arr)
        return arr;
    }
     function Amount(list){
        let arr=[];
        for(let el of list){
            arr.push(el.total);
        }
        console.log(arr)
        return arr;
    }
    function createExpenseCategoryChart() {
        destroyChart('expenseCategoryChart');
        const ctx = document.getElementById('expenseCategoryChart').getContext('2d');
        window.chartInstances['expenseCategoryChart'] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels:Category(debitArr),
                datasets: [{
                    data: Amount(debitArr),
                    backgroundColor: ["#FF7043", "#42A5F5", "#AB47BC", "#66BB6A", "#BDBDBD"],
                    borderWidth: 1,
                    hoverBorderWidth: 3,
                    hoverBorderColor: "#000"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                layout: { padding: 20 },
                plugins: {
                    title: {
                        display: true,
                        text: "Category Wise Expenses",
                        font: { size: 25, weight: "bold" }
                    },
                    legend: { display: true, position: "top", labels: { color: "#000" } }
                }
            }
        });
    }

    function createIncomeCategoryChart() {
        destroyChart('incomeCategoryChart');
        const ctx = document.getElementById('incomeCategoryChart').getContext('2d');
        window.chartInstances['incomeCategoryChart'] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Category(creditArr),
                datasets: [{
                    data: Amount(creditArr),
                    backgroundColor: ["#2E7D32", "#81C784"],
                    borderWidth: 1,
                    hoverBorderWidth: 3,
                    hoverBorderColor: "#000"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                layout: { padding: 20 },
                plugins: {
                    title: {
                        display: true,
                        text: "Category Wise Income",
                        font: { size: 25, weight: "bold" }
                    },
                    legend: { display: true, position: "top", labels: { color: "#000" } }
                }
            }
        });
    }
    
    function destroyChart(chartId) {
        if (window.chartInstances[chartId]) {
            window.chartInstances[chartId].destroy();
            delete window.chartInstances[chartId];
        }
    }
    
    // Load first chart
    setTimeout(() => showChart('incomeExpense'), 100);
});

// Alert dismiss functionality
function dismissAlert(alertId) {
    const alert = document.getElementById(alertId);
    if (alert) {
        alert.classList.add('alert-dismiss');
        setTimeout(() => {
            alert.remove();
        }, 300);
    }
}

// Auto-dismiss alerts after 5 seconds
document.addEventListener('DOMContentLoaded', function() {
    const successAlerts = document.querySelectorAll('.alert-success');
    successAlerts.forEach(alert => {
        setTimeout(() => {
            if (alert && alert.parentElement) {
                alert.classList.add('alert-dismiss');
                setTimeout(() => {
                    alert.remove();
                }, 300);
            }
        }, 5000); // 5 seconds
    });
});

// ========== SIDEBAR TOGGLE ==========
document.addEventListener('DOMContentLoaded', function() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebarToggle.classList.toggle('active');
            sidebar.classList.toggle('show');
        });
        
        // Close sidebar when clicking on a nav link (mobile)
        const navLinks = sidebar.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 992) {
                    sidebarToggle.classList.remove('active');
                    sidebar.classList.remove('show');
                }
            });
        });
        
        // Close sidebar when clicking outside of it
        document.addEventListener('click', function(event) {
            const isClickInside = sidebar.contains(event.target) || sidebarToggle.contains(event.target);
            if (!isClickInside && sidebar.classList.contains('show')) {
                sidebarToggle.classList.remove('active');
                sidebar.classList.remove('show');
            }
        });
    }
});

