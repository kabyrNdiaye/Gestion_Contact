$(function () {

    /* ========================================================
       MODÈLE DE DONNÉES — localStorage
    ======================================================== */
    var STORAGE_KEY = 'gestion_contacts_v1';

    function loadContacts() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function saveContacts(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    function genId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }

    /* ========================================================
       NAVIGATION ENTRE ÉCRANS
    ======================================================== */
    var currentDetailId = null;

    function showScreen(id) {
        $('.screen').removeClass('active');
        $('#' + id).addClass('active');
    }

    /* ========================================================
       INITIALES POUR L'AVATAR
    ======================================================== */
    function initiales(prenom, nom) {
        var p = (prenom || '').trim();
        var n = (nom || '').trim();
        if (p && n) return (p[0] + n[0]).toUpperCase();
        if (p) return p[0].toUpperCase();
        if (n) return n[0].toUpperCase();
        return '?';
    }

    var COLORS = [
        '#2196F3','#E91E63','#4CAF50','#FF9800',
        '#9C27B0','#00BCD4','#FF5722','#607D8B'
    ];

    function avatarColor(str) {
        var code = 0;
        for (var i = 0; i < str.length; i++) code += str.charCodeAt(i);
        return COLORS[code % COLORS.length];
    }

    /* ========================================================
       AFFICHAGE DE LA LISTE
    ======================================================== */
    function renderList(filtre) {
        var contacts = loadContacts();
        filtre = (filtre || '').toLowerCase().trim();

        if (filtre) {
            contacts = contacts.filter(function (c) {
                return (c.prenom + ' ' + c.nom + ' ' + (c.telephone || '')).toLowerCase().indexOf(filtre) !== -1;
            });
        }

        // Trier par nom puis prénom
        contacts.sort(function (a, b) {
            var ka = ((a.nom || '') + (a.prenom || '')).toLowerCase();
            var kb = ((b.nom || '') + (b.prenom || '')).toLowerCase();
            return ka < kb ? -1 : ka > kb ? 1 : 0;
        });

        var $list = $('#contact-list').empty();

        if (contacts.length === 0) {
            $('#empty-state').css('display', 'flex');
            $list.hide();
            return;
        }

        $('#empty-state').hide();
        $list.show();

        var currentLetter = '';

        contacts.forEach(function (c) {
            var letter = ((c.nom || c.prenom || '?')[0]).toUpperCase();
            if (letter !== currentLetter) {
                currentLetter = letter;
                $list.append('<div class="section-header">' + letter + '</div>');
            }

            var ini = initiales(c.prenom, c.nom);
            var color = avatarColor(c.prenom + c.nom);
            var sub = c.telephone || c.email || '';

            var $item = $(
                '<div class="contact-item" data-id="' + c.id + '">' +
                  '<div class="avatar" style="background:' + color + '">' + ini + '</div>' +
                  '<div class="contact-item-info">' +
                    '<div class="contact-item-name">' + escHtml(c.prenom + ' ' + c.nom) + '</div>' +
                    '<div class="contact-item-sub">' + escHtml(sub) + '</div>' +
                  '</div>' +
                  '<div class="contact-item-arrow">&#8250;</div>' +
                '</div>'
            );

            $item.on('click', function () {
                openDetail(c.id);
            });

            $list.append($item);
        });
    }

    /* ========================================================
       ÉCRAN DÉTAIL
    ======================================================== */
    function openDetail(id) {
        var contacts = loadContacts();
        var c = contacts.find(function (x) { return x.id === id; });
        if (!c) return;

        currentDetailId = id;

        var ini = initiales(c.prenom, c.nom);
        var color = avatarColor(c.prenom + c.nom);

        $('#detail-avatar').text(ini).css('background', color);
        $('#detail-nom-complet').text(c.prenom + ' ' + c.nom);

        if (c.groupe) {
            $('#detail-groupe-badge').text(c.groupe).show();
        } else {
            $('#detail-groupe-badge').hide();
        }

        var $infos = $('#detail-infos').empty();

        if (c.telephone) {
            $infos.append(detailRow('&#128222;', 'Téléphone', c.telephone));
        }
        if (c.email) {
            $infos.append(detailRow('&#9993;', 'Email', c.email));
        }
        if (c.adresse) {
            $infos.append(detailRow('&#128205;', 'Adresse', c.adresse));
        }
        if (c.groupe) {
            $infos.append(detailRow('&#127968;', 'Groupe', c.groupe));
        }

        showScreen('screen-detail');
    }

    function detailRow(icon, label, value) {
        return '<div class="detail-row">' +
                 '<div class="detail-row-icon">' + icon + '</div>' +
                 '<div class="detail-row-content">' +
                   '<div class="detail-row-label">' + label + '</div>' +
                   '<div class="detail-row-value">' + escHtml(value) + '</div>' +
                 '</div>' +
               '</div>';
    }

    /* ========================================================
       FORMULAIRE — OUVRIR (ajout ou édition)
    ======================================================== */
    function openForm(id) {
        var isEdit = !!id;
        $('#form-title').text(isEdit ? 'Modifier le contact' : 'Nouveau contact');
        $('#f-id').val(id || '');
        $('#f-prenom').val('');
        $('#f-nom').val('');
        $('#f-telephone').val('');
        $('#f-email').val('');
        $('#f-adresse').val('');
        $('#f-groupe').val('');

        if (isEdit) {
            var contacts = loadContacts();
            var c = contacts.find(function (x) { return x.id === id; });
            if (c) {
                $('#f-prenom').val(c.prenom || '');
                $('#f-nom').val(c.nom || '');
                $('#f-telephone').val(c.telephone || '');
                $('#f-email').val(c.email || '');
                $('#f-adresse').val(c.adresse || '');
                $('#f-groupe').val(c.groupe || '');
            }
        }

        updateFormAvatar();
        showScreen('screen-form');
    }

    function updateFormAvatar() {
        var prenom = $('#f-prenom').val();
        var nom = $('#f-nom').val();
        var ini = initiales(prenom, nom);
        var color = (prenom || nom) ? avatarColor(prenom + nom) : '#9E9E9E';
        $('#form-avatar').text(ini).css('background', color);
    }

    $('#f-prenom, #f-nom').on('input', updateFormAvatar);

    /* ========================================================
       SAUVEGARDER UN CONTACT
    ======================================================== */
    $('#btn-save').on('click', function () {
        var prenom = $('#f-prenom').val().trim();
        var nom = $('#f-nom').val().trim();

        if (!prenom && !nom) {
            alert('Veuillez saisir au moins un prénom ou un nom.');
            return;
        }

        var contacts = loadContacts();
        var editId = $('#f-id').val();

        var data = {
            prenom: prenom,
            nom: nom,
            telephone: $('#f-telephone').val().trim(),
            email: $('#f-email').val().trim(),
            adresse: $('#f-adresse').val().trim(),
            groupe: $('#f-groupe').val()
        };

        if (editId) {
            var idx = contacts.findIndex(function (x) { return x.id === editId; });
            if (idx !== -1) {
                contacts[idx] = $.extend(contacts[idx], data);
            }
        } else {
            data.id = genId();
            data.createdAt = Date.now();
            contacts.push(data);
        }

        saveContacts(contacts);
        renderList($('#search-input').val());

        if (editId) {
            openDetail(editId);
        } else {
            showScreen('screen-list');
        }
    });

    /* ========================================================
       SUPPRIMER UN CONTACT
    ======================================================== */
    $('#btn-delete').on('click', function () {
        showDialog('Supprimer ce contact ?', function () {
            var contacts = loadContacts().filter(function (c) { return c.id !== currentDetailId; });
            saveContacts(contacts);
            renderList($('#search-input').val());
            showScreen('screen-list');
        });
    });

    /* ========================================================
       DIALOG DE CONFIRMATION
    ======================================================== */
    var dialogCallback = null;

    function showDialog(msg, onOk) {
        dialogCallback = onOk;
        $('#dialog-msg').text(msg);
        $('#overlay, #dialog-confirm').fadeIn(150);
    }

    function hideDialog() {
        $('#overlay, #dialog-confirm').fadeOut(150);
        dialogCallback = null;
    }

    $('#dialog-ok').on('click', function () {
        hideDialog();
        if (typeof dialogCallback === 'function') dialogCallback();
    });

    $('#dialog-cancel, #overlay').on('click', hideDialog);

    /* ========================================================
       NAVIGATION — BOUTONS
    ======================================================== */
    $('#btn-new').on('click', function () { openForm(null); });
    $('#btn-cancel').on('click', function () { showScreen('screen-list'); });
    $('#btn-back-detail').on('click', function () { showScreen('screen-list'); });
    $('#btn-edit').on('click', function () { openForm(currentDetailId); });

    /* ========================================================
       RECHERCHE EN TEMPS RÉEL
    ======================================================== */
    $('#search-input').on('input', function () {
        renderList($(this).val());
    });

    /* ========================================================
       ÉCHAPPEMENT HTML (sécurité XSS)
    ======================================================== */
    function escHtml(str) {
        return $('<div>').text(str || '').html();
    }

    /* ========================================================
       LANCEMENT VIA CORDOVA deviceready
    ======================================================== */
    function init() {
        renderList();
    }

    if (window.cordova) {
        document.addEventListener('deviceready', init, false);
    } else {
        init();
    }

});
