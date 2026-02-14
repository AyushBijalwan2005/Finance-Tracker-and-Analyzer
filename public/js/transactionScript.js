 function openAddModal() {
            document.getElementById('addModal').style.display = 'flex';
        }

        function closeAddModal() {
            document.getElementById('addModal').style.display = 'none';
        }

        // Close modal when clicking outside
        window.onclick = function(event) {
            const modal = document.getElementById('addModal');
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        }

        // Pagination variables
        let currentPage = 1;
        const itemsPerPage = 10;
        let filteredRows = [];

        // Search and filter functionality
        document.getElementById('searchInput').addEventListener('input', filterTransactions);
        document.getElementById('filterType').addEventListener('change', filterTransactions);
        document.getElementById('filterCategory').addEventListener('change', filterTransactions);
        document.getElementById('filterBank').addEventListener('change', filterTransactions);
        document.getElementById('filterMonth').addEventListener('change', filterTransactions);

        function filterTransactions() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const filterType = document.getElementById('filterType').value;
            const filterCategory = document.getElementById('filterCategory').value;
            const filterBank = document.getElementById('filterBank').value.toLowerCase();
            const filterMonth = document.getElementById('filterMonth').value;
            const rows = document.querySelectorAll('.transaction-row');

            filteredRows = [];
            rows.forEach(row => {
                const description = row.cells[1].textContent.toLowerCase();
                const category = row.cells[2].textContent.toLowerCase();
                const bank = row.cells[3].textContent.toLowerCase();
                const amount = row.cells[4].textContent;
                const type = row.cells[5].textContent.toLowerCase();
                const dateStr = row.cells[0].textContent;

                const matchesSearch = description.includes(searchTerm) || category.includes(searchTerm);
                const matchesType = filterType === 'all' || type.includes(filterType);
                const matchesCategory = filterCategory === 'all' || category.includes(filterCategory);
                const matchesBank = filterBank === 'all' || bank.includes(filterBank);
                
                // Month filter: compare YYYY-MM format
                let matchesMonth = true;
                if (filterMonth) {
                    const [year, month] = filterMonth.split('-');
                    const [dateYear, dateMonth, dateDay] = dateStr.split('-');
                    matchesMonth = `${dateYear}-${dateMonth}` === `${year}-${month}`;
                }

                if (matchesSearch && matchesType && matchesCategory && matchesBank && matchesMonth) {
                    filteredRows.push(row);
                }
            });

            // Reset to first page when filtering
            currentPage = 1;
            displayPage(currentPage);
        }

        function displayPage(page) {
            const startIndex = (page - 1) * itemsPerPage;
            const endIndex = startIndex + itemsPerPage;

            // Hide all rows
            document.querySelectorAll('.transaction-row').forEach(row => {
                row.style.display = 'none';
            });

            // Show only rows for current page
            filteredRows.slice(startIndex, endIndex).forEach(row => {
                row.style.display = '';
            });

            // Update pagination info
            const totalItems = filteredRows.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage);
            const showingFrom = totalItems === 0 ? 0 : startIndex + 1;
            const showingTo = Math.min(endIndex, totalItems);

            document.getElementById('paginationInfo').textContent = `Showing ${showingFrom}-${showingTo} of ${totalItems}`;

            // Update pagination buttons
            updatePaginationButtons(totalPages, page);
        }

        function updatePaginationButtons(totalPages, currentPageNum) {
            const prevBtn = document.getElementById('prevBtn');
            const nextBtn = document.getElementById('nextBtn');
            const pageNumbers = document.getElementById('pageNumbers');

            // Update previous button
            prevBtn.disabled = currentPageNum === 1;

            // Update next button
            nextBtn.disabled = currentPageNum === totalPages || totalPages === 0;

            // Create page number buttons
            pageNumbers.innerHTML = '';

            // Show first page
            if (totalPages > 0) {
                const btn1 = createPageButton(1, currentPageNum === 1);
                pageNumbers.appendChild(btn1);
            }

            // Show middle pages with ellipsis
            if (totalPages > 4) {
                if (currentPageNum > 3) {
                    const ellipsis1 = document.createElement('span');
                    ellipsis1.textContent = '...';
                    ellipsis1.style.padding = '0 4px';
                    pageNumbers.appendChild(ellipsis1);
                }

                const start = Math.max(2, currentPageNum - 1);
                const end = Math.min(totalPages - 1, currentPageNum + 1);

                for (let i = start; i <= end; i++) {
                    const btn = createPageButton(i, i === currentPageNum);
                    pageNumbers.appendChild(btn);
                }

                if (currentPageNum < totalPages - 2) {
                    const ellipsis2 = document.createElement('span');
                    ellipsis2.textContent = '...';
                    ellipsis2.style.padding = '0 4px';
                    pageNumbers.appendChild(ellipsis2);
                }
            } else if (totalPages > 1) {
                for (let i = 2; i < totalPages; i++) {
                    const btn = createPageButton(i, i === currentPageNum);
                    pageNumbers.appendChild(btn);
                }
            }

            // Show last page
            if (totalPages > 1) {
                const btnLast = createPageButton(totalPages, currentPageNum === totalPages);
                pageNumbers.appendChild(btnLast);
            }
        }

        function createPageButton(pageNum, isActive) {
            const btn = document.createElement('button');
            btn.textContent = pageNum;
            btn.className = `page-btn number-btn ${isActive ? 'active' : ''}`;
            btn.onclick = () => goToPage(pageNum);
            btn.disabled = isActive;
            return btn;
        }

        function goToPage(page) {
            currentPage = page;
            displayPage(currentPage);
            // Scroll to top of table
            document.querySelector('.transactions-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function previousPage() {
            if (currentPage > 1) {
                goToPage(currentPage - 1);
            }
        }

        function nextPage() {
            const totalPages = Math.ceil(filteredRows.length / itemsPerPage);
            if (currentPage < totalPages) {
                goToPage(currentPage + 1);
            }
        }

        // Initialize pagination on page load
        document.addEventListener('DOMContentLoaded', () => {
            filterTransactions();
            attachActionListeners();
        });

        // Attach event listeners to action buttons
        function attachActionListeners() {
            // Edit buttons
            document.querySelectorAll('.icon-btn.edit').forEach(btn => {
                btn.onclick = function(e) {
                    e.stopPropagation();
                    const row = this.closest('tr');
                    editTransaction(row);
                };
            });

            // Delete buttons
            document.querySelectorAll('.icon-btn.delete').forEach(btn => {
                btn.onclick = function(e) {
                    e.stopPropagation();
                    const row = this.closest('tr');
                    deleteTransaction(row);
                };
            });
        }

        function editTransaction(row) {
            const date = row.cells[0].textContent;
            const description = row.cells[1].textContent;
            const category = row.cells[2].textContent.trim();
            const bank = row.cells[3].textContent.trim();
            const amount = row.cells[4].textContent.replace(/[+\-₹ ]/g, '');
            const type = row.cells[5].textContent.trim();

            // Store original description for backend matching
            document.getElementById('editModal').dataset.originalDate = date;
            document.getElementById('editModal').dataset.originalDescription = description;

            // Populate modal with transaction data
            document.getElementById('editDate').value = date;
            document.getElementById('editDescription').value = description;
            document.getElementById('editCategory').value = category.toLowerCase();
            document.getElementById('editBank').value = bank.toLowerCase();
            document.getElementById('editAmount').value = amount;
            document.getElementById('editType').value = type;

            // Show edit modal
            document.getElementById('editModal').style.display = 'flex';
        }

        function deleteTransaction(row) {
            const date = row.cells[0].textContent;
            const description = row.cells[1].textContent;
            const confirmDelete = confirm(`Delete transaction: ${date} - ${description}?`);
            if (confirmDelete) {
                // Send delete request to server
                const transactionData = {
                    date: date,
                    description: description
                };
                fetch('/delete-transaction', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(transactionData)
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        alert('Transaction deleted successfully');
                        location.reload();
                    } else {
                        alert('Error deleting transaction: ' + data.message);
                    }
                })
                .catch(err => {
                    alert('Error deleting transaction');
                    console.error(err);
                });
            }
        }

        function openEditModal() {
            document.getElementById('editModal').style.display = 'flex';
        }

        function closeEditModal() {
            document.getElementById('editModal').style.display = 'none';
        }