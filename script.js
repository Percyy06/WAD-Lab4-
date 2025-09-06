document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('regForm');
            const cardsContainer = document.getElementById('cards');
            const summaryTable = document.getElementById('summaryTable');
            const liveRegion = document.getElementById('live');
            const emptyCards = document.getElementById('empty-cards');
            
            
            let students = [];
            
            
            if (localStorage.getItem('students')) {
                students = JSON.parse(localStorage.getItem('students'));
                students.forEach(student => renderStudent(student));
                updateEmptyStates();
            }
            
            
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                
                
                clearErrors();
                
                
                const isValid = validateForm();
                
                if (isValid) {
                    
                    const formData = new FormData(form);
                    const interests = [];
                    
                    
                    form.querySelectorAll('input[name="interests"]:checked').forEach(checkbox => {
                        interests.push(checkbox.value);
                    });
                    
                    const student = {
                        id: Date.now(), 
                        firstName: formData.get('firstName'),
                        lastName: formData.get('lastName'),
                        email: formData.get('email'),
                        programme: formData.get('programme'),
                        year: formData.get('year'),
                        interests: interests,
                        photo: formData.get('photo') || 'https://placehold.co/400x300?text=Student+Photo'
                    };
                    
                    
                    students.push(student);
                    
                    
                    localStorage.setItem('students', JSON.stringify(students));
                    
                    
                    renderStudent(student);
                    
                    
                    updateEmptyStates();
                    
                    
                    liveRegion.textContent = `Student ${student.firstName} ${student.lastName} added successfully.`;
                    
                    
                    form.reset();
                } else {
                    liveRegion.textContent = 'Please fix the errors before submitting.';
                }
            });
            
            
            function validateForm() {
                let isValid = true;
                
                
                const firstName = document.getElementById('firstName');
                if (!firstName.value.trim()) {
                    showError('firstName', 'First name is required.');
                    isValid = false;
                }
                
                
                const lastName = document.getElementById('lastName');
                if (!lastName.value.trim()) {
                    showError('lastName', 'Last name is required.');
                    isValid = false;
                }
                
                
                const email = document.getElementById('email');
                if (!email.value.trim()) {
                    showError('email', 'Email is required.');
                    isValid = false;
                } else if (!validateEmail(email.value)) {
                    showError('email', 'Please enter a valid email address.');
                    isValid = false;
                }
                
                
                const programme = document.getElementById('programme');
                if (!programme.value) {
                    showError('programme', 'Please select a programme.');
                    isValid = false;
                }
                
                
                const yearSelected = document.querySelector('input[name="year"]:checked');
                if (!yearSelected) {
                    showError('year', 'Please select a year of study.');
                    isValid = false;
                }
                
                return isValid;
            }
            
            
            function validateEmail(email) {
                const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return re.test(email);
            }
            
            
            function showError(fieldId, message) {
                const errorElement = document.getElementById(`err-${fieldId}`);
                errorElement.textContent = message;
                
                
                const field = document.getElementById(fieldId);
                field.style.borderColor = 'var(--error-red)';
            }
            
            
            function clearErrors() {
                const errorElements = document.querySelectorAll('.error');
                errorElements.forEach(element => {
                    element.textContent = '';
                });
                
                
                const fields = document.querySelectorAll('input, select');
                fields.forEach(field => {
                    field.style.borderColor = '';
                });
            }
            
            
            function renderStudent(student) {
                
                if (emptyCards) {
                    emptyCards.style.display = 'none';
                }
                
                
                const card = document.createElement('div');
                card.className = 'card-person';
                card.dataset.id = student.id;
                
                card.innerHTML = `
                    <img src="${student.photo}" alt="Photo of ${student.firstName} ${student.lastName}">
                    <div class="card-content">
                        <h3>${student.firstName} ${student.lastName}</h3>
                        <p><span class="badge">${student.programme}</span> <span class="badge">Year ${student.year}</span></p>
                        <p>${student.email}</p>
                        ${student.interests.length ? `
                            <div class="interests-list">
                                <strong>Interests:</strong> ${student.interests.join(', ')}
                            </div>
                        ` : ''}
                        <button class="remove-btn" onclick="removeStudent(${student.id})">Remove</button>
                    </div>
                `;
                
                cardsContainer.prepend(card);
                
                
                let tableBody = document.getElementById('summaryTable');
                let existingRow = document.querySelector(`tr[data-id="${student.id}"]`);
                
                if (existingRow) {
                    
                    existingRow.innerHTML = `
                        <td>${student.firstName} ${student.lastName}</td>
                        <td>${student.programme}</td>
                        <td>Year ${student.year}</td>
                        <td><button class="action-btn" onclick="removeStudent(${student.id})">Remove</button></td>
                    `;
                } else {
                    
                    if (tableBody.querySelector('.empty-state')) {
                        tableBody.innerHTML = '';
                    }
                    
                    
                    const row = document.createElement('tr');
                    row.dataset.id = student.id;
                    row.innerHTML = `
                        <td>${student.firstName} ${student.lastName}</td>
                        <td>${student.programme}</td>
                        <td>Year ${student.year}</td>
                        <td><button class="action-btn" onclick="removeStudent(${student.id})">Remove</button></td>
                    `;
                    tableBody.prepend(row);
                }
            }
            
            
            window.removeStudent = function(id) {
                
                students = students.filter(student => student.id !== id);
                
                
                localStorage.setItem('students', JSON.stringify(students));
                
                
                const card = document.querySelector(`.card-person[data-id="${id}"]`);
                if (card) card.remove();
                
                const row = document.querySelector(`tr[data-id="${id}"]`);
                if (row) row.remove();
                
                
                updateEmptyStates();
                
                
                liveRegion.textContent = 'Student removed successfully.';
            };
            
            
            function updateEmptyStates() {
                
                if (cardsContainer.children.length === 0 || 
                    (cardsContainer.children.length === 1 && cardsContainer.querySelector('.empty-state'))) {
                    if (!cardsContainer.querySelector('.empty-state')) {
                        const emptyMsg = document.createElement('div');
                        emptyMsg.className = 'empty-state';
                        emptyMsg.innerHTML = '<p>No student profiles yet. Register above to create one.</p>';
                        cardsContainer.appendChild(emptyMsg);
                    }
                }
                
                
                if (summaryTable.children.length === 0) {
                    const emptyRow = document.createElement('tr');
                    emptyRow.innerHTML = '<td colspan="4" class="empty-state">No students registered yet.</td>';
                    summaryTable.appendChild(emptyRow);
                }
            }
        });