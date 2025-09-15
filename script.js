document.addEventListener('DOMContentLoaded', () => {
    // --- Initialisation des variables globales ---
    const employees = JSON.parse(localStorage.getItem('employees')) || [];
    let currentEmployeeId = null; // Utilisé pour l'édition d'employé

    // --- Références aux éléments du DOM ---

    // Modale de bienvenue RH
    const rhNameModal = document.getElementById('rhNameModal');
    const rhNameInput = document.getElementById('rhNameInput');
    const saveRhNameBtn = document.getElementById('saveRhNameBtn');
    const rhNameDisplay = document.getElementById('rhNameDisplay');
    const currentDateTimeDisplay = document.getElementById('currentDateTime');

    // Navigation et mise en page
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const navLinks = document.querySelectorAll('.nav-link');
    const contentSections = document.querySelectorAll('.content-section');
    const ctaAddEmployee = document.getElementById('ctaAddEmployee');
    const dashboardPrintListBtn = document.getElementById('dashboardPrintList');

    // Formulaire d'ajout/modification d'employé
    const showFormBtn = document.getElementById('showFormBtn');
    const employeeFormModal = document.getElementById('employeeFormModal');
    const employeeForm = document.getElementById('employeeForm');
    const modalFormTitle = document.getElementById('modalFormTitle');
    const closeButtons = document.querySelectorAll('.modal .close-button, #cancelFormBtn');
    const photoInput = document.getElementById('photo');
    const photoPreview = document.getElementById('photoPreview');
    const dateRecrutementInput = document.getElementById('dateRecrutement');
    const dateExpirationInput = document.getElementById('dateExpiration');
    const numeroCarteInput = document.getElementById('numeroCarte');

    // Tableau des employés
    const employeeTableBody = document.querySelector('#employeeTable tbody');
    const employeeSearchInput = document.getElementById('employeeSearchInput');
    const printListBtn = document.getElementById('printListBtn');

    // Carte de service
    const employeeSelectForCard = document.getElementById('employeeSelectForCard');
    const generateCardBtn = document.getElementById('generateCardBtn');
    const serviceCard = document.getElementById('serviceCard');
    const printCardBtn = document.getElementById('printCardBtn');

    // Éléments de la carte de service
    const cardPhotoFront = document.getElementById('cardPhotoFront');
    const cardCodeService = document.getElementById('cardCodeService');
    const cardNomComplet = document.getElementById('cardNomComplet');
    const cardPoste = document.getElementById('cardPoste');
    const cardSecteurTravail = document.getElementById('cardSecteurTravail');
    const cardDateRecrutement = document.getElementById('cardDateRecrutement');
    const cardDateExpiration = document.getElementById('cardDateExpiration');
    const cardEmail = document.getElementById('cardEmail');
    const cardNumeroCarte = document.getElementById('cardNumeroCarte');
    const cardTel = document.getElementById('cardTel');

    // Horaire
    const employeeSelectForHoraire = document.getElementById('employeeSelectForHoraire');
    const generateHoraireBtn = document.getElementById('generateHoraireBtn');
    const horaireRecu = document.getElementById('horaireRecu');
    const printHoraireBtn = document.getElementById('printHoraireBtn');

    // Éléments de l'horaire
    const horaireRhName = document.getElementById('horaireRhName');
    const horaireEmployeeName = document.getElementById('horaireEmployeeName');
    const horairePrintDate = document.getElementById('horairePrintDate');

    // Statistiques
    const totalEmployeesCount = document.getElementById('totalEmployeesCount');
    const dashboardTotalEmployees = document.getElementById('dashboardTotalEmployees');
    const dashboardActiveEmployees = document.getElementById('dashboardActiveEmployees'); // Pourrait être mis à jour si un statut "actif" est ajouté
    const averageAge = document.getElementById('averageAge');
    const averageTenure = document.getElementById('averageTenure');
    const maleCount = document.getElementById('maleCount');
    const femaleCount = document.getElementById('femaleCount');
    const otherGenderCount = document.getElementById('otherGenderCount');
    const sectorStats = document.getElementById('sectorStats');
    const upcomingBirthdays = document.getElementById('upcomingBirthdays');
    const recentHires = document.getElementById('recentHires');

    // --- Fonctions utilitaires ---

    // Fonction pour masquer/afficher les sections
    const showSection = (sectionId) => {
        contentSections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none'; // Assure que la section est masquée
        });
        const activeSection = document.getElementById(sectionId);
        if (activeSection) {
            activeSection.classList.add('active');
            activeSection.style.display = 'block'; // Affiche la section
        }

        navLinks.forEach(link => {
            link.classList.remove('active');
        });
        const activeLink = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        if (window.innerWidth <= 992) {
            sidebar.classList.remove('active'); // Masque la sidebar sur mobile après navigation
        }
    };

    // Fonction pour sauvegarder les employés dans le localStorage
    const saveEmployees = () => {
        localStorage.setItem('employees', JSON.stringify(employees));
    };

    // Fonction pour générer un numéro de carte unique
    const generateCardNumber = () => {
        const lastEmployee = employees[employees.length - 1];
        let lastNumber = 0;
        if (lastEmployee && lastEmployee.numeroCarte) {
            const match = lastEmployee.numeroCarte.match(/GBS-(\d+)/);
            if (match) {
                lastNumber = parseInt(match[1]);
            }
        }
        return `GBS-${String(lastNumber + 1).padStart(4, '0')}`;
    };

    // Fonction pour calculer l'âge
    const calculateAge = (dob) => {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    // Fonction pour calculer l'ancienneté
    const calculateTenure = (recruitmentDate) => {
        const recruitDate = new Date(recruitmentDate);
        const today = new Date();
        let years = today.getFullYear() - recruitDate.getFullYear();
        const monthDiff = today.getMonth() - recruitDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < recruitDate.getDate())) {
            years--;
        }
        return years >= 0 ? years : 0; // Ne pas retourner de valeurs négatives
    };

    // Fonction pour formater la date
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    // Fonction générique pour imprimer un élément
    const printElement = (elementId, title) => {
        const elementToPrint = document.getElementById(elementId);
        if (!elementToPrint) {
            alert('L\'élément à imprimer n\'a pas été trouvé.');
            return;
        }

        const originalDisplay = elementToPrint.style.display;
        elementToPrint.style.display = 'block'; // S'assurer que l'élément est visible pour l'impression

        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>' + title + '</title>');
        // Inclure les styles CSS actuels pour l'impression
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'style carte de service.css'; // Chemin vers ton fichier CSS
        printWindow.document.head.appendChild(link);
        printWindow.document.write('</head><body>');
        printWindow.document.write('<div class="printable-content">'); // Conteneur pour les styles d'impression

        // Cloner l'élément pour s'assurer qu'il prend les styles
        const clonedElement = elementToPrint.cloneNode(true);
        clonedElement.style.display = 'block'; // S'assurer qu'il est visible dans la fenêtre d'impression
        printWindow.document.body.appendChild(clonedElement);

        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();

        elementToPrint.style.display = originalDisplay; // Rétablir l'affichage original après impression
    };

    // --- Gestion de la Modale de bienvenue RH ---
    const loadRhName = () => {
        const rhName = localStorage.getItem('rhName');
        if (rhName) {
            rhNameDisplay.textContent = `Bienvenue, ${rhName}`;
            rhNameModal.style.display = 'none';
        } else {
            rhNameModal.style.display = 'flex'; // Affiche la modale si le nom n'est pas défini
            rhNameInput.focus();
        }
    };

    saveRhNameBtn.addEventListener('click', () => {
        const name = rhNameInput.value.trim();
        if (name) {
            localStorage.setItem('rhName', name);
            loadRhName();
        } else {
            alert('Veuillez entrer votre nom.');
        }
    });

    // --- Affichage de la date et l'heure dans l'en-tête ---
    const updateDateTime = () => {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        currentDateTimeDisplay.textContent = now.toLocaleDateString('fr-FR', options);
    };
    setInterval(updateDateTime, 1000); // Met à jour toutes les secondes
    updateDateTime(); // Appel initial

    // --- Gestion de la Navigation ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.dataset.section;
            showSection(sectionId);

            // Mettre à jour les listes déroulantes pour la carte et l'horaire si nécessaire
            if (sectionId === 'carte-service' || sectionId === 'horaire') {
                populateEmployeeSelects();
            }
            // Mettre à jour les statistiques si on navigue vers la section stats
            if (sectionId === 'statistics') {
                updateStatistics();
            }
        });
    });

    // Ouvrir le formulaire d'ajout d'employé depuis le tableau de bord
    ctaAddEmployee.addEventListener('click', (e) => {
        e.preventDefault();
        showSection('add-employee');
        openEmployeeFormModal();
    });

    // --- Gestion du menu hamburger (Responsive) ---
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Fermer la sidebar si on clique en dehors sur mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 992 && !sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
        }
    });


    // --- Gestion des Modales (Formulaire Employé) ---
    const openEmployeeFormModal = (employee = null) => {
        employeeForm.reset(); // Réinitialise le formulaire
        photoPreview.style.display = 'none';
        photoPreview.src = '#';
        currentEmployeeId = null;

        if (employee) {
            modalFormTitle.textContent = 'Modifier un Employé';
            // Remplir le formulaire avec les données de l'employé
            document.getElementById('nom').value = employee.nom;
            document.getElementById('dateNaissance').value = employee.dateNaissance;
            document.getElementById('sexe').value = employee.sexe;
            document.getElementById('tel').value = employee.tel;
            document.getElementById('adresse').value = employee.adresse;
            document.getElementById('email').value = employee.email;
            document.getElementById('dateRecrutement').value = employee.dateRecrutement;
            document.getElementById('secteurTravail').value = employee.secteurTravail;
            document.getElementById('numeroCarte').value = employee.numeroCarte;
            document.getElementById('codeService').value = employee.codeService;
            document.getElementById('dateExpiration').value = employee.dateExpiration;
            if (employee.photo) {
                photoPreview.src = employee.photo;
                photoPreview.style.display = 'block';
            }
            currentEmployeeId = employee.id; // Stocke l'ID de l'employé en cours d'édition
        } else {
            modalFormTitle.textContent = 'Ajouter un Nouvel Employé';
            numeroCarteInput.value = generateCardNumber(); // Génère un nouveau numéro pour un nouvel employé
            document.getElementById('codeService').value = 'GB000'; // Valeur par défaut
        }
        employeeFormModal.style.display = 'flex'; // Affiche la modale
    };

    const closeEmployeeFormModal = () => {
        employeeFormModal.style.display = 'none';
        employeeForm.reset(); // Réinitialise le formulaire
        photoPreview.style.display = 'none';
        photoPreview.src = '#';
        currentEmployeeId = null; // Réinitialise l'ID de l'employé en édition
    };

    showFormBtn.addEventListener('click', () => openEmployeeFormModal());
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.id === 'cancelFormBtn' || button.classList.contains('close-button')) {
                closeEmployeeFormModal();
            }
        });
    });

    // Fermer la modale si l'utilisateur clique en dehors du contenu
    window.addEventListener('click', (event) => {
        if (event.target === employeeFormModal) {
            closeEmployeeFormModal();
        }
    });

    // Fermer la modale avec la touche Échap
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && employeeFormModal.style.display === 'flex') {
            closeEmployeeFormModal();
        }
        if (event.key === 'Escape' && rhNameModal.style.display === 'flex') {
            // Ne rien faire pour la modale RH, l'utilisateur doit entrer un nom
        }
    });

    // Prévisualisation de la photo
    photoInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                photoPreview.src = e.target.result;
                photoPreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        } else {
            photoPreview.src = '#';
            photoPreview.style.display = 'none';
        }
    });

    // Calcul automatique de la date d'expiration (2 ans après la date de recrutement)
    dateRecrutementInput.addEventListener('change', () => {
        const recruitmentDate = dateRecrutementInput.value;
        if (recruitmentDate) {
            const date = new Date(recruitmentDate);
            date.setFullYear(date.getFullYear() + 2);
            dateExpirationInput.value = date.toISOString().split('T')[0];
        } else {
            dateExpirationInput.value = '';
        }
    });

    // --- Gestion du Formulaire d'Employé (Ajout/Modification) ---
    employeeForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(employeeForm);
        const employeeData = Object.fromEntries(formData.entries());

        // Gérer la photo encodée en Base64
        if (photoInput.files.length > 0) {
            const reader = new FileReader();
            reader.onload = () => {
                employeeData.photo = reader.result; // Stocke la photo en Base64
                saveOrUpdateEmployee(employeeData);
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            // Si pas de nouvelle photo, et c'est une édition, conserver l'ancienne photo
            if (currentEmployeeId) {
                const existingEmployee = employees.find(emp => emp.id === currentEmployeeId);
                if (existingEmployee) {
                    employeeData.photo = existingEmployee.photo;
                }
            } else {
                employeeData.photo = ''; // Pas de photo pour un nouvel employé
            }
            saveOrUpdateEmployee(employeeData);
        }
    });

    const saveOrUpdateEmployee = (employeeData) => {
        if (currentEmployeeId) {
            // Modifier l'employé existant
            const index = employees.findIndex(emp => emp.id === currentEmployeeId);
            if (index !== -1) {
                employees[index] = { ...employees[index], ...employeeData }; // Fusionne les données
                alert('Employé modifié avec succès !');
            }
        } else {
            // Ajouter un nouvel employé
            employeeData.id = Date.now(); // ID unique basé sur le timestamp
            employees.push(employeeData);
            alert('Employé ajouté avec succès !');
        }

        saveEmployees();
        renderEmployeeTable(); // Mettre à jour le tableau
        closeEmployeeFormModal(); // Fermer la modale
        updateStatistics(); // Mettre à jour les statistiques
    };

    // --- Rendu du Tableau des Employés ---
    const renderEmployeeTable = (filter = '') => {
        employeeTableBody.innerHTML = ''; // Vide le tableau
        const filteredEmployees = employees.filter(emp =>
            emp.nom.toLowerCase().includes(filter.toLowerCase()) ||
            emp.secteurTravail.toLowerCase().includes(filter.toLowerCase()) ||
            emp.numeroCarte.toLowerCase().includes(filter.toLowerCase())
        );

        filteredEmployees.forEach((employee, index) => {
            const row = employeeTableBody.insertRow();

            row.insertCell().textContent = index + 1; // N°
            const photoCell = row.insertCell();
            const img = document.createElement('img');
            img.src = employee.photo || 'assets/img/profile-placeholder.jpg'; // Photo ou placeholder
            img.alt = employee.nom;
            img.classList.add('employee-thumbnail');
            photoCell.appendChild(img);

            row.insertCell().textContent = employee.nom;
            row.insertCell().textContent = formatDate(employee.dateNaissance);
            row.insertCell().textContent = calculateAge(employee.dateNaissance);
            row.insertCell().textContent = employee.sexe;
            row.insertCell().textContent = employee.tel;
            row.insertCell().textContent = employee.email;
            row.insertCell().textContent = employee.numeroCarte;
            row.insertCell().textContent = employee.codeService;
            row.insertCell().textContent = employee.secteurTravail;
            row.insertCell().textContent = formatDate(employee.dateRecrutement);
            row.insertCell().textContent = formatDate(employee.dateExpiration);

            const actionsCell = row.insertCell();
            const editBtn = document.createElement('button');
            editBtn.innerHTML = '<i class="fas fa-edit"></i>';
            editBtn.classList.add('btn', 'btn-edit');
            editBtn.title = 'Modifier';
            editBtn.addEventListener('click', () => openEmployeeFormModal(employee));

            const deleteBtn = document.createElement('button');
            deleteBtn.innerHTML = '<i class="fas fa-trash-alt"></i>';
            deleteBtn.classList.add('btn', 'btn-delete', 'ml-2'); // ml-2 pour marge à gauche
            deleteBtn.title = 'Supprimer';
            deleteBtn.addEventListener('click', () => deleteEmployee(employee.id));

            actionsCell.appendChild(editBtn);
            actionsCell.appendChild(deleteBtn);
        });
        updateDashboardStats(); // Mettre à jour les stats du tableau de bord après le rendu
    };

    // --- Fonction de Suppression d'Employé ---
    const deleteEmployee = (id) => {
        if (confirm('Êtes-vous sûr de vouloir supprimer cet employé ?')) {
            const initialLength = employees.length;
            const indexToDelete = employees.findIndex(emp => emp.id === id);
            if (indexToDelete !== -1) {
                employees.splice(indexToDelete, 1);
                saveEmployees();
                renderEmployeeTable();
                updateStatistics(); // Mettre à jour les statistiques après suppression
                alert('Employé supprimé avec succès.');
            } else {
                alert('Erreur: Employé non trouvé.');
            }
        }
    };

    // --- Recherche d'employé dans le tableau ---
    employeeSearchInput.addEventListener('input', (e) => {
        renderEmployeeTable(e.target.value);
    });

    // --- Impression de la liste des employés ---
    printListBtn.addEventListener('click', () => {
        printEmployeeList();
    });

    dashboardPrintListBtn.addEventListener('click', () => {
        printEmployeeList();
        showSection('employee-list'); // Naviguer vers la liste des employés avant d'imprimer
    });


    const printEmployeeList = () => {
        const tableContainer = document.querySelector('#employee-list .table-container');
        if (!tableContainer) {
            alert("Tableau des employés non trouvé.");
            return;
        }

        // Créer une nouvelle fenêtre d'impression
        const printWindow = window.open('', '_blank', 'height=800,width=1200');
        printWindow.document.write('<html><head><title>Liste des Employés Gali-Business</title>');

        // Inclure les styles CSS
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'style carte de service.css'; // Assure le chemin correct
        printWindow.document.head.appendChild(link);
        printWindow.document.write('</head><body>');

        // Ajouter un titre pour la page imprimée
        printWindow.document.write('<h1 style="text-align: center; color: #0056b3; margin-top: 20px;">Liste des Employés Gali-Business</h1>');

        // Cloner le tableau et ajuster pour l'impression
        const printableTableContainer = document.createElement('div');
        printableTableContainer.classList.add('printable-table-container'); // Appliquer les styles d'impression CSS
        const table = document.getElementById('employeeTable').cloneNode(true);

        // Retirer la colonne "Actions" et la colonne "N°" pour l'impression
        const headerRow = table.querySelector('thead tr');
        if (headerRow) {
            // Supprimer la dernière cellule (Actions) et la première cellule (N°)
            if (headerRow.cells.length > 0) headerRow.deleteCell(headerRow.cells.length - 1);
            if (headerRow.cells.length > 0) headerRow.deleteCell(0);
        }

        const bodyRows = table.querySelectorAll('tbody tr');
        bodyRows.forEach(row => {
            if (row.cells.length > 0) row.deleteCell(row.cells.length - 1); // Supprimer Actions
            if (row.cells.length > 0) row.deleteCell(0); // Supprimer N°
        });


        // Remplacer les images de profil par des images réelles si elles sont en Base64
        table.querySelectorAll('img.employee-thumbnail').forEach(img => {
            if (img.src.startsWith('data:image')) {
                // L'image est déjà en Base64, pas besoin de la modifier
            } else {
                // Si c'est un placeholder, on peut le laisser ou le retirer
                img.style.display = 'none'; // Masquer les placeholders pour l'impression si souhaité
            }
        });

        printableTableContainer.appendChild(table);
        printWindow.document.body.appendChild(printableTableContainer);

        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };


    // --- Section Carte de Service ---

    // Peupler les selects d'employés
    const populateEmployeeSelects = () => {
        employeeSelectForCard.innerHTML = '<option value="">-- Sélectionner un employé --</option>';
        employeeSelectForHoraire.innerHTML = '<option value="">-- Sélectionner un employé --</option>';

        employees.forEach(employee => {
            const optionCard = document.createElement('option');
            optionCard.value = employee.id;
            optionCard.textContent = employee.nom;
            employeeSelectForCard.appendChild(optionCard);

            const optionHoraire = document.createElement('option');
            optionHoraire.value = employee.id;
            optionHoraire.textContent = employee.nom;
            employeeSelectForHoraire.appendChild(optionHoraire);
        });
    };

    // Générer la carte de service
    generateCardBtn.addEventListener('click', () => {
        const selectedEmployeeId = employeeSelectForCard.value;
        if (!selectedEmployeeId) {
            alert('Veuillez sélectionner un employé pour générer la carte.');
            serviceCard.style.display = 'none';
            printCardBtn.style.display = 'none';
            return;
        }

        const employee = employees.find(emp => emp.id == selectedEmployeeId);
        if (employee) {
            cardPhotoFront.src = employee.photo || 'assets/img/profile-placeholder.jpg';
            cardCodeService.textContent = employee.codeService;
            cardNomComplet.textContent = employee.nom;
            cardPoste.textContent = employee.secteurTravail; // Assumer que secteurTravail est le poste
            cardSecteurTravail.textContent = employee.secteurTravail;
            cardDateRecrutement.textContent = formatDate(employee.dateRecrutement);
            cardDateExpiration.textContent = formatDate(employee.dateExpiration);
            cardEmail.textContent = employee.email || 'N/A';
            cardNumeroCarte.textContent = employee.numeroCarte;
            cardTel.textContent = employee.tel;

            serviceCard.style.display = 'block';
            printCardBtn.style.display = 'inline-flex';
        } else {
            alert('Employé non trouvé.');
            serviceCard.style.display = 'none';
            printCardBtn.style.display = 'none';
        }
    });

    // Imprimer la carte de service
    printCardBtn.addEventListener('click', () => {
        printElement('serviceCard', 'Carte de Service Employé');
    });

    // --- Section Horaire ---
    generateHoraireBtn.addEventListener('click', () => {
        const selectedEmployeeId = employeeSelectForHoraire.value;
        if (!selectedEmployeeId) {
            alert("Veuillez sélectionner un employé pour générer l'horaire.");
            horaireRecu.style.display = 'none';
            printHoraireBtn.style.display = 'none';
            return;
        }

        const employee = employees.find(emp => emp.id == selectedEmployeeId);
        const rhName = localStorage.getItem('rhName') || 'Responsable RH';
        const now = new Date();
        const printDate = now.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });

        if (employee) {
            horaireRhName.textContent = rhName;
            horaireEmployeeName.textContent = employee.nom;
            horairePrintDate.textContent = printDate;
            horaireRecu.style.display = 'block';
            printHoraireBtn.style.display = 'inline-flex';
        } else {
            alert("Employé non trouvé.");
            horaireRecu.style.display = 'none';
            printHoraireBtn.style.display = 'none';
        }
    });

    // Imprimer l'horaire
    printHoraireBtn.addEventListener('click', () => {
        printElement('horaireRecu', "Horaire de l'Employé");
    });

    // --- Section Statistiques ---
    const updateStatistics = () => {
        totalEmployeesCount.textContent = employees.length;
        dashboardTotalEmployees.textContent = employees.length;
        dashboardActiveEmployees.textContent = employees.length; // Tous les employés sont "actifs" pour l'instant

        // Âge moyen
        const totalAge = employees.reduce((sum, emp) => sum + calculateAge(emp.dateNaissance), 0);
        averageAge.textContent = employees.length > 0 ? Math.round(totalAge / employees.length) : 0;

        // Ancienneté moyenne
        const totalTenure = employees.reduce((sum, emp) => sum + calculateTenure(emp.dateRecrutement), 0);
        averageTenure.textContent = employees.length > 0 ? Math.round(totalTenure / employees.length) : 0;

        // Répartition par sexe
        const genderCounts = employees.reduce((acc, emp) => {
            acc[emp.sexe] = (acc[emp.sexe] || 0) + 1;
            return acc;
        }, {});
        maleCount.textContent = genderCounts['Masculin'] || 0;
        femaleCount.textContent = genderCounts['Féminin'] || 0;
        otherGenderCount.textContent = genderCounts['Autre'] || 0;

        // Répartition par secteur/poste
        const sectorCounts = employees.reduce((acc, emp) => {
            acc[emp.secteurTravail] = (acc[emp.secteurTravail] || 0) + 1;
            return acc;
        }, {});
        sectorStats.innerHTML = '';
        if (Object.keys(sectorCounts).length === 0) {
            sectorStats.innerHTML = '<li>Aucune donnée.</li>';
        } else {
            for (const sector in sectorCounts) {
                const li = document.createElement('li');
                li.textContent = `${sector}: ${sectorCounts[sector]}`;
                sectorStats.appendChild(li);
            }
        }

        // Prochains anniversaires (dans les 30 prochains jours)
        const today = new Date();
        const upcoming = employees.filter(emp => {
            const dob = new Date(emp.dateNaissance);
            dob.setFullYear(today.getFullYear()); // Année actuelle pour la comparaison
            // Si l'anniversaire est déjà passé cette année, vérifier l'année prochaine
            if (dob < today) {
                dob.setFullYear(today.getFullYear() + 1);
            }
            const diffTime = Math.abs(dob - today);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= 30;
        }).sort((a, b) => {
            const dateA = new Date(a.dateNaissance);
            const dateB = new Date(b.dateNaissance);
            dateA.setFullYear(today.getFullYear());
            dateB.setFullYear(today.getFullYear());
            return dateA - dateB;
        });

        upcomingBirthdays.innerHTML = '';
        if (upcoming.length === 0) {
            upcomingBirthdays.innerHTML = '<li>Aucun anniversaire prochain.</li>';
        } else {
            upcoming.forEach(emp => {
                const dob = new Date(emp.dateNaissance);
                const day = dob.getDate().toString().padStart(2, '0');
                const month = (dob.getMonth() + 1).toString().padStart(2, '0');
                const li = document.createElement('li');
                li.textContent = `${emp.nom} (${day}/${month})`;
                upcomingBirthdays.appendChild(li);
            });
        }

        // Recrutements récents (dans les 90 derniers jours)
        const recent = employees.filter(emp => {
            const recruitmentDate = new Date(emp.dateRecrutement);
            const diffTime = Math.abs(today - recruitmentDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= 90;
        }).sort((a, b) => new Date(b.dateRecrutement) - new Date(a.dateRecrutement));

        recentHires.innerHTML = '';
        if (recent.length === 0) {
            recentHires.innerHTML = '<li>Aucun recrutement récent.</li>';
        } else {
            recent.forEach(emp => {
                const li = document.createElement('li');
                li.textContent = `${emp.nom} (${formatDate(emp.dateRecrutement)})`;
                recentHires.appendChild(li);
            });
        }
    };

    // Mettre à jour les statistiques du tableau de bord
    const updateDashboardStats = () => {
        dashboardTotalEmployees.textContent = employees.length;
        dashboardActiveEmployees.textContent = employees.length; // Pour l'instant, tous sont actifs
    };


    // --- Initialisation au chargement de la page ---
    const init = () => {
        loadRhName(); // Charge le nom du RH ou affiche la modale
        renderEmployeeTable(); // Affiche le tableau initial des employés
        updateStatistics(); // Met à jour les statistiques au démarrage
        populateEmployeeSelects(); // Peuple les listes déroulantes de sélection d'employés
    };

    init(); // Appelle la fonction d'initialisation
});



//CODE DE PROTECTION



// Définis le mot de passe requis
const motDePasseRequis = '00C1';

// Demande à l'utilisateur d'entrer le mot de passe
let motDePasseSaisi = prompt('Veuillez entrer le mot de passe pour accéder à l\'application.');

// Vérifie si le mot de passe saisi est correct
if (motDePasseSaisi === motDePasseRequis) {
  // Le mot de passe est correct, tu peux continuer
  alert('Accès accordé !');
  // Ici, tu peux mettre tout le code de ton application
  // Par exemple, afficher le contenu de la page
} else {
  // Le mot de passe est incorrect
  alert('Mot de passe incorrect. Accès refusé !');
  // Tu peux rediriger l'utilisateur ou cacher le contenu
  window.location.href = ''; // Exemple de redirection
}
