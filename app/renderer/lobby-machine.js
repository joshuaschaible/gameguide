'use strict';
/* The lobby on one computer: where both people meet before a session, see
 * who is in, pick their roles (player or guide) and start together. app.js
 * runs it (window.__app.machines.lobby), test/unit checks it,
 * scripts/machines.mjs draws it into docs/state-machines.md.
 *
 * The lobby is its own link (L.peer / L.conns), separate from the session's
 * S.peer / S.conn. Once the session is live on this computer the lobby closes
 * (LIVE); the session machine runs from there.
 *
 * Convention (same as the session): change L.* first, then send the event.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LobbyMachine = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  const LOBBY = {
    id: 'lobby',
    desc: 'The lobby before a session: who is in, who plays and who guides.',
    initial: 'idle',
    on: { RESET: 'idle' }, // leaveLobby(): from any state
    states: {
      idle: {
        desc: 'No lobby: home, name or join screen, or a session is running.',
        on: { CREATE: 'opening', JOIN: 'joining' },
      },
      opening: {
        desc: 'Getting a lobby code from the pairing service (keeps retrying while offline).',
        on: { OPENED: 'open' },
      },
      joining: {
        desc: 'Looking up the code and connecting to the lobby. An unknown code falls back to joining a session directly (old invites).',
        on: { JOINED: 'open' },
      },
      open: {
        desc: 'In the lobby: see who is in, pick roles, copy the invite. Start needs one player and one guide.',
        on: { START: 'starting' },
      },
      starting: {
        desc: 'Start pressed: the player picks a game and starts sharing, the guide joins once the player is ready.',
        on: { CANCEL: 'open', LIVE: 'idle' },
      },
    },
  };
  return { LOBBY };
}));
