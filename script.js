// Récupérer les demandes sauvegardées depuis l'appli précédente
let demandes = JSON.parse(localStorage.getItem('demandes') || '[]');

const STATUTS = {
  en_attente: { label: 'En attente', cls: 'b-attente' },
  en_cours:   { label: 'En cours',   cls: 'b-cours'   },
  traite:     { label: 'Traité',     cls: 'b-traite'  },
  rejete:     { label: 'Rejeté',     cls: 'b-rejete'  },
};

// Formater la date
function formatDate(d) {
  if (!d) return '';
  const [y, m, j] = d.split('-');
  return j + '/' + m + '/' + y;
}

// Mettre à jour les cartes stats
function majStats() {
  const c = { en_attente:0, en_cours:0, traite:0, rejete:0 };
  demandes.forEach(d => c[d.statut]++);

  document.getElementById('total').textContent      = demandes.length;
  document.getElementById('nb-attente').textContent = c.en_attente;
  document.getElementById('nb-traite').textContent  = c.traite;
  document.getElementById('nb-cours').textContent   = c.en_cours;
  document.getElementById('nb-rejete').textContent  = c.rejete;

  return c;
}

// Dessiner le graphique des statuts (camembert)
function graphiqueStatut(c) {
  const ctx = document.getElementById('graphiqueStatut').getContext('2d');
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['En attente', 'En cours', 'Traité', 'Rejeté'],
      datasets: [{
        data: [c.en_attente, c.en_cours, c.traite, c.rejete],
        backgroundColor: ['#ffc107', '#0d6efd', '#198754', '#dc3545'],
        borderWidth: 2,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}

// Dessiner le graphique par département (barres)
function graphiqueDept() {
  const comptage = {};
  demandes.forEach(d => {
    comptage[d.dept] = (comptage[d.dept] || 0) + 1;
  });

  const ctx = document.getElementById('graphiqueDept').getContext('2d');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(comptage),
      datasets: [{
        label: 'Nombre de demandes',
        data: Object.values(comptage),
        backgroundColor: '#3498db',
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      }
    }
  });
}

// Afficher les demandes récentes dans le tableau
function afficherRecentes() {
  const tbody = document.getElementById('tbody');

  if (demandes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="vide">Aucune demande enregistrée.</td></tr>';
    return;
  }

  // Afficher les 5 plus récentes
  const recentes = demandes.slice(0, 5);

  tbody.innerHTML = recentes.map(d => {
    const s = STATUTS[d.statut] || STATUTS.en_attente;
    return `<tr>
      <td><strong>${d.nom}</strong></td>
      <td>${d.dept}</td>
      <td>${formatDate(d.date)}</td>
      <td><span class="badge ${s.cls}">${s.label}</span></td>
    </tr>`;
  }).join('');
}

// Lancer tout
const compteurs = majStats();
graphiqueStatut(compteurs);
graphiqueDept();
afficherRecentes();