// fases oficiais baixadas do servidor (guardadas no celular). Se não tiver, usa as que vieram no app.
(function () { try { var c = JSON.parse(localStorage.getItem('lumo_campaign') || 'null'); if (c && Array.isArray(c.levels) && window.LUMO_DATA && c.levels.length >= window.LUMO_DATA.length) window.LUMO_DATA = c.levels; } catch (e) { } })();
