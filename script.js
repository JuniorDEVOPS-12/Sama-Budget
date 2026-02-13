// script.js - Avec fonctionnalité d'effacement d'historique
document.addEventListener('DOMContentLoaded', function() {
    // Éléments DOM - Page inscription
    const loginPage = document.getElementById('loginPage');
    const appMain = document.getElementById('appMain');
    const loginForm = document.getElementById('loginForm');
    const studentNameInput = document.getElementById('studentName');
    const studentUniversityInput = document.getElementById('studentUniversity');
    const studentGoal = document.getElementById('studentGoal');
    const studentGreeting = document.getElementById('studentGreeting');
    const goalDisplay = document.getElementById('goalDisplay');

    // Éléments DOM - Application
    const dateSpan = document.getElementById('currentDate');
    const budgetDisplay = document.getElementById('budgetDisplay');
    const budgetDisplay2 = document.getElementById('budgetDisplay2');
    const totalDepenseSpan = document.getElementById('totalDepense');
    const soldeRestantSpan = document.getElementById('soldeRestant');
    const soldeRestant2 = document.getElementById('soldeRestant2');
    const progressBar = document.getElementById('progressBar');
    const pourcentageInfo = document.getElementById('pourcentageInfo');
    const budgetStatus = document.getElementById('budgetStatus');
    const depenseCount = document.getElementById('depenseCount');

    // Inputs budget
    const budgetInput = document.getElementById('budgetInput');
    const addToBudgetBtn = document.getElementById('addToBudgetBtn');
    
    // Inputs dépense
    const nomDepense = document.getElementById('nomDepense');
    const montantDepense = document.getElementById('montantDepense');
    const categorieDepense = document.getElementById('categorieDepense');
    const ajouterBtn = document.getElementById('ajouterDepenseBtn');
    const listeDepensesDiv = document.getElementById('listeDepensesContainer');
    const emptyDepenses = document.getElementById('emptyDepensesMsg');
    
    // Inputs rappel
    const rappelTitre = document.getElementById('rappelTitre');
    const rappelCategorie = document.getElementById('rappelCategorie');
    const rappelDate = document.getElementById('rappelDate');
    const rappelMontant = document.getElementById('rappelMontant');
    const ajouterRappelBtn = document.getElementById('ajouterRappelBtn');
    const listeRappelsDiv = document.getElementById('listeRappelsContainer');
    const emptyRappels = document.getElementById('emptyRappelsMsg');
    
    // Boutons d'action
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Modal
    const confirmModal = document.getElementById('confirmModal');
    const modalMessage = document.getElementById('modalMessage');
    const cancelModal = document.getElementById('cancelModal');
    const confirmModalBtn = document.getElementById('confirmModal');
    
    const alertMessage = document.getElementById('alertMessage');

    // Données
    let budget = 0;
    let depenses = [];
    let rappels = [];
    let alerte70Envoyee = false;
    let studentName = '';

    // Vérifier si l'utilisateur est déjà connecté
    const isLoggedIn = localStorage.getItem('samaBudget_loggedIn');
    if (isLoggedIn === 'true') {
        // Charger les données de l'étudiant
        studentName = localStorage.getItem('samaBudget_studentName') || 'Étudiant';
        const savedGoal = localStorage.getItem('samaBudget_goal') || 'Economiser';
        
        // Afficher l'application
        loginPage.style.display = 'none';
        appMain.style.display = 'block';
        
        // Mettre à jour le message de bienvenue
        studentGreeting.textContent = `👋 Bonjour, ${studentName}`;
        goalDisplay.textContent = `🎯 Objectif du mois : ${savedGoal}`;
        
        // Charger les données
        chargerDepuisLS();
        afficherDate();
        afficherDepenses();
        afficherRappels();
        mettreAJourDashboard();
    }

    // Gestion de l'inscription
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        studentName = studentNameInput.value.trim();
        const university = studentUniversityInput.value.trim();
        const goal = studentGoal.value;
        
        if (!studentName) {
            showAlert('Veuillez entrer votre prénom', 'warning');
            return;
        }
        
        // Sauvegarder les infos de connexion
        localStorage.setItem('samaBudget_loggedIn', 'true');
        localStorage.setItem('samaBudget_studentName', studentName);
        localStorage.setItem('samaBudget_university', university);
        localStorage.setItem('samaBudget_goal', goal);
        
        // Afficher l'application
        loginPage.style.display = 'none';
        appMain.style.display = 'block';
        
        // Mettre à jour le message de bienvenue
        studentGreeting.textContent = `👋 Bonjour, ${studentName}`;
        goalDisplay.textContent = `🎯 Objectif du mois : ${goal}`;
        
        // Initialiser les données
        chargerDepuisLS();
        afficherDate();
        afficherDepenses();
        afficherRappels();
        mettreAJourDashboard();
        
        showAlert(`✅ Bienvenue ${studentName} !`, 'success');
    });

    // Chargement localStorage
    function chargerDepuisLS() {
        // Budget
        const savedBudget = localStorage.getItem('samaBudget_montant');
        if (savedBudget !== null) {
            budget = parseFloat(savedBudget) || 0;
        }

        // Dépenses
        const savedDepenses = localStorage.getItem('samaBudget_depenses');
        if (savedDepenses) {
            try {
                depenses = JSON.parse(savedDepenses);
            } catch (e) { 
                depenses = []; 
            }
        }
        
        // Rappels
        const savedRappels = localStorage.getItem('samaBudget_rappels');
        if (savedRappels) {
            try {
                rappels = JSON.parse(savedRappels);
            } catch (e) { 
                rappels = []; 
            }
        }
    }

    // Sauvegarde
    function sauvegarderBudget() {
        localStorage.setItem('samaBudget_montant', budget.toString());
    }
    
    function sauvegarderDepenses() {
        localStorage.setItem('samaBudget_depenses', JSON.stringify(depenses));
    }
    
    function sauvegarderRappels() {
        localStorage.setItem('samaBudget_rappels', JSON.stringify(rappels));
    }

    // Date
    function afficherDate() {
        const aujourdhui = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        dateSpan.textContent = aujourdhui.toLocaleDateString('fr-FR', options);
    }

    // Total dépensé
    function totalDepenses() {
        return depenses.reduce((acc, d) => acc + d.montant, 0);
    }

    // Format FCFA
    function formatFCFA(montant) {
        return montant.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
    }

    // Afficher alerte
    function showAlert(message, type = 'warning') {
        alertMessage.textContent = message;
        alertMessage.style.display = 'block';
        alertMessage.style.background = type === 'warning' ? '#F59E0B' : type === 'danger' ? '#EF4444' : '#22C55E';
        
        setTimeout(() => {
            alertMessage.style.display = 'none';
        }, 4000);
    }

    // Vérification du seuil des 70%
    function verifierSeuil70() {
        if (budget <= 0) return;
        
        const total = totalDepenses();
        const pourcentage = (total / budget) * 100;
        
        if (pourcentage >= 70 && !alerte70Envoyee) {
            showAlert('⚠️ Attention : Vous avez utilisé 70% de votre budget !', 'warning');
            alerte70Envoyee = true;
        }
        
        if (pourcentage < 70) {
            alerte70Envoyee = false;
        }
    }

    // Mise à jour dashboard
    function mettreAJourDashboard() {
        const total = totalDepenses();
        const solde = budget - total;
        const pourcent = budget > 0 ? Math.min((total / budget) * 100, 100) : 0;

        const budgetFormate = formatFCFA(budget);
        const totalFormate = formatFCFA(total);
        const soldeFormate = formatFCFA(Math.max(solde, 0));

        budgetDisplay.textContent = budgetFormate;
        budgetDisplay2.textContent = budgetFormate;
        totalDepenseSpan.textContent = totalFormate;
        soldeRestantSpan.textContent = soldeFormate;
        soldeRestant2.textContent = soldeFormate;
        
        progressBar.style.width = pourcent + '%';
        pourcentageInfo.textContent = pourcent.toFixed(1) + '%';
        
        if (solde < 0) {
            budgetStatus.textContent = '⚠️ Budget dépassé';
            budgetStatus.style.background = 'rgba(239, 68, 68, 0.3)';
            soldeRestantSpan.style.color = '#F59E0B';
        } else {
            budgetStatus.textContent = '✓ Dans les limites';
            budgetStatus.style.background = 'rgba(255, 255, 255, 0.2)';
            soldeRestantSpan.style.color = 'white';
        }

        verifierSeuil70();
        depenseCount.textContent = depenses.length;
    }

    // Afficher dépenses
    function afficherDepenses() {
        listeDepensesDiv.innerHTML = '';
        
        if (depenses.length === 0) {
            emptyDepenses.style.display = 'block';
            return;
        }
        
        emptyDepenses.style.display = 'none';

        const dernieresDepenses = [...depenses].reverse().slice(0, 5);
        
        dernieresDepenses.forEach((dep, index) => {
            const item = document.createElement('div');
            item.className = 'depense-item';
            const originalIndex = depenses.length - 1 - index;

            item.innerHTML = `
                <div class="depense-info">
                    <span class="depense-nom">${escapeHTML(dep.nom)}</span>
                    <span class="depense-cat">${escapeHTML(dep.categorie)}</span>
                    <span class="depense-montant">${formatFCFA(dep.montant)}</span>
                    <span class="depense-date">${escapeHTML(dep.date || nouvelleDateFr())}</span>
                </div>
                <button class="btn-supprimer" data-index="${originalIndex}">✕</button>
            `;
            listeDepensesDiv.appendChild(item);
        });

        document.querySelectorAll('.btn-supprimer').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'));
                supprimerDepense(idx);
            });
        });
    }
    
    // Afficher rappels
    function afficherRappels() {
        listeRappelsDiv.innerHTML = '';
        
        if (rappels.length === 0) {
            emptyRappels.style.display = 'block';
            return;
        }
        
        emptyRappels.style.display = 'none';

        const rappelsRecents = [...rappels].reverse();
        
        rappelsRecents.forEach((rap, index) => {
            const item = document.createElement('div');
            item.className = 'rappel-item';
            const originalIndex = rappels.length - 1 - index;

            // Formater la date pour l'affichage
            const dateObj = new Date(rap.date);
            const dateFormatee = dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
            
            // Déterminer si la date est proche (dans les 3 jours)
            const aujourdhui = new Date();
            const diffTime = dateObj - aujourdhui;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const estProche = diffDays <= 3 && diffDays >= 0;

            item.innerHTML = `
                <div class="rappel-info">
                    <span class="rappel-titre">${escapeHTML(rap.titre)}</span>
                    <div class="rappel-details">
                        <span class="rappel-categorie">${escapeHTML(rap.categorie)}</span>
                        <span class="rappel-date">
                            📅 ${escapeHTML(dateFormatee)}
                            ${estProche ? ' ⚠️' : ''}
                        </span>
                        <span class="rappel-montant">${formatFCFA(rap.montant)}</span>
                    </div>
                </div>
                <button class="btn-supprimer" data-rappel-index="${originalIndex}">✕</button>
            `;
            listeRappelsDiv.appendChild(item);
        });

        document.querySelectorAll('[data-rappel-index]').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-rappel-index'));
                supprimerRappel(idx);
            });
        });
    }

    function escapeHTML(str) {
        return String(str).replace(/[&<>"]/g, function(m){
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            if (m === '"') return '&quot;';
            return m;
        });
    }

    function nouvelleDateFr() {
        return new Date().toLocaleDateString('fr-FR');
    }

    function supprimerDepense(index) {
        if (index >= 0 && index < depenses.length) {
            depenses.splice(index, 1);
            sauvegarderDepenses();
            afficherDepenses();
            mettreAJourDashboard();
        }
    }
    
    function supprimerRappel(index) {
        if (index >= 0 && index < rappels.length) {
            rappels.splice(index, 1);
            sauvegarderRappels();
            afficherRappels();
        }
    }

    // Ajouter au budget
    function ajouterAuBudget() {
        const valeur = parseFloat(budgetInput.value);
        
        if (!isNaN(valeur) && valeur > 0) {
            budget = budget + valeur;
            sauvegarderBudget();
            budgetInput.value = '';
            mettreAJourDashboard();
            showAlert(`✅ ${formatFCFA(valeur)} ajouté à votre budget`, 'success');
        } else {
            showAlert('Veuillez entrer un montant valide', 'warning');
        }
    }

    // Ajouter dépense
    function ajouterDepense() {
        const nom = nomDepense.value.trim();
        const montant = parseFloat(montantDepense.value);
        const categorie = categorieDepense.value;

        if (!nom) {
            showAlert('Veuillez entrer un nom de dépense', 'warning');
            return;
        }
        
        if (isNaN(montant) || montant <= 0) {
            showAlert('Montant invalide (doit être positif)', 'warning');
            return;
        }

        const totalActuel = totalDepenses();
        const budgetRestant = budget - totalActuel;
        
        if (montant > budgetRestant) {
            showAlert(`⛔ Impossible ! Il ne vous reste que ${formatFCFA(budgetRestant)}`, 'danger');
            return;
        }

        const nouvelle = {
            nom: nom,
            montant: montant,
            categorie: categorie,
            date: nouvelleDateFr()
        };
        
        depenses.push(nouvelle);
        sauvegarderDepenses();

        nomDepense.value = '';
        montantDepense.value = '';

        afficherDepenses();
        mettreAJourDashboard();
        
        showAlert('✅ Dépense ajoutée avec succès', 'success');
    }
    
    // Ajouter rappel
    function ajouterRappel() {
        const titre = rappelTitre.value.trim();
        const categorie = rappelCategorie.value;
        const date = rappelDate.value;
        const montant = parseFloat(rappelMontant.value);

        if (!titre) {
            showAlert('Veuillez entrer un titre pour le rappel', 'warning');
            return;
        }
        
        if (!date) {
            showAlert('Veuillez choisir une date', 'warning');
            return;
        }
        
        if (isNaN(montant) || montant <= 0) {
            showAlert('Montant estimé invalide', 'warning');
            return;
        }

        const nouveauRappel = {
            titre: titre,
            categorie: categorie,
            date: date,
            montant: montant
        };
        
        rappels.push(nouveauRappel);
        sauvegarderRappels();

        rappelTitre.value = '';
        rappelDate.value = '';
        rappelMontant.value = '';

        afficherRappels();
        
        showAlert('✅ Rappel ajouté avec succès', 'success');
    }
    
    // Effacer tout l'historique des dépenses
    function effacerHistorique() {
        if (depenses.length === 0) {
            showAlert('Aucune dépense à effacer', 'warning');
            return;
        }
        
        // Afficher le modal de confirmation
        modalMessage.textContent = `Êtes-vous sûr de vouloir effacer toutes vos ${depenses.length} dépenses ?`;
        confirmModal.style.display = 'flex';
    }
    
    // Confirmer l'effacement
    function confirmerEffacement() {
        depenses = [];
        sauvegarderDepenses();
        afficherDepenses();
        mettreAJourDashboard();
        confirmModal.style.display = 'none';
        showAlert('🗑️ Historique des dépenses effacé', 'success');
    }
    
    // Déconnexion
    function deconnexion() {
        localStorage.setItem('samaBudget_loggedIn', 'false');
        loginPage.style.display = 'flex';
        appMain.style.display = 'none';
        
        // Réinitialiser les données en mémoire
        budget = 0;
        depenses = [];
        rappels = [];
        
        showAlert('👋 À bientôt !', 'success');
    }

    // Events
    addToBudgetBtn.addEventListener('click', ajouterAuBudget);
    ajouterBtn.addEventListener('click', ajouterDepense);
    ajouterRappelBtn.addEventListener('click', ajouterRappel);
    
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', effacerHistorique);
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', deconnexion);
    }
    
    // Modal events
    cancelModal.addEventListener('click', function() {
        confirmModal.style.display = 'none';
    });
    
    confirmModalBtn.addEventListener('click', confirmerEffacement);
    
    // Fermer le modal si on clique en dehors
    window.addEventListener('click', function(e) {
        if (e.target === confirmModal) {
            confirmModal.style.display = 'none';
        }
    });

    // Enter key
    montantDepense.addEventListener('keypress', (e) => { 
        if (e.key === 'Enter') ajouterDepense(); 
    });
    
    budgetInput.addEventListener('keypress', (e) => { 
        if (e.key === 'Enter') ajouterAuBudget(); 
    });
    
    rappelTitre.addEventListener('keypress', (e) => { 
        if (e.key === 'Enter') ajouterRappel(); 
    });
});